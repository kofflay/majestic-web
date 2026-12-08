// pages/api/admin/hr-audit-action.js
// Ручное кадровое действие: тот же embed, что строится при одобрении заявки
// (buildPersonnelAuditPayload), но отправляется напрямую в WEBHOOK_AUDIT_URL
// без реестра заявок и без источника.
import { verifySessionToken } from '../../../lib/discord';
import { hasHrAuditAccess } from '../../../lib/hr-audit-access';
import { buildPersonnelAuditPayload, validateEmbed, DISCORD_ID_PATTERN } from '../../../lib/hr-audit-discord';
import { writeSystemLog } from '../../../lib/system-logs';

const ACTION_TYPES = ['hiring', 'report', 'highrank', 'transfer', 'transfer-to-lspd', 'resignation', 'reinstatement'];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await verifySessionToken(req.cookies?.token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  if (!hasHrAuditAccess(user)) {
    return res.status(403).json({ error: 'Доступ разрешён только уполномоченному проверяющему' });
  }

  const { type, data: rawData, employeeDiscordId, reviewerDiscordId } = req.body || {};
  if (!ACTION_TYPES.includes(type)) {
    return res.status(400).json({ error: 'Неизвестный тип действия' });
  }

  const employeeId = String(employeeDiscordId || '').trim();
  if (!DISCORD_ID_PATTERN.test(employeeId)) {
    return res.status(400).json({ error: 'Укажите корректный Discord ID сотрудника (17–20 цифр)' });
  }

  const data = {};
  for (const [k, v] of Object.entries(rawData || {})) {
    if (typeof v === 'string') data[k] = v.trim().slice(0, 1024);
  }

  // Требуемые поля по типу действия (как при обычном одобрении)
  const needed = {
    hiring: ['fullName', 'age', 'experience', 'lawKnowledge'],
    report: ['fullName', 'currentRank', 'targetRank'],
    highrank: ['fullName', 'rankRange'],
    transfer: ['fullName', 'rank', 'currentDepartment', 'targetDepartment', 'reason'],
    'transfer-to-lspd': ['fullName', 'rank', 'reason'],
    resignation: ['fullName', 'rankAtDismissal'],
    reinstatement: ['fullName', 'rankAtDismissal']
  }[type] || [];
  for (const key of needed) {
    const v = data[key];
    if (typeof v !== 'string' || !v.trim()) {
      return res.status(400).json({ error: 'Заполните все обязательные поля' });
    }
  }

  const webhook = process.env.WEBHOOK_AUDIT_URL || '';
  if (!webhook) {
    return res.status(503).json({ error: 'Вебхук кадрового аудита не настроен' });
  }

  // Собираем item-структуру, ожидаемую buildPersonnelAuditPayload
  const item = {
    type,
    title: 'Ручное действие',
    number: '—',
    submitter: { id: employeeId, username: data.fullName || 'Сотрудник' },
    data
  };
  const reviewer = DISCORD_ID_PATTERN.test(String(reviewerDiscordId || '').trim())
    ? { id: String(reviewerDiscordId).trim(), username: data.reviewerName || user.username }
    : { id: user.id, username: user.username };

  // Без ссылки на исходную заявку: ручное действие не связано с реестром
  const payload = buildPersonnelAuditPayload(item, reviewer, null, null);

  const embedError = validateEmbed(payload.embeds?.[0] || {});
  if (embedError) return res.status(400).json({ error: embedError });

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
        level: 'error', category: 'discord', event: 'audit_action_failed',
        message: `Ручное действие ${type} не отправлено (HTTP ${response.status})`,
        details: `user=${user.id} http=${response.status}`
      });
      return res.status(502).json({ error: `Discord ответил ${response.status}. Попробуйте позже.` });
    }

    const json = await response.json().catch(() => null);
    await writeSystemLog({
      level: 'info', category: 'discord', event: 'audit_action_sent',
      message: `Ручное действие ${type} отправлено в вебхук кадрового аудита`,
      details: `user=${user.id} employee=${employeeId} message_id=${json?.id || 'unknown'}`
    });
    return res.status(200).json({ ok: true, messageId: json?.id || null });
  } catch (error) {
    await writeSystemLog({
      level: 'error', category: 'discord', event: 'audit_action_error',
      message: 'Ошибка при отправке ручного действия',
      details: String(error?.message || error).slice(0, 1000)
    });
    return res.status(502).json({ error: 'Не удалось отправить сообщение в Discord' });
  }
}
