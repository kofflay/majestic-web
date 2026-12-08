// pages/api/admin/hr-audit-announce.js
// Ручная отправка произвольного сообщения в вебхук кадрового аудита (WEBHOOK_AUDIT_URL).
// Не связано с заявками: ничего не пишет в Redis-реестр аудита.
import { verifySessionToken } from '../../../lib/discord';
import { hasHrAuditAccess } from '../../../lib/hr-audit-access';
import { writeSystemLog } from '../../../lib/system-logs';

const MAX_LENGTH = 2000; // лимит Discord для обычного сообщения
const RATE_LIMIT_KEY = 'lspd:hr-audit:announce:rl';
const RATE_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], 60) end
return count
`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await verifySessionToken(req.cookies?.token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  if (!hasHrAuditAccess(user)) {
    return res.status(403).json({ error: 'Доступ разрешён только уполномоченному проверяющему' });
  }

  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message) return res.status(400).json({ error: 'Введите текст сообщения' });
  if (message.length > MAX_LENGTH) {
    return res.status(400).json({ error: `Сообщение превышает лимит Discord (${MAX_LENGTH} символов)` });
  }

  const webhook = process.env.WEBHOOK_AUDIT_URL || '';
  if (!webhook) {
    return res.status(503).json({ error: 'Вебхук кадрового аудита не настроен' });
  }

  // Простой rate limit: не чаще 5 отправок в минуту на пользователя
  try {
    const { eval: evalRedis } = await import('../../../lib/redis.js');
    const kvModule = await import('../../../lib/redis.js');
    if (kvModule.redisEval) {
      const count = await kvModule.redisEval(RATE_SCRIPT, [RATE_LIMIT_KEY + ':' + user.id], []);
      if (count > 5) {
        return res.status(429).json({ error: 'Слишком много отправок. Подождите минуту.' });
      }
    }
  } catch { /* rate limit best-effort */ }

  const payload = {
    username: 'Кадровый аудит — ручное сообщение',
    embeds: [{
      color: 0x3C6EDF,
      author: { name: user.username },
      description: message,
      footer: { text: 'Ручное сообщение • Кадровый аудит' },
      timestamp: new Date().toISOString()
    }]
  };

  try {
    const url = new URL(webhook);
    url.searchParams.set('wait', 'true');
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      await writeSystemLog({
        level: 'error', category: 'discord', event: 'audit_announce_failed',
        message: `Ручная отправка в вебхук аудита не удалась (HTTP ${response.status})`,
        details: `user=${user.id} http=${response.status}`
      });
      return res.status(502).json({ error: `Discord ответил ${response.status}. Попробуйте позже.` });
    }

    const json = await response.json().catch(() => null);
    await writeSystemLog({
      level: 'info', category: 'discord', event: 'audit_announce_sent',
      message: 'Ручное сообщение отправлено в вебхук кадрового аудита',
      details: `user=${user.id} message_id=${json?.id || 'unknown'}`
    });
    return res.status(200).json({ ok: true, messageId: json?.id || null });
  } catch (error) {
    await writeSystemLog({
      level: 'error', category: 'discord', event: 'audit_announce_error',
      message: 'Ошибка при ручной отправке в вебхук аудита',
      details: String(error?.message || error).slice(0, 1000)
    });
    return res.status(502).json({ error: 'Не удалось отправить сообщение в Discord' });
  }
}
