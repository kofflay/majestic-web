// pages/api/submit.js
import { createHash } from 'crypto';
import { verifySessionToken } from '../../lib/discord';
import { isBlacklisted, addToBlacklist } from '../../lib/blacklist';
import { checkSpam } from '../../lib/antispam';
import { kv } from '../../lib/redis.js';
import { acquireHrAuditLock } from '../../lib/hr-audit-locks';
import { recordSubmissionHistory } from '../../lib/submission-history';
import { canSubmitDuringGate } from '../../lib/submission-gate';
import { buildPendingAuditEmbed, buildSubmissionEmbed, getFormTitle, PROMOTION_ROLE_MENTION, validateEmbed } from '../../lib/hr-audit-discord';
import { 
  getDepartment, 
  getReportWebhook, 
  getTransferWebhook, 
  getRoleMentions,
  TRANSFER_DEPARTMENTS
} from '../../lib/departments';

const WHITELIST = ['200102286473691139'];

const GLOBAL_RATE_LIMIT_SCRIPT = `
if redis.call('EXISTS', KEYS[2]) == 1 then
  local ttl = redis.call('TTL', KEYS[2])
  if ttl < 1 then ttl = 3600 end
  return {1, ttl}
end

local count = redis.call('INCR', KEYS[1])
redis.call('EXPIRE', KEYS[1], 20)

if count > 10 then
  redis.call('SET', KEYS[2], '1', 'EX', 3600)
  redis.call('DEL', KEYS[1])
  return {1, 3600}
end

return {0, count}
`;

async function rejectSubmission(res, user, type, formData, leaveType, statusCode, message) {
  await recordSubmissionHistory(user.id, {
    type,
    title: getFormTitle(type, formData?.department, formData?.targetDepartment, leaveType),
    status: 'not_sent',
  });
  return res.status(statusCode).json({ error: message });
}

const webhooks = {
  promotion: process.env.WEBHOOK_PROMOTION,
  highrank: process.env.WEBHOOK_HIGH_RANK_REPORT,
  resignation: process.env.WEBHOOK_RESIGNATION,
  reinstatement: process.env.WEBHOOK_REINSTATEMENT,
  'transfer-to-lspd': process.env.WEBHOOK_TRANSFER_TO_LSPD,
  hiring: process.env.WEBHOOK_HIRING,
  'weapon-request': process.env.WEBHOOK_WEAPON_REQUEST,
  leave: process.env.WEBHOOK_LEAVE,
  premium: process.env.WEBHOOK_PREMIUM,
  complaintPublic: process.env.WEBHOOK_COMPLAINT_PUBLIC,
  complaintPrivate: process.env.WEBHOOK_COMPLAINT_PRIVATE
};


const RANK_RANGE_OPTIONS = [
  '1-2 ранг', '2-3 ранг', '3-4 ранг', '4-5 ранг', '5-6 ранг',
  '6-7 ранг', '7-8 ранг', '8-9 ранг', '9-10 ранг', '10-11 ранг',
  '11-12 ранг', '12-13 ранг', '13-14 ранг', '14-15 ранг'
];
const WEAPON_OPTIONS = [
  { value: 'drone', label: ' Дрон', departments: ['k9', 'db'] },
  { value: 'defik', label: ' Дефибриллятор' },
  { value: 'combat-mg', label: ' Combat MG' },
  { value: 'combat-mg-mk2', label: ' Combat MG Mk2' },
  { value: 'marksman-rifle-mk2', label: ' Marksman Rifle Mk2' },
  { value: 'sniper-rifle', label: ' Sniper Rifle' },
  { value: 'heavy-sniper', label: ' Heavy Sniper' },
  { value: 'heavy-sniper-mk2', label: ' Heavy Sniper Mk2' },
  { value: 'precision-rifle', label: ' Precision Rifle' }
];

function hasText(data, key) {
  return typeof data[key] === 'string' && data[key].trim().length > 0;
}

function validateSubmission(type, data, leaveType) {
  const required = {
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
    promotion: ['fullName', 'rankRange', 'reportLink']
  };

  for (const key of required[type] || []) {
    if (!hasText(data, key)) return 'Заполните все обязательные поля.';
  }

  const limits = {
    fullName: 120, complainantName: 120, targetName: 120, incidentDate: 80,
    rank: 40, rankRange: 30, age: 10, department: 20,
    currentDepartment: 20, targetDepartment: 20, participants: 900,
    comment: 900, description: 1000, evidence: 1000
  };
  for (const [key, value] of Object.entries(data)) {
    if (typeof value !== 'string') return 'Некорректный формат данных формы.';
    const max = limits[key] || 1000;
    if (value.length > max) return `Поле «${key}» слишком длинное (максимум ${max} символов).`;
  }

  const validRank = value => /^[1-9]$|^1[0-5]$/.test(value || '');
  if (type === 'resignation' && !validRank(data.rankAtDismissal)) return 'Выберите корректный ранг, с которого увольняется сотрудник.';
  if (type === 'report') {
    if (!getDepartment(data.department)) return 'Выберите существующий отдел.';
    if (!validRank(data.currentRank) || !validRank(data.targetRank)) return 'Выберите корректный ранг.';
    if (data.targetRank === '10' && data.isInstructor !== 'yes') {
      return 'Для повышения на 10 ранг необходимо быть назначенным инструктором.';
    }
  }
  if (type === 'transfer') {
    if (!getDepartment(data.currentDepartment) || !getDepartment(data.targetDepartment)) return 'Выберите существующий отдел.';
    if (data.currentDepartment === data.targetDepartment) return 'Нельзя перевестись в тот же отдел.';
    if (!TRANSFER_DEPARTMENTS.some(dept => dept.id === data.targetDepartment)) return 'В выбранный отдел перевод недоступен.';
    if (!validRank(data.rank)) return 'Выберите корректный ранг.';
    if (data.targetDepartment === 'db') {
      for (const key of ['dbWhatIs', 'dbExperience', 'dbExamples', 'dbServers', 'dbKnowledge', 'dbLawKnowledge']) {
        if (!hasText(data, key)) return 'Заполните дополнительные вопросы для DB.';
      }
    }
    if (data.targetDepartment === 'swat') {
      if (!hasText(data, 'swatShooting') || !hasText(data, 'swatRollback')) return 'Заполните дополнительные вопросы для SWAT.';
    }
  }
  if (type === 'highrank' || type === 'promotion') {
    if (!RANK_RANGE_OPTIONS.includes(data.rankRange)) return 'Выберите корректный диапазон рангов.';
  }
  if (type === 'reinstatement') {
    if (!validRank(data.rankAtDismissal)) return 'Укажите корректный ранг на момент увольнения.';
    if (!['yes', 'no'].includes(data.wasWarned)) return 'Укажите, было ли увольнение после Ban/Warn.';
    if (data.wasWarned === 'yes' && !hasText(data, 'stateFractionsProof')) return 'Добавьте доказательство одобрения State Fractions.';
  }
  if (type === 'leave') {
    if (!['ooc', 'ic'].includes(leaveType)) return 'Выберите тип отпуска.';
    if (!getDepartment(data.department)) return 'Выберите существующий отдел.';
  }
  if (type === 'weapon-request') {
    if (!getDepartment(data.department) || !validRank(data.rank)) return 'Выберите существующий отдел и корректный ранг.';
    const weapon = WEAPON_OPTIONS.find(item => item.value === data.weapon || item.label === data.weapon);
    if (!weapon) return 'Выберите оружие из списка.';
    if (weapon.departments && !weapon.departments.includes(data.department)) return 'Дрон доступен только для отделов K9 и DB.';
  }
  if (type === 'hiring') {
    if (!/^(10|[1-9])$/.test(data.lawKnowledge)) return 'Оценка знания законов должна быть от 1 до 10.';
  }
  if (type === 'premium') {
    if (!getDepartment(data.department)) return 'Выберите существующий отдел.';
    const rows = data.participants.split('\n').map(line => line.trim()).filter(Boolean);
    if (!rows.length || rows.length > 10) return 'В заявке должно быть от 1 до 10 участников.';
    for (const line of rows) {
      const parts = line.split('|').map(part => part.trim());
      if (parts.length !== 4 || parts.some(part => !part)) return 'Проверьте данные участников: имя, ранг, Static ID и количество недель.';
    }
  }
  if (type === 'complaint') {
    const rawLinks = data.evidence.match(/https?:\/\/[^\s<>()]+/g) || [];
    if (!rawLinks.length) return 'В доказательствах должна быть хотя бы одна ссылка.';
    if (rawLinks.length > 8) return 'Можно добавить не более 8 ссылок на доказательства.';
    const allowedHosts = ['imgur.com', 'yapx.ru', 'youtube.com', 'youtu.be', 'medal.tv', 'streamable.com', 'discord.com', 'cdn.discordapp.com', 'ibb.co', 'prnt.sc'];
    for (const raw of rawLinks) {
      try {
        const cleaned = raw.replace(/[),.!?;:]+$/, '');
        const parsed = new URL(cleaned);
        const host = parsed.hostname.toLowerCase();
        const allowed = ['http:', 'https:'].includes(parsed.protocol) &&
          allowedHosts.some(domain => host === domain || host.endsWith('.' + domain));
        if (!allowed) return 'Ссылка не разрешена. Используйте imgur, yapx, YouTube, Medal, Streamable, Discord, ibb или prnt.sc.';
      } catch {
        return 'Одна из ссылок на доказательства имеет некорректный формат.';
      }
    }
  }

  return null;
}

async function sendToDiscord(webhookUrl, data, retries = 3, options = {}) {
  let lastError = null;
  const baseUrl = data.thread_id ? `${webhookUrl}?${new URLSearchParams({ thread_id: String(data.thread_id) })}` : webhookUrl;
  const url = options.waitForConfirmation
    ? `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}wait=true`
    : baseUrl;
  const { thread_id, ...payload } = data;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000)
      });
      if (res.ok) {
        if (!options.waitForConfirmation) return { success: true };
        let messageId = null;
        try {
          const message = await res.json();
          messageId = typeof message?.id === 'string' ? message.id : null;
        } catch {}
        return { success: true, messageId };
      }
      if (res.status === 429) {
        if (i >= retries - 1) {
          return { success: false, error: 'Discord временно ограничил отправку' };
        }
        const retryAfter = Number.parseFloat(res.headers.get('Retry-After'));
        const delaySeconds = Number.isFinite(retryAfter)
          ? Math.min(Math.max(retryAfter, 1), 10)
          : 5;
        await new Promise(resolve => setTimeout(resolve, delaySeconds * 1000));
        continue;
      }
      console.error('Submission webhook failed:', { status: res.status });
      return { success: false, error: 'ошибка Discord' };
    } catch (error) {
      lastError = error;
      if (i < retries - 1) await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  return { success: false, error: lastError?.message, unconfirmed: Boolean(options.waitForConfirmation && lastError) };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const user = await verifySessionToken(req.cookies.token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { type, leaveType, submissionId, ...formData } = req.body || {};
  const submissionRecordId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  const validTypes = new Set(['report', 'transfer', 'highrank', 'resignation', 'reinstatement', 'transfer-to-lspd', 'hiring', 'weapon-request', 'premium', 'complaint', 'leave', 'promotion']);
  if (!validTypes.has(type)) return res.status(400).json({ error: 'Неизвестный тип заявления' });

  try {
    if (!(await canSubmitDuringGate(user.id, type))) {
      return res.status(423).json({ error: 'Приём новых заявок временно приостановлен. Попробуйте позже.' });
    }
  } catch (error) {
    console.error('Submission gate lookup failed:', error);
    return res.status(503).json({ error: 'Не удалось проверить доступность приёма заявок. Попробуйте позже.' });
  }

  const validationError = validateSubmission(type, formData, leaveType);
  if (validationError) return rejectSubmission(res, user, type, formData, leaveType, 400, validationError);

  const employeeOnlyTypes = new Set(['report', 'transfer', 'resignation', 'weapon-request', 'leave', 'promotion']);
  const userRoles = Array.isArray(user.roles) ? user.roles.map(String) : [];
  const STAFF_ROLE_ID = '1562471975941574676';
  const HIGH_RANK_ROLE_ID = '1562471950117240832';
  if (employeeOnlyTypes.has(type) && !userRoles.includes(STAFF_ROLE_ID)) {
    return res.status(403).json({ error: 'Для подачи этой формы требуется роль сотрудника LSPD' });
  }
  if (type === 'highrank' && !userRoles.includes(HIGH_RANK_ROLE_ID)) {
    return res.status(403).json({ error: 'Для подачи отчёта требуется роль старшего состава' });
  }

  const ip = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
  const isWhitelisted = WHITELIST.includes(user.id);

  if (!isWhitelisted) {
    try {
      const globalLimit = await kv.eval(
        GLOBAL_RATE_LIMIT_SCRIPT,
        ['lspd:global:requests', 'lspd:global:locked'],
        []
      );
      if (!Array.isArray(globalLimit) || globalLimit.length < 2) {
        throw new Error('Global submission limit returned an invalid storage response');
      }
      const [isLocked, ttl] = globalLimit.map(Number);
      if (isLocked) {
        return rejectSubmission(
          res, user, type, formData, leaveType, 429,
          ` Сайт заблокирован. Подождите ${Math.ceil((ttl > 0 ? ttl : 3600) / 60)} мин.`
        );
      }

      if (await isBlacklisted(user.id, ip)) {
        return rejectSubmission(res, user, type, formData, leaveType, 403, ' Вы заблокированы.');
      }

      const spamCheck = await checkSpam(user.id, ip);
      if (spamCheck.isSpam) {
        if (spamCheck.ban) await addToBlacklist(user.id, user.username, spamCheck.reason, ip);
        return rejectSubmission(res, user, type, formData, leaveType, 429, spamCheck.message);
      }
    } catch (error) {
      console.error('Submission protection storage failed:', error);
      return rejectSubmission(
        res, user, type, formData, leaveType, 503,
        'Защита отправки временно недоступна. Попробуйте позже.'
      );
    }
  }

  const department = formData.department;
  const targetDepartment = formData.targetDepartment;

  let webhookUrl, roleMentions = '', threadId = null;

  if (type === 'report') {
    const dept = getDepartment(department);
    if (!dept) return rejectSubmission(res, user, type, formData, leaveType, 400, 'Выберите отдел');
    webhookUrl = getReportWebhook(department);
    if (!webhookUrl) return rejectSubmission(res, user, type, formData, leaveType, 500, 'Вебхук не настроен');
    roleMentions = getRoleMentions(department);
  } else if (type === 'transfer') {
    webhookUrl = getTransferWebhook(targetDepartment);
    if (!webhookUrl) return rejectSubmission(res, user, type, formData, leaveType, 500, 'Вебхук не настроен');
    roleMentions = getRoleMentions(targetDepartment);
  } else if (type === 'highrank') { webhookUrl = webhooks.highrank; roleMentions = '<@&1562471930592890921> <@&1577407855617773658>'; }
  else if (type === 'resignation') { webhookUrl = webhooks.resignation; roleMentions = '<@&1562471950117240832>'; }
  else if (type === 'reinstatement') { webhookUrl = webhooks.reinstatement; roleMentions = '<@&1577449792165126298>'; }
  else if (type === 'transfer-to-lspd') { webhookUrl = webhooks['transfer-to-lspd']; roleMentions = '<@&1577407855617773658>'; }
  else if (type === 'hiring') { webhookUrl = webhooks.hiring; roleMentions = '<@&1577449792165126298> <@&1562471963413446731>'; }
  else if (type === 'weapon-request') { webhookUrl = webhooks['weapon-request']; roleMentions = '<@&1577407855617773658>'; }
  else if (type === 'premium') { webhookUrl = webhooks.premium; roleMentions = ''; }
  else if (type === 'complaint') { webhookUrl = webhooks.complaintPrivate; roleMentions = '<@&1562471959311290382>'; }
  else if (type === 'leave') {
    webhookUrl = webhooks.leave;
    roleMentions = getRoleMentions(department);
    threadId = leaveType === 'ooc' ? '1577457431158726707' : '1577457461063979161';
  } else { webhookUrl = webhooks.promotion; roleMentions = PROMOTION_ROLE_MENTION; }
  if (!webhookUrl) return rejectSubmission(res, user, type, formData, leaveType, 500, 'Вебхук не настроен');

  if (!isWhitelisted) {
    const ipCount = await kv.get(`lspd:spam:ip:${ip}`);
    if (ipCount && parseInt(ipCount) >= 6) return rejectSubmission(res, user, type, formData, leaveType, 429, ' Слишком много с IP.');
  }

  const baseEmbed = buildSubmissionEmbed({ type, department, targetDepartment, leaveType, user, formData, weaponOptions: WEAPON_OPTIONS });
  const embedError = validateEmbed(baseEmbed);
  if (embedError) return rejectSubmission(res, user, type, formData, leaveType, 400, embedError);

  const discordPayload = {
    content: [roleMentions.trim(), `<@${user.id}>`].filter(Boolean).join(' '),
    embeds: [baseEmbed],
    username: 'Suspect Forms',
    avatar_url: 'https://suspect-famq.ru/logo.gif',
    ...(threadId ? { thread_id: threadId } : {})
  };

  let result;
  let embed = baseEmbed;
  let hrAuditNumber = null;
  if (['report', 'highrank', 'promotion', 'transfer', 'transfer-to-lspd', 'hiring', 'resignation', 'reinstatement'].includes(type)) {
    const submittedAt = new Date().toISOString();
    // The existing high-rank form does not send a client idempotency token.
    // A short-lived fingerprint prevents duplicate clicks/retries without blocking a later new report.
    const auditRequestId = `${type}-${createHash('sha256').update(JSON.stringify([user.id, type, formData])).digest('hex')}`;
    const auditIdempotencyTtl = 600;
    const auditItem = {
      id: '',
      number: 0,
      type,
      title: baseEmbed.title,
      status: 'pending',
      deliveryPending: true,
      submittedAt,
      submitter: { id: String(user.id), username: user.username || 'Unknown' },
      data: formData,
      history: [{ action: 'submitted', at: submittedAt, userId: String(user.id) }],
      discordPayload
    };

    try {
      // Allocate the immutable number and persist the complete retry payload in one Redis transaction.
      const allocation = await kv.eval(
        `
local existing = redis.call('GET', KEYS[4])
if existing then
  return {tonumber(existing), 0}
end
local current = tonumber(redis.call('GET', KEYS[1]) or '0') or 0
local latest = tonumber(redis.call('LINDEX', KEYS[3], 0) or '0') or 0
if latest > current then
  redis.call('SET', KEYS[1], tostring(latest))
end
local number = redis.call('INCR', KEYS[1])
local item = cjson.decode(ARGV[1])
item.id = tostring(number)
item.number = number
redis.call('SET', KEYS[2] .. tostring(number), cjson.encode(item))
redis.call('LPUSH', KEYS[3], tostring(number))
redis.call('SET', KEYS[4], tostring(number), 'EX', tonumber(ARGV[2]))
return {number, 1}
`,
        ['lspd:hr-audit:sequence', 'lspd:hr-audit:item:', 'lspd:hr-audit:ids', `lspd:hr-audit:request:${user.id}:${auditRequestId}`],
        [JSON.stringify(auditItem), String(auditIdempotencyTtl)]
      );
      if (!Array.isArray(allocation) || allocation.length !== 2) {
        throw new Error('HR audit allocation returned an invalid response');
      }
      hrAuditNumber = Number(allocation[0]);
      if (!Number.isSafeInteger(hrAuditNumber) || hrAuditNumber < 1 || hrAuditNumber > 999999999999) {
        throw new Error('HR audit allocation returned an invalid sequence number');
      }
      const allocationCreated = Number(allocation[1]);
      if (allocationCreated !== 0 && allocationCreated !== 1) {
        throw new Error('HR audit allocation returned an invalid creation status');
      }
      const created = allocationCreated === 1;
      const itemKey = `lspd:hr-audit:item:${hrAuditNumber}`;
      if (!created) {
        const existing = await kv.get(itemKey);
        if (!existing || existing.type !== type || String(existing.submitter?.id || '') !== String(user.id)) {
          throw new Error('HR audit idempotency record points to a missing or mismatched item');
        }
        return res.status(200).json({
          success: true,
          number: hrAuditNumber,
          duplicate: true,
          ...(existing.deliveryPending ? {
            warning: `Заявка №${hrAuditNumber} уже сохранена. Повторная отправка не выполнялась; проверьте её состояние в кадровом реестре.`
          } : {})
        });
      }

      const deliveryLock = await acquireHrAuditLock('delivery', hrAuditNumber);
      if (!deliveryLock) {
        return res.status(200).json({
          success: true,
          number: hrAuditNumber,
          warning: `Заявка №${hrAuditNumber} сохранена в реестре. Отправка занята другим процессом; проверяющий сможет повторить доставку.`
        });
      }

      try {
        const auditUrl = `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://suspect-famq.ru').replace(/\/$/, '')}/audit?id=${hrAuditNumber}`;
        // Match the High-Rank workflow: the initial department webhook is a concise
        // notification. The complete form data is restored into this same message
        // when the HR reviewer accepts or rejects the application.
        embed = buildPendingAuditEmbed(baseEmbed, auditUrl, user.id, formData.fullName);
        discordPayload.embeds = [embed];

        let storedBeforeSend = await kv.get(itemKey);
        if (
          !storedBeforeSend
          || storedBeforeSend.type !== type
          || String(storedBeforeSend.id) !== String(hrAuditNumber)
        ) {
          throw new Error('Persisted HR audit record is missing or invalid');
        }

        // Keep the direct review link in the durable payload so manual delivery retries
        // publish the same concise message with the exact application URL.
        storedBeforeSend = {
          ...storedBeforeSend,
          discordPayload: { ...discordPayload }
        };
        await kv.set(itemKey, storedBeforeSend);

        // A reviewer retry may win the short race between the atomic record creation
        // and this initial sender acquiring its lock. Never send the same item twice.
        if (storedBeforeSend.deliveryPending !== true) {
          return res.status(200).json({
            success: true,
            number: hrAuditNumber,
            duplicate: true,
            alreadyDelivered: storedBeforeSend.deliveryPending === false
          });
        }

        const previousDeliveryAttempt = Number(storedBeforeSend.deliveryAttempts) > 0
          || storedBeforeSend.deliveryUnconfirmed === true
          || (Array.isArray(storedBeforeSend.history) && storedBeforeSend.history.some(entry =>
            ['delivery_attempted', 'delivery_pending', 'delivery_unconfirmed', 'delivery_retry_attempted', 'delivery_retry_unconfirmed', 'delivery_retry_failed']
              .includes(entry?.action)
          ));
        if (previousDeliveryAttempt) {
          return res.status(200).json({
            success: true,
            number: hrAuditNumber,
            warning: `Для заявки №${hrAuditNumber} отправка уже предпринималась. Чтобы не создать дубликат, автоматическую повторную отправку остановил; проверьте канал отдела и используйте ручной повтор из кадрового аудита только после проверки.`
          });
        }

        const attemptAt = new Date().toISOString();
        const attempted = {
          ...storedBeforeSend,
          deliveryAttempts: (Number.isSafeInteger(storedBeforeSend.deliveryAttempts) ? storedBeforeSend.deliveryAttempts : 0) + 1,
          lastDeliveryAttemptAt: attemptAt,
          history: [...(Array.isArray(storedBeforeSend.history) ? storedBeforeSend.history : []), {
            action: 'delivery_attempted',
            at: attemptAt,
            userId: 'system'
          }]
        };

        try {
          // Persist the attempt before calling Discord; never send if this write fails.
          await kv.set(itemKey, attempted);
        } catch (attemptStateError) {
          console.error('HR audit delivery attempt could not be recorded:', { number: hrAuditNumber, error: attemptStateError });
          return res.status(200).json({
            success: true,
            number: hrAuditNumber,
            warning: `Заявка №${hrAuditNumber} сохранена, но состояние попытки доставки не удалось записать. Проверьте кадровый реестр перед повторной отправкой.`
          });
        }

        // Audit submissions use one confirmed attempt. A network timeout is ambiguous,
        // so automatic retries could create duplicate Discord messages.
        result = await sendToDiscord(webhookUrl, discordPayload, 1, { waitForConfirmation: true });
        if (result.success && /^\d{17,20}$/.test(String(result.messageId || ''))) {
          const deliveredAt = new Date().toISOString();
          const delivered = {
            ...attempted,
            deliveryPending: false,
            discordPayload: null,
            deliveredAt,
            deliveryMessageId: result.messageId,
            history: [...attempted.history, {
              action: 'delivered',
              at: deliveredAt,
              userId: 'system'
            }]
          };

          try {
            await kv.set(itemKey, delivered);
          } catch (deliveryStateError) {
            console.error('Discord accepted HR audit report but Redis delivery state could not be updated:', { number: hrAuditNumber, error: deliveryStateError });
            const persisted = await kv.get(itemKey).catch(() => null);
            if (!(persisted?.deliveryPending === false && persisted.deliveredAt === deliveredAt)) {
              await kv.set(itemKey, {
                ...(persisted || attempted), deliveryPending: true, deliveryUnconfirmed: true,
                history: [...(Array.isArray(persisted?.history) ? persisted.history : attempted.history), {
                  action: 'delivery_unconfirmed', at: new Date().toISOString(), userId: 'system'
                }]
              }).catch(() => {});
              return res.status(200).json({
                success: true,
                number: hrAuditNumber,
                warning: `Discord подтвердил заявку №${hrAuditNumber}, но реестр не подтвердил ID сообщения. Повторная отправка заблокирована; сначала проверьте канал отдела.`
              });
            }
          }
        } else {
          const deliveryUnconfirmed = result.success === true || result.unconfirmed === true;
          console.error('HR audit application is stored but Discord delivery was not confirmed:', { number: hrAuditNumber, error: result.error, deliveryUnconfirmed });
          const pendingAt = new Date().toISOString();
          const pending = {
            ...attempted,
            deliveryUnconfirmed,
            history: [...attempted.history, {
              action: deliveryUnconfirmed ? 'delivery_unconfirmed' : 'delivery_pending',
              at: pendingAt,
              userId: 'system'
            }]
          };
          try {
            await kv.set(itemKey, pending);
          } catch (historyError) {
            console.error('HR audit delivery-pending history failed:', historyError);
          }
          try {
            await recordSubmissionHistory(user.id, { type, title: embed.title, status: 'delivery_pending', auditNumber: hrAuditNumber, referenceId: submissionRecordId });
          } catch (historyError) {
            console.error('HR audit delivery-pending submission history failed:', historyError);
          }
          return res.status(200).json({
            success: true,
            number: hrAuditNumber,
            warning: deliveryUnconfirmed
              ? `Заявка №${hrAuditNumber} сохранена, но подтверждение Discord не получено или не вернулся ID сообщения. Автоматический повтор заблокирован — сначала проверьте канал отдела.`
              : `Заявка №${hrAuditNumber} сохранена в кадровом реестре, но Discord отклонил доставку. Её можно повторить из кадрового аудита.`
          });
        }
      } finally {
        await deliveryLock.release();
      }
    } catch (storageError) {
      console.error('HR audit register transaction failed:', storageError);
      if (hrAuditNumber) {
        return res.status(200).json({
          success: true,
          number: hrAuditNumber,
          warning: `Заявка №${hrAuditNumber} уже получила номер в кадровом реестре. Состояние доставки не удалось подтвердить; не отправляйте её повторно, сначала проверьте реестр и канал отдела.`
        });
      }
      return res.status(503).json({ error: 'Не удалось надёжно сохранить заявку в кадровом реестре. Повторите отправку позже.' });
    }
  } else {
    result = await sendToDiscord(webhookUrl, discordPayload);
    if (!result.success) {
      return rejectSubmission(res, user, type, formData, leaveType, 502, `Не удалось отправить: ${result.error || 'ошибка Discord'}`);
    }
  }

  // Discord delivery succeeded.
  try {
    await recordSubmissionHistory(user.id, { type, title: embed.title, status: 'sent', auditNumber: hrAuditNumber });
  } catch (historyError) {
    console.error('Submission history update failed after delivery:', historyError);
  }

  let publicWarning = null;
  if (type === 'complaint') {
    if (!webhooks.complaintPublic) {
      publicWarning = 'Жалоба доставлена в закрытый канал, но публичный вебхук не настроен.';
    } else {
      const publicEmbed = {
        title: ' ЖАЛОБА НА СОТРУДНИКА',
        color: 0xFF0000,
        fields: [
          { name: ' На кого', value: formData.targetName, inline: false },
          { name: ' Когда', value: formData.incidentDate, inline: false },
          { name: ' Описание', value: formData.description.slice(0, 1024), inline: false }
        ],
        footer: { text: 'Suspect Forms • ' + new Date().toLocaleDateString('ru-RU') },
        timestamp: new Date().toISOString()
      };
      const publicResult = await sendToDiscord(webhooks.complaintPublic, {
        embeds: [publicEmbed],
        username: 'Suspect Forms',
        avatar_url: 'https://suspect-famq.ru/logo.gif'
      });
      if (!publicResult.success) {
        publicWarning = 'Жалоба сохранена в закрытом канале, но публичная сводка не отправилась. Сообщите администратору.';
      }
    }
  }

  // После успешной отправки в Discord ошибки KV не должны провоцировать повторную отправку той же формы.
  try {
    const today = new Date().toISOString().split('T')[0];
    await kv.incr('lspd:stats:total');
    await kv.incr(`lspd:stats:${today}`);
    if (['report', 'highrank', 'promotion', 'transfer', 'transfer-to-lspd', 'hiring', 'resignation', 'reinstatement'].includes(type)) {
    const globalRequest = {
      id: submissionRecordId,
      type: type || 'unknown',
      title: embed.title,
      username: user.username,
      userId: user.id,
      date: new Date().toISOString(),
      processed: false,
      data: formData
    };
    await kv.set(`lspd:submission:detail:${user.id}:${submissionRecordId}`, globalRequest);
    await kv.lpush('lspd:submissions:all', JSON.stringify(globalRequest));
    await kv.ltrim('lspd:submissions:all', 0, 199);
    }
  } catch (storageError) {
    console.error('Submission delivered to Discord, but history storage failed:', storageError);
  }

  res.status(200).json({ success: true, ...(hrAuditNumber ? { number: hrAuditNumber } : {}), ...(publicWarning ? { warning: publicWarning } : {}) });
}
