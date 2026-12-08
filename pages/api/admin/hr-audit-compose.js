// pages/api/admin/hr-audit-compose.js
// Ручная отправка заявки произвольного типа в вебхук кадрового аудита (WEBHOOK_AUDIT_URL).
// Embed строится той же функцией buildSubmissionEmbed, что и при обычной подаче форм,
// но ничего не пишется в Redis-реестр аудита и не создаются записи заявок.
import { verifySessionToken } from '../../../lib/discord';
import { hasHrAuditAccess } from '../../../lib/hr-audit-access';
import { buildSubmissionEmbed, validateEmbed, getFormTitle } from '../../../lib/hr-audit-discord';
import { writeSystemLog } from '../../../lib/system-logs';

const SUPPORTED_TYPES = [
  'promotion', 'report', 'highrank', 'transfer', 'transfer-to-lspd',
  'hiring', 'resignation', 'reinstatement', 'leave', 'premium', 'complaint', 'weapon-request'
];

const REQUIRED = {
  report: ['fullName', 'department', 'currentRank', 'targetRank', 'workLinks'],
  transfer: ['fullName', 'rank', 'currentDepartment', 'targetDepartment', 'reason'],
  highrank: ['fullName', 'rankRange', 'workLink'],
  resignation: ['fullName', 'rankAtDismissal', 'screenshot'],
  reinstatement: ['fullName', 'rankAtDismissal', 'rankProof', 'wasWarned'],
  'transfer-to-lspd': ['fullName', 'approvalProof', 'rankProof'],
  hiring: ['fullName', 'age', 'experience', 'lawKnowledge', 'passport', 'militaryId', 'medical'],
  'weapon-request': ['fullName', 'department', 'rank', 'weapon'],
  premium: ['department', 'participants'],
  complaint: ['complainantName', 'targetName', 'incidentDate', 'description', 'evidence'],
  leave: ['fullName', 'department', 'reason', 'startDate', 'endDate'],
  promotion: ['fullName', 'rankRange', 'reason']
};

const WEAPON_OPTIONS = [];

function hasText(data, key) {
  const v = data?.[key];
  return typeof v === 'string' ? v.trim().length > 0 : v != null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await verifySessionToken(req.cookies?.token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  if (!hasHrAuditAccess(user)) {
    return res.status(403).json({ error: 'Доступ разрешён только уполномоченному проверяющему' });
  }

  const { type, data: rawData, department, targetDepartment, leaveType } = req.body || {};
  if (!SUPPORTED_TYPES.includes(type)) {
    return res.status(400).json({ error: 'Неизвестный тип формы' });
  }

  const data = {};
  for (const [k, v] of Object.entries(rawData || {})) {
    if (typeof v === 'string') data[k] = v.trim().slice(0, 1024);
  }

  if (type === 'promotion' && !hasText(data, 'reason') && hasText(data, 'reportLink')) data.reason = data.reportLink;

  for (const key of REQUIRED[type] || []) {
    if (!hasText(data, key)) return res.status(400).json({ error: 'Заполните все обязательные поля' });
  }

  // department/targetDepartment приходят отдельными полями для типов с выбором отдела
  if (REQUIRED[type]?.includes('department') && !data.department) data.department = department || '';
  if (type === 'transfer' && targetDepartment) data.targetDepartment = targetDepartment;

  const webhook = process.env.WEBHOOK_AUDIT_URL || '';
  if (!webhook) {
    return res.status(503).json({ error: 'Вебхук кадрового аудита не настроен' });
  }

  const embed = buildSubmissionEmbed({
    type,
    department: data.department || department,
    targetDepartment: data.targetDepartment || targetDepartment,
    leaveType,
    user,
    formData: data,
    weaponOptions: WEAPON_OPTIONS
  });
  embed.title = `[РУЧНАЯ] ${getFormTitle(type, data.department || department, data.targetDepartment || targetDepartment, leaveType)}`;

  const embedError = validateEmbed(embed);
  if (embedError) return res.status(400).json({ error: embedError });

  const payload = {
    username: 'Suspect Forms — ручная отправка',
    embeds: [embed]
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
        level: 'error', category: 'discord', event: 'audit_compose_failed',
        message: `Ручная отправка формы ${type} не удалась (HTTP ${response.status})`,
        details: `user=${user.id} http=${response.status}`
      });
      return res.status(502).json({ error: `Discord ответил ${response.status}. Попробуйте позже.` });
    }

    const json = await response.json().catch(() => null);
    await writeSystemLog({
      level: 'info', category: 'discord', event: 'audit_compose_sent',
      message: `Ручная форма ${type} отправлена в вебхук кадрового аудита`,
      details: `user=${user.id} message_id=${json?.id || 'unknown'}`
    });
    return res.status(200).json({ ok: true, messageId: json?.id || null });
  } catch (error) {
    await writeSystemLog({
      level: 'error', category: 'discord', event: 'audit_compose_error',
      message: 'Ошибка при ручной отправке формы',
      details: String(error?.message || error).slice(0, 1000)
    });
    return res.status(502).json({ error: 'Не удалось отправить сообщение в Discord' });
  }
}
