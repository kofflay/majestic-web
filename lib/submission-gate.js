import { kv } from './redis.js';

export const SUBMISSION_GATE_KEY = 'lspd:submissions:enabled';
export const SUBMISSION_GATE_EXEMPT_ID = '200102286473691139';

export const SUBMISSION_TYPES = {
  report: 'Отчёт о повышении',
  transfer: 'Перевод в отдел',
  highrank: 'Отчёт на повышение (старший состав)',
  resignation: 'Заявление на увольнение',
  reinstatement: 'Восстановление',
  'transfer-to-lspd': 'Перевод в FIB',
  hiring: 'Трудоустройство',
  'weapon-request': 'Запрос специального снаряжения',
  premium: 'Запрос премии',
  complaint: 'Жалоба на сотрудника',
  leave: 'Заявление на отпуск',
  promotion: 'Запрос на повышение',
  recovery: 'Отработка взыскания',
  appeal: 'Обжалование наказания',
};

export const submissionTypeKey = type => `lspd:submissions:type:${type}:enabled`;

function isEnabledSetting(value) {
  // Missing settings preserve legacy behavior: enabled.
  return value === null || value === true || value === 'true';
}

export async function getSubmissionGate() {
  const [globalStored, ...typeSettings] = await Promise.all([
    kv.get(SUBMISSION_GATE_KEY),
    ...Object.keys(SUBMISSION_TYPES).map(type => kv.get(submissionTypeKey(type))),
  ]);

  const forms = {};
  Object.keys(SUBMISSION_TYPES).forEach((type, index) => {
    forms[type] = isEnabledSetting(typeSettings[index]);
  });

  return {
    enabled: isEnabledSetting(globalStored),
    forms,
  };
}

export async function canSubmitDuringGate(userId, type) {
  if (String(userId || '') === SUBMISSION_GATE_EXEMPT_ID) return true;

  const globalStored = await kv.get(SUBMISSION_GATE_KEY);
  if (!isEnabledSetting(globalStored)) return false;

  if (type && Object.prototype.hasOwnProperty.call(SUBMISSION_TYPES, type)) {
    const typeStored = await kv.get(submissionTypeKey(type));
    if (!isEnabledSetting(typeStored)) return false;
  }

  return true;
}
