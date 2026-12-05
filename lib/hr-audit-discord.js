// Discord formatting for form submissions and HR audit notifications.
// API handlers own webhook routing, delivery and persistence.
import { getDepartment } from './departments';
import { AUDIT_FORM_SCHEMAS } from './hr-audit-shared';

export const PROMOTION_ROLE_MENTION = '<@&1562471950117240832>';
export const DISCORD_ID_PATTERN = /^\d{17,20}$/;

export function validateEmbed(embed) {
  const fields = Array.isArray(embed.fields) ? embed.fields : [];
  if (fields.length > 25) return 'Слишком много полей для отправки в Discord.';
  let total = (embed.title || '').length + (embed.description || '').length +
    (embed.footer?.text || '').length + (embed.author?.name || '').length;
  for (const field of fields) {
    if (!field.name || field.name.length > 256) return 'Название одного из полей превышает лимит Discord.';
    if (!field.value || field.value.length > 1024) return 'Одно из полей превышает лимит Discord (1024 символа).';
    total += field.name.length + field.value.length;
  }
  if (total > 6000) return 'Объём текста превышает лимит Discord для одного embed.';
  return null;
}

export function buildSubmissionEmbed({ type, department, targetDepartment, leaveType, user, formData, weaponOptions }) {
  return {
    title: getFormTitle(type, department, targetDepartment, leaveType),
    color: getFormColor(type),
    author: { name: user.username, icon_url: `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png` },
    fields: [
      { name: ' Discord', value: `<@${user.id}>`, inline: true },
      ...buildFields(type, department, targetDepartment, formData, leaveType, user.id, weaponOptions)
    ],
    footer: { text: 'Suspect Forms • ' + new Date().toLocaleDateString('ru-RU') },
    timestamp: new Date().toISOString()
  };
}

export function buildPendingAuditEmbed(baseEmbed, auditUrl, userId, fullName) {
  return {
    ...baseEmbed,
    description: `[Открыть заявку для одобрения или отклонения](${auditUrl})`,
    fields: [
      { name: ' Discord', value: `<@${userId}>`, inline: true },
      { name: ' Имя Фамилия + Статик', value: String(fullName || 'Не указано').slice(0, 1024), inline: false }
    ]
  };
}

export function getFormTitle(type, department, targetDepartment, leaveType) {
  if (type === 'report') { const d = getDepartment(department); return ` Отчёт о повышении • ${d ? d.name : 'Отдел'}`; }
  if (type === 'transfer') { const d = getDepartment(targetDepartment); return ` Запрос на перевод в ${d ? d.name : 'Отдел'}`; }
  if (type === 'highrank') return ' Отчёт на повышение (Хай Ранги)';
  if (type === 'resignation') return ' Заявление на увольнение';
  if (type === 'reinstatement') return ' Восстановление в LSPD';
  if (type === 'transfer-to-lspd') return ' Перевод в LSPD';
  if (type === 'hiring') return ' Трудоустройство в LSPD';
  if (type === 'weapon-request') return ' Запрос на спец вооружение';
  if (type === 'premium') return ' Премия';
  if (type === 'complaint') return ' ЖАЛОБА НА СОТРУДНИКА';
  if (type === 'leave') return ` ${leaveType === 'ooc' ? 'OOC' : 'IC'} Отпуск`;
  return ' Запрос на повышение';
}

function getFormColor(type) {
  const c = { promotion:0x4CAF50, transfer:0x2196F3, report:0xFF9800, highrank:0xFF69B4, resignation:0xDC3545, reinstatement:0x9C27B0, 'transfer-to-lspd':0x00BCD4, hiring:0x4CAF50, 'weapon-request':0xFF5722, premium:0xFFD700, complaint:0xFF0000, leave:0x00BCD4 };
  return c[type] || 0x5865F2;
}

function buildFields(type, department, targetDepartment, data, leaveType, userId, weaponOptions) {
  const base = [
    { name: ' Отправитель', value: `<@${userId}>`, inline: true },
    { name: ' Discord ID', value: userId, inline: true }
  ];

  if (type === 'complaint') {
    return [
      { name: ' На кого жалоба', value: data.targetName || '-', inline: false },
      { name: ' Дата инцидента', value: data.incidentDate || '-', inline: false },
      { name: ' Описание', value: (data.description || '-').slice(0, 1024), inline: false },
      { name: ' Доказательства', value: (data.evidence || '-').slice(0, 1024), inline: false },
      { name: ' Заявитель', value: data.complainantName || '-', inline: false },
      { name: ' ID заявителя', value: userId, inline: false }
    ];
  }

  if (type === 'premium') {
    const lines = (data.participants || '').split('\n').filter(line => line.trim());
    const rows = lines.map(line => {
      const parts = line.split('|').map(part => part.trim());
      return { name: parts[0] || '-', rank: parts[1] || '-', static: parts[2] || '-', weeks: parts[3] || '-' };
    });

    const names = rows.map(r => r.name).join('\n');
    const ranks = rows.map(r => r.rank).join('\n');
    const statics = rows.map(r => r.static).join('\n');
    const weeks = rows.map(r => r.weeks).join('\n');

    const dept = getDepartment(data.department);

    return [
      { name: ' Отдел', value: dept ? `${dept.name}` : 'Не указан', inline: false },
      { name: ' Имена', value: `\`\`\`\n${names}\n\`\`\``, inline: true },
      { name: ' Ранги', value: `\`\`\`\n${ranks}\n\`\`\``, inline: true },
      { name: ' Static ID', value: `\`\`\`\n${statics}\n\`\`\``, inline: true },
      { name: ' Недели', value: `\`\`\`\n${weeks}\n\`\`\``, inline: true },
      { name: ' Заполнил', value: `<@${userId}>`, inline: false },
      ...base
    ];
  }

  if (type === 'leave') {
    const d = getDepartment(department);
    return [
      { name: ' Тип отпуска', value: leaveType === 'ooc' ? ' OOC' : ' IC', inline: false },
      { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
      { name: ' Отдел', value: d ? d.name : (department || 'Не указан'), inline: false },
      { name: ' Причина отпуска', value: data.reason || 'Не указано', inline: false },
      { name: ' Дата начала', value: data.startDate || 'Не указано', inline: true },
      { name: ' Дата окончания', value: data.endDate || 'Не указано', inline: true },
      ...base
    ];
  }

  if (type === 'report') {
    const d = getDepartment(department);
    return [
      { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
      { name: ' Отдел', value: d ? d.name : 'Не указан', inline: false },
      { name: ' Текущий ранг', value: data.currentRank || 'Не указан', inline: false },
      { name: ' Целевой ранг', value: data.targetRank || 'Не указан', inline: false },
      { name: ' Инструктор', value: data.isInstructor === 'yes' ? ' Да' : ' Нет', inline: false },
      { name: ' Ссылки на работу', value: data.workLinks || 'Не указаны', inline: false },
      ...base
    ];
  }

  if (type === 'promotion') return [
    { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
    { name: ' Диапазон рангов', value: data.rankRange || 'Не указано', inline: false },
    { name: ' Ссылка на отчет', value: data.reportLink || 'Не указано', inline: false },
    ...base
  ];

  if (type === 'highrank') return [
    { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
    { name: ' Диапазон рангов', value: data.rankRange || 'Не указано', inline: false },
    { name: ' Ссылка на работу', value: data.workLink || 'Не указано', inline: false },
    ...base
  ];

  if (type === 'resignation') return [
    { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
    { name: ' Ранг при увольнении', value: data.rankAtDismissal ? `${data.rankAtDismissal} ранг` : 'Не указан', inline: false },
    { name: ' Скриншот планшета', value: data.screenshot || 'Не указано', inline: false },
    ...base
  ];

  if (type === 'reinstatement') return [
    { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
    { name: ' Ранг на момент увольнения', value: data.rankAtDismissal || 'Не указан', inline: false },
    { name: ' Доказательство ранга', value: data.rankProof || 'Не указано', inline: false },
    { name: ' Уволен после Ban/Warn', value: data.wasWarned === 'yes' ? ' Да' : ' Нет', inline: false },
    ...(data.wasWarned === 'yes' ? [{ name: ' Скрин одобрения State Fractions', value: data.stateFractionsProof || 'Не указано', inline: false }] : []),
    ...base
  ];

  if (type === 'transfer-to-lspd') return [
    { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
    { name: ' Одобрение перевода от начальства', value: data.approvalProof || 'Не указано', inline: false },
    { name: ' Доказательство ранга', value: data.rankProof || 'Не указано', inline: false },
    ...base
  ];

  if (type === 'hiring') return [
    { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
    { name: ' Возраст (RP)', value: data.age || 'Не указан', inline: false },
    { name: ' Опыт работы в гос. структурах', value: data.experience || 'Не указан', inline: false },
    { name: ' Знание законов RP', value: (data.lawKnowledge||'?') + '/10', inline: false },
    { name: ' Скриншот паспорта', value: data.passport || 'Не указано', inline: false },
    { name: ' Скриншот военного билета', value: data.militaryId || 'Не указано', inline: false },
    { name: ' Скриншот мед. справок', value: data.medical || 'Не указано', inline: false },
    ...base
  ];

  if (type === 'weapon-request') {
    const d = getDepartment(data.department);
    const requestedWeapon = weaponOptions.find(item => item.value === data.weapon || item.label.trim() === String(data.weapon || '').trim());
    return [
      { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
      { name: ' Отдел', value: d ? d.name : (data.department || 'Не указан'), inline: false },
      { name: ' Ранг', value: data.rank || 'Не указан', inline: false },
      { name: ' Запрашиваемое оружие', value: requestedWeapon ? requestedWeapon.label.trim() : 'Не указано', inline: false },
      ...base
    ];
  }

  if (type === 'transfer') {
    const currentDept = getDepartment(data.currentDepartment);
    const targetDept = getDepartment(targetDepartment);
    const f = [
      { name: ' Имя Фамилия + Статик', value: data.fullName || 'Не указано', inline: false },
      { name: ' Ваш ранг', value: data.rank || 'Не указан', inline: false },
      { name: ' Текущий отдел', value: currentDept ? currentDept.name : (data.currentDepartment || 'Не указано'), inline: false },
      { name: ' Желаемый отдел', value: targetDept ? targetDept.name : (targetDepartment || 'Не указано'), inline: false },
      { name: ' Причина перевода', value: data.reason || 'Не указано', inline: false }
    ];

    // === DB ===
    if (targetDepartment === 'db') f.push(
      { name: ' Чем занимается DB?', value: data.dbWhatIs || 'Не указано', inline: false },
      { name: ' Опыт работы в DB?', value: data.dbExperience || 'Не указано', inline: false },
      { name: ' Примеры работ', value: data.dbExamples || 'Не указано', inline: false },
      { name: ' Серверы с DB', value: data.dbServers || 'Не указано', inline: false },
      { name: ' Знания по работе DB (1-10)', value: (data.dbKnowledge || '?') + '/10', inline: false },
      { name: ' Знания по законке (1-10)', value: (data.dbLawKnowledge || '?') + '/10', inline: false }
    );

    // === SWAT ===
    if (targetDepartment === 'swat') f.push(
      { name: ' Уровень тулева и знания механик игры (0/10)', value: (data.swatShooting || '?') + '/10', inline: false },
      { name: ' Откат с ГГ', value: data.swatRollback || 'Не указано', inline: false }
    );

    f.push(...base);
    return f;
  }

  return [...base, ...Object.entries(data).map(([k,v]) => ({ name: k, value: String(v) || 'Не указано', inline: false }))];
}

export function buildAutomaticPromotionPayload(promotion, applicantId) {
  return {
    username: 'Suspect Forms',
    content: `${PROMOTION_ROLE_MENTION} <@${applicantId}>`,
    embeds: [{
      title: ` Запрос на повышение №${promotion.number}`,
      color: 0x4CAF50,
      description: `[Открыть запрос для одобрения или отклонения](${(process.env.NEXT_PUBLIC_SITE_URL || 'https://suspect-famq.ru').replace(/\/$/, '')}/audit?id=${promotion.id})`,
      fields: [
        { name: 'Имя Фамилия + Статик', value: promotion.data.fullName.slice(0, 1024), inline: false },
        { name: ' Диапазон рангов', value: promotion.data.rankRange.slice(0, 1024), inline: false },
        { name: ' Отчёт-доказательство', value: `[Открыть исходный отчёт в Discord](${promotion.data.reportLink})`, inline: false },
        { name: 'Отправитель', value: `<@${applicantId}>`, inline: true },
        { name: 'Discord ID', value: applicantId, inline: true }
      ],
      footer: { text: 'Suspect Forms • Запрос на повышение' },
      timestamp: promotion.submittedAt
    }],
  };
}

export function buildPersonnelAuditPayload(item, reviewer, sourceMessageUrl, sourceMessage) {
  const applicantId = String(item.submitter?.id || '');
  const reviewerId = String(reviewer?.id || '');
  const data = item.data || {};
  const textValue = (value, fallback = 'Не указано') => {
    const valueText = typeof value === 'string' ? value.trim() : String(value ?? '').trim();
    return (valueText || fallback).slice(0, 1024);
  };
  const employeeName = textValue(data.fullName || item.submitter?.username || applicantId);
  const reviewerName = textValue(reviewer?.username || reviewerId);
  const employeeMention = DISCORD_ID_PATTERN.test(applicantId) ? `<@${applicantId}>` : employeeName;
  const reviewerMention = DISCORD_ID_PATTERN.test(reviewerId) ? `<@${reviewerId}>` : reviewerName;
  const action = {
    resignation: { verb: 'увольняет', title: 'Отчет об увольнении сотрудника', employeeLabel: 'Уволен' },
    report: { verb: 'повышает', title: 'Отчет о повышении сотрудника', employeeLabel: 'Повышен' },
    highrank: { verb: 'повышает', title: 'Отчет о повышении сотрудника (HIGH-RANK)', employeeLabel: 'Повышен' },
    transfer: { verb: 'переводит', title: 'Отчет о переводе сотрудника', employeeLabel: 'Переведен' },
    'transfer-to-lspd': { verb: 'переводит в LSPD', title: 'Отчет о переводе сотрудника в LSPD', employeeLabel: 'Переведен' },
    hiring: { verb: 'принимает на службу', title: 'Отчет о трудоустройстве сотрудника', employeeLabel: 'Принят' },
    reinstatement: { verb: 'восстанавливает', title: 'Отчет о восстановлении сотрудника', employeeLabel: 'Восстановлен' }
  }[item.type] || { verb: 'оформляет действие', title: item.title || 'Отчет о кадровом действии', employeeLabel: 'Сотрудник' };
  const sourceEmbed = Array.isArray(sourceMessage?.embeds) ? sourceMessage.embeds[0] || {} : {};
  const sourceDescription = String(sourceEmbed.description || '').trim();
  const sourceFields = Array.isArray(sourceEmbed.fields) ? sourceEmbed.fields : [];
  const sourceField = (...names) => {
    const field = sourceFields.find(entry => names.some(name => String(entry.name || '').toLowerCase().includes(name.toLowerCase())));
    return field?.value || '';
  };
  const evidenceLink = sourceMessageUrl ? `[Открыть исходную заявку](${sourceMessageUrl})` : '';
  const rankValue = textValue(data.rankAtDismissal || data.rank || sourceField('ранг'));
  const fields = [];
  const add = (name, value, inline = true) => fields.push({ name, value: textValue(value), inline });
  if (item.type === 'resignation') {
    add('Причина увольнения', evidenceLink || data.screenshot || data.reason, false);
    add('Уволен с', `${rankValue} ранга`, false);
  } else if (item.type === 'report' || item.type === 'highrank') {
    add('Причина повышения', evidenceLink || data.workLinks || data.workLink, false);
    add('Повышен с ранга', item.type === 'report' ? data.currentRank : String(data.rankRange || '').split(/[→-]/)[0]?.trim(), true);
    add('Повышен до ранга', item.type === 'report' ? data.targetRank : String(data.rankRange || '').split(/[→-]/)[1]?.trim(), true);
  } else if (item.type === 'transfer' || item.type === 'transfer-to-lspd') {
    add('Причина перевода', evidenceLink || data.reason || data.approvalProof, false);
    if (data.rank) add('Переведен с', `${data.rank} ранга`, true);
    add('Переведен из отдела', getDepartment(data.currentDepartment)?.name || data.currentDepartment, true);
    add('Переведен в отдел', getDepartment(data.targetDepartment || 'fib')?.name || data.targetDepartment || 'LSPD', true);
  } else if (item.type === 'hiring') {
    add('Основание трудоустройства', evidenceLink || data.passport, false);
    add('Возраст', data.age, true);
    add('Опыт', data.experience, false);
    add('Знание законов', data.lawKnowledge, true);
  } else if (item.type === 'reinstatement') {
    add('Причина восстановления', evidenceLink || data.rankProof, false);
    add('Восстановлен на', `${rankValue} ранг`, true);
    add('Взыскание', data.wasWarned === 'yes' ? 'Да' : data.wasWarned === 'no' ? 'Нет' : data.wasWarned, true);
  }
  fields.push(
    { name: action.employeeLabel + ':', value: employeeMention, inline: true },
    { name: 'Имя Фамилия:', value: employeeName, inline: true },
    { name: 'Discord ID:', value: textValue(applicantId), inline: true },
    { name: action.verb === 'увольняет' ? 'Уволил:' : action.verb === 'повышает' ? 'Повышает:' : 'Оформил:', value: reviewerMention, inline: true },
    { name: 'Имя Фамилия:', value: reviewerName, inline: true },
    { name: 'Discord ID:', value: textValue(reviewerId), inline: true }
  );
  return {
    username: 'Suspect Forms',
    content: `${reviewerMention} ${action.verb} ${employeeMention}`,
    embeds: [{
      title: action.title,
      color: 0x292a2f,
      description: [
        item.type === 'resignation' ? '' :
        item.type === 'transfer' || item.type === 'transfer-to-lspd' || item.type === 'hiring' || item.type === 'reinstatement' ? '' : sourceDescription.slice(0, 500),
        item.type === 'resignation' ? `Уволен с ${rankValue} ранга` :
        item.type === 'report' ? `Повышен с ${textValue(data.currentRank)} ранга на ${textValue(data.targetRank)} ранг` :
        item.type === 'highrank' ? `Повышение: ${textValue(data.rankRange)}` : ''
      ].filter(Boolean).join('\n'),
      fields: fields.slice(0, 25),
      timestamp: item.resolvedAt || new Date().toISOString(),
      footer: { text: `Suspect Forms • HR Audit • Заявка №${item.number}` }
    }]
  };
}

export function buildPromotionDecisionEmbed({ item, original, accepted, applicantId, reviewerId, reason }) {
  const data = item.data || {};
  const fieldValue = value => (typeof value === 'string' ? value.trim() : '').slice(0, 1024) || 'Не указано';
  const fields = [
    { name: 'Имя Фамилия + Статик', value: fieldValue(data.fullName), inline: false },
    { name: ' Диапазон рангов', value: fieldValue(data.rankRange), inline: false },
    { name: ' Отчёт-доказательство', value: data.reportLink && /^https?:\/\//i.test(data.reportLink) ? `[Открыть исходный отчёт в Discord](${data.reportLink})` : fieldValue(data.reportLink), inline: false },
    { name: 'Отправитель', value: DISCORD_ID_PATTERN.test(applicantId) ? `<@${applicantId}>` : 'Discord ID не указан', inline: true },
    { name: 'Discord ID', value: fieldValue(applicantId), inline: true },
    { name: 'Решение', value: accepted ? 'Одобрено' : 'Отклонено', inline: true },
    { name: accepted ? 'Одобрил' : 'Отклонил', value: `<@${reviewerId}>`, inline: true },
    { name: 'Discord ID проверяющего', value: reviewerId, inline: true },
    ...(!accepted && reason ? [{ name: 'Причина отказа', value: fieldValue(reason), inline: false }] : [])
  ];
  const previousEmbed = Array.isArray(original.embeds) ? original.embeds[0] || {} : {};
  return {
    ...(previousEmbed.author ? { author: previousEmbed.author } : {}),
    title: `Запрос на повышение №${item.number} — ${accepted ? 'ОДОБРЕНО' : 'ОТКЛОНЕНО'}`,
    color: accepted ? 0x4CAF50 : 0xDC3545,
    description: `[Открыть запрос в кадровом реестре](${(process.env.NEXT_PUBLIC_SITE_URL || 'https://suspect-famq.ru').replace(/\/$/, '')}/audit?id=${item.id})`,
    fields,
    footer: { text: 'Suspect Forms • Запрос на повышение' },
    timestamp: item.resolvedAt || new Date().toISOString()
  };
}

export function buildApprovedReportEmbed({ item, sourceMessage, applicantId, reviewerId }) {
  const reportData = item.data && typeof item.data === 'object' ? item.data : {};
  const fieldValue = (value, fallback = 'Не указано') => {
    const text = typeof value === 'string' ? value.trim() : '';
    return (text || fallback).slice(0, 1024);
  };
  const applicantName = fieldValue(reportData.fullName);
  const rankRange = item.type === 'report' ? fieldValue(reportData.currentRank) + ' → ' + fieldValue(reportData.targetRank) : fieldValue(reportData.rankRange);
  const originalEmbed = Array.isArray(sourceMessage.embeds) ? sourceMessage.embeds[0] || {} : {};
  const profileReportUrl = item.type === 'highrank'
    ? `[Открыть отчёт в личном кабинете](${(process.env.NEXT_PUBLIC_SITE_URL || 'https://suspect-famq.ru').replace(/\/$/, '')}/profile?audit=${encodeURIComponent(item.id)})`
    : `[Открыть заявку в кадровом аудите №${item.number}](${(process.env.NEXT_PUBLIC_SITE_URL || 'https://suspect-famq.ru').replace(/\/$/, '')}/audit?id=${encodeURIComponent(item.id)})`;
  return {
    ...(originalEmbed.url ? { url: originalEmbed.url } : {}),
    ...(originalEmbed.author?.name ? { author: { name: originalEmbed.author.name, ...(originalEmbed.author.url ? { url: originalEmbed.author.url } : {}), ...(originalEmbed.author.icon_url ? { icon_url: originalEmbed.author.icon_url } : {}) } } : {}),
    ...(originalEmbed.image?.url ? { image: { url: originalEmbed.image.url } } : {}),
    ...(originalEmbed.thumbnail?.url ? { thumbnail: { url: originalEmbed.thumbnail.url } } : {}),
    title: `${item.type === 'highrank' ? 'Отчёт на повышение хай-состава' : 'Отчёт о повышении'} №${item.number} — ОДОБРЕНО`,
    color: 0x4CAF50,
    description: profileReportUrl,
    fields: [
      { name: ' Имя Фамилия + Статик', value: applicantName, inline: false },
      ...(item.type === 'highrank' ? [
        { name: ' Диапазон повышения', value: rankRange, inline: true },
        { name: ' Ссылка на проделанную работу', value: fieldValue(reportData.workLink), inline: false }
      ] : [
        { name: ' Отдел', value: fieldValue(getDepartment(reportData.department)?.name || reportData.department), inline: true },
        { name: ' Текущий ранг', value: fieldValue(reportData.currentRank), inline: true },
        { name: ' Новый ранг', value: fieldValue(reportData.targetRank), inline: true },
        { name: ' Ссылки на проделанную работу', value: fieldValue(reportData.workLinks), inline: false },
        { name: ' Инструктор', value: reportData.isInstructor === 'yes' ? 'Да' : 'Нет', inline: true }
      ]),
      { name: ' Отправитель', value: DISCORD_ID_PATTERN.test(applicantId) ? `<@${applicantId}>` : 'Discord ID не указан', inline: true },
      { name: ' Discord ID', value: fieldValue(applicantId, 'Не указан'), inline: true },
      { name: ' Решение', value: 'Одобрено', inline: true },
      { name: ' Проверил', value: `<@${reviewerId}>`, inline: true }
    ],
    footer: { text: 'Suspect Forms • HR Audit', ...(originalEmbed.footer?.icon_url ? { icon_url: originalEmbed.footer.icon_url } : {}) },
    timestamp: item.resolvedAt || new Date().toISOString()
  };
}

export function buildAuditDecisionEmbed({ item, originalEmbed, accepted, applicantId, reviewerId, reason }) {
  const profileReportUrl = `[Открыть заявку в кадровом аудите №${item.number}](${(process.env.NEXT_PUBLIC_SITE_URL || 'https://suspect-famq.ru').replace(/\/$/, '')}/audit?id=${encodeURIComponent(item.id)})`;
  const reportData = item.data && typeof item.data === 'object' ? item.data : {};
  const fieldValue = (value, fallback = 'Не указано') => {
    const text = typeof value === 'string' ? value.trim() : '';
    return (text || fallback).slice(0, 1024);
  };
  const fieldLabels = {
    fullName: 'Имя и статик', department: 'Отдел', currentRank: 'Текущий ранг', targetRank: 'Запрашиваемый ранг',
    isInstructor: 'Назначение инструктором', workLinks: 'Ссылки на проделанную работу', rankRange: 'Диапазон рангов',
    workLink: 'Ссылка на проделанную работу', reportLink: 'Ссылка на отчёт', rank: 'Текущий ранг',
    currentDepartment: 'Текущий отдел', targetDepartment: 'Новый отдел', reason: 'Причина',
    approvalProof: 'Подтверждение одобрения', rankProof: 'Подтверждение ранга', age: 'Возраст', experience: 'Опыт',
    lawKnowledge: 'Знание законов', passport: 'Паспорт', militaryId: 'Военный билет', medical: 'Медицинская карта',
    screenshot: 'Скриншот', rankAtDismissal: 'Ранг на момент увольнения', wasWarned: 'Было ли взыскание',
    stateFractionsProof: 'Одобрение State Fractions', dbWhatIs: 'Вопросы DB', dbExperience: 'Опыт DB',
    dbExamples: 'Примеры DB', dbServers: 'Серверы DB', dbKnowledge: 'Знания DB', dbLawKnowledge: 'Знание законов DB',
    swatShooting: 'Стрельба SWAT', swatRollback: 'Откат SWAT'
  };
  // Показываем только поля, которые реально задействованы в заявке этого типа
  // (схемы форм — единый источник правды вместе с сайтом), плюс условные панели DB/SWAT.
  const schema = AUDIT_FORM_SCHEMAS[item.type];
  const submittedEntries = schema
    ? [...schema.fields, ...Object.keys(schema.conditional || {})]
        .filter(key => {
          const value = reportData[key];
          if (value === null || value === undefined || String(value).trim() === '') return false;
          const condition = schema.conditional?.[key];
          if (condition && !condition(reportData)) return false;
          return true;
        })
        .map(key => [key, reportData[key]])
    : Object.entries(reportData).filter(([key, rawValue]) => key !== 'fullName' && rawValue !== null && rawValue !== undefined && String(rawValue).trim() !== '');
  const submittedFields = submittedEntries.map(([key, rawValue]) => {
    let value = rawValue;
    if (['department', 'currentDepartment', 'targetDepartment'].includes(key)) value = getDepartment(rawValue)?.name || rawValue;
    if (['isInstructor', 'wasWarned'].includes(key)) value = rawValue === 'yes' ? 'Да' : rawValue === 'no' ? 'Нет' : rawValue;
    if (value && typeof value === 'object') value = JSON.stringify(value);
    return { name: fieldLabels[key] || key, value: fieldValue(String(value ?? '')), inline: false };
  });
  const decisionFields = [
    ...submittedFields,
    { name: 'Отправитель', value: DISCORD_ID_PATTERN.test(applicantId) ? '<@' + applicantId + '>' : 'Discord ID не указан', inline: true },
    { name: 'Discord ID', value: fieldValue(applicantId, 'Не указан'), inline: true },
    { name: 'Решение', value: accepted ? 'Одобрено' : 'Отклонено', inline: true },
    { name: 'Проверил', value: '<@' + reviewerId + '>', inline: true },
    ...(!accepted && reason ? [{ name: 'Причина отказа', value: fieldValue(reason), inline: false }] : [])
  ].slice(0, 25);
  return {
    ...(originalEmbed.url ? { url: originalEmbed.url } : {}),
    ...(originalEmbed.author?.name ? {
      author: {
        name: originalEmbed.author.name,
        ...(originalEmbed.author.url ? { url: originalEmbed.author.url } : {}),
        ...(originalEmbed.author.icon_url ? { icon_url: originalEmbed.author.icon_url } : {})
      }
    } : {}),
    ...(originalEmbed.image?.url ? { image: { url: originalEmbed.image.url } } : {}),
    ...(originalEmbed.thumbnail?.url ? { thumbnail: { url: originalEmbed.thumbnail.url } } : {}),
    title: `${item.title || 'Заявка'} №${item.number}`,
    color: accepted ? 0x4CAF50 : 0xDC3545,
    description: profileReportUrl,
    fields: decisionFields,
    footer: {
      text: 'Suspect Forms • HR Audit',
      ...(originalEmbed.footer?.icon_url ? { icon_url: originalEmbed.footer.icon_url } : {})
    },
    timestamp: new Date().toISOString()
  };
}
