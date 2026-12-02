// lib/hr-audit-shared.js
import { DEPARTMENTS } from './departments';
// Общие константы, подписи и вспомогательные функции для кадрового аудита LSPD.
// Вынесено из pages/audit.js, чтобы реестр (/audit) и страница заявки (/audit/[id])
// использовали один и тот же словарь подписей и форматирование.

export const AUDIT_ITEM_ID_PATTERN = /^[1-9]\d{0,11}$/;

export const STATUS_LABELS = {
  all: 'Все заявки',
  pending: 'Ожидают',
  accepted: 'Одобрены',
  rejected: 'Отклонены'
};

export const TYPE_LABELS = {
  report: 'Отчёт о повышении',
  highrank: 'Отчёт High-Rank',
  promotion: 'Запрос на повышение',
  transfer: 'Перевод между отделами',
  'transfer-to-lspd': 'Перевод в LSPD',
  hiring: 'Трудоустройство в LSPD',
  resignation: 'Увольнение',
  reinstatement: 'Восстановление в LSPD'
};

export const CONNECTED_CATEGORIES = [
  'report', 'highrank', 'promotion', 'transfer',
  'transfer-to-lspd', 'hiring', 'resignation', 'reinstatement'
];

export const FIELD_LABELS = {
  fullName: 'Имя и статик',
  department: 'Отдел',
  currentRank: 'Текущий ранг',
  targetRank: 'Запрашиваемый ранг',
  isInstructor: 'Назначение инструктором',
  workLinks: 'Ссылки на проделанную работу',
  rankRange: 'Диапазон рангов',
  workLink: 'Ссылка на проделанную работу',
  reportLink: 'Ссылка на кадровый аудит',
  rank: 'Текущий ранг',
  currentDepartment: 'Текущий отдел',
  targetDepartment: 'Новый отдел',
  reason: 'Причина',
  approvalProof: 'Подтверждение одобрения',
  rankProof: 'Подтверждение ранга',
  age: 'Возраст',
  experience: 'Опыт',
  lawKnowledge: 'Знание законов',
  passport: 'Паспорт',
  militaryId: 'Военный билет',
  medical: 'Медицинская карта',
  screenshot: 'Скриншот',
  rankAtDismissal: 'Ранг на момент увольнения',
  wasWarned: 'Было ли взыскание',
  stateFractionsProof: 'Одобрение State Fractions',
  dbWhatIs: 'Вопросы DB',
  dbExperience: 'Опыт DB',
  dbExamples: 'Примеры DB',
  dbServers: 'Серверы DB',
  dbKnowledge: 'Знания DB',
  dbLawKnowledge: 'Знание законов DB',
  swatShooting: 'Стрельба SWAT',
  swatRollback: 'Откат SWAT'
};

export const HISTORY_LABELS = {
  submitted: 'Заявка создана',
  accepted: 'Заявка одобрена',
  rejected: 'Заявка отклонена',
  delivered: 'Доставлено в Discord',
  delivery_attempted: 'Начата доставка в Discord',
  delivery_retry_attempted: 'Повтор доставки начат',
  delivery_retry_unconfirmed: 'Ответ Discord не подтверждён',
  delivery_pending: 'Ожидает подтверждения доставки',
  delivery_unconfirmed: 'Доставка не подтверждена; повтор заблокирован',
  notification_attempted: 'Начата отправка уведомления',
  notification_retry_attempted: 'Повтор уведомления начат',
  notification_sent: 'Уведомление отправлено',
  notification_pending: 'Уведомление ожидает отправки',
  notification_retry_failed: 'Повтор уведомления не удался',
  personnel_audit_delivery_attempted: 'Начата публикация в кадровый аудит',
  personnel_audit_sent: 'Карточка кадрового действия опубликована',
  personnel_audit_delivery_failed: 'Discord отклонил карточку кадрового действия',
  personnel_audit_delivery_unconfirmed: 'Доставка карточки кадрового действия не подтверждена',
  delivery_retry_failed: 'Повтор доставки не удался'
};

// Холодная палитра LSPD: янтарный — ожидание, зелёный — одобрено, приглушённый красный — отказ.
export function auditStatusMeta(item) {
  if (item?.status === 'accepted') return { text: 'ОДОБРЕНО', label: 'Одобрено', color: '#7fd6a8' };
  if (item?.status === 'rejected') return { text: 'ОТКЛОНЕНО', label: 'Отклонено', color: '#e08a8a' };
  return { text: 'В ОБРАБОТКЕ', label: 'В обработке', color: '#e8b45f' };
}

export function isValidAuditItemId(id) {
  return AUDIT_ITEM_ID_PATTERN.test(String(id ?? ''));
}

function lookupDepartment(value, getDepartment) {
  if (getDepartment) {
    const found = getDepartment(value);
    if (found?.name) return found.name;
  }
  const fallback = DEPARTMENTS.find(d => d.id === String(value).trim());
  return fallback?.name || null;
}

export function displayFieldValue(key, value, getDepartment) {
  if (value === null || value === undefined || value === '') return '—';
  if (['isInstructor', 'wasWarned'].includes(key)) {
    return value === 'yes' ? 'Да' : value === 'no' ? 'Нет' : String(value);
  }
  if (['department', 'currentDepartment', 'targetDepartment'].includes(key)) {
    return lookupDepartment(value, getDepartment) || String(value);
  }
  return String(value);
}

// Схемы форм кадровых заявок: реально используемые поля каждого типа.
// Панели «Поля формы» показывают только те поля, которые форма реально задействует,
// и только если сотрудник их заполнил.
export const AUDIT_FORM_SCHEMAS = {
  report: {
    fields: ['department', 'currentRank', 'targetRank', 'isInstructor', 'workLinks'],
    conditional: {
      isInstructor: data => parseInt(data.targetRank, 10) === 10
    }
  },
  highrank: {
    fields: ['rankRange', 'workLink'],
    conditional: {}
  },
  promotion: {
    fields: ['rankRange', 'reportLink'],
    conditional: {}
  },
  transfer: {
    fields: ['rank', 'currentDepartment', 'targetDepartment', 'reason'],
    conditional: {
      dbWhatIs: data => data.targetDepartment === 'db',
      dbExperience: data => data.targetDepartment === 'db',
      dbExamples: data => data.targetDepartment === 'db',
      dbServers: data => data.targetDepartment === 'db',
      dbKnowledge: data => data.targetDepartment === 'db',
      dbLawKnowledge: data => data.targetDepartment === 'db',
      swatShooting: data => data.targetDepartment === 'swat',
      swatRollback: data => data.targetDepartment === 'swat'
    }
  },
  'transfer-to-lspd': {
    fields: ['approvalProof', 'rankProof'],
    conditional: {}
  },
  hiring: {
    fields: ['age', 'experience', 'lawKnowledge', 'passport', 'militaryId', 'medical'],
    conditional: {}
  },
  resignation: {
    fields: ['rankAtDismissal', 'screenshot'],
    conditional: {}
  },
  reinstatement: {
    fields: ['rankAtDismissal', 'rankProof', 'wasWarned', 'stateFractionsProof'],
    conditional: {}
  }
};

// Возвращает только реально задействованные и заполненные поля заявки.
export function getVisibleAuditFields(item) {
  const schema = AUDIT_FORM_SCHEMAS[item?.type];
  if (!schema) {
    return Object.entries(item?.data || {})
      .filter(([key, value]) => key !== 'fullName' && value !== null && value !== undefined && String(value).trim() !== '')
      .map(([key, value]) => ({ key, value }));
  }
  const data = item?.data || {};
  // Базовые поля формы + условные (появляются только при выборе соответствующего отдела,
  // например вопросы DB/SWAT в заявке на перевод) и при условии, что они заполнены.
  const keys = [...schema.fields, ...Object.keys(schema.conditional || {})];
  const result = [];
  for (const key of keys) {
    const value = data[key];
    if (value === null || value === undefined || String(value).trim() === '') continue;
    const condition = schema.conditional?.[key];
    if (condition && !condition(data)) continue;
    result.push({ key, value });
  }
  return result;
}

export function getActionSummary(item, getDepartment) {
  const data = item.data || {};
  const departmentName = value => lookupDepartment(value, getDepartment) || value || 'не указан';
  const summaries = {
    report: {
      title: 'Отчёт о повышении',
      text: 'Проверяется выполненная работа и соответствие перехода на следующий ранг. При одобрении автоматически создаётся отдельный запрос на повышение.'
    },
    highrank: {
      title: 'Отчёт High-Rank',
      text: 'Проверяется отчёт руководящего состава. При одобрении автоматически создаётся отдельный запрос на повышение.'
    },
    promotion: {
      title: 'Запрос на повышение',
      text: 'Проверяется запрос на повышение. Одобрение фиксируется в кадровом аудите; новый запрос автоматически не создаётся.'
    },
    transfer: {
      title: 'Перевод между отделами',
      text: 'Проверяется перевод сотрудника из текущего отдела в выбранный. Одобрение фиксирует решение кадрового аудита и не создаёт запрос на повышение.'
    },
    'transfer-to-lspd': {
      title: 'Перевод в LSPD',
      text: 'Проверяются подтверждение одобрения перевода и доказательство текущего ранга. Одобрение фиксирует кадровое решение без создания запроса на повышение.'
    },
    hiring: {
      title: 'Трудоустройство в LSPD',
      text: 'Проверяются анкетные данные, опыт, знание законов и приложенные документы. Одобрение фиксирует решение о трудоустройстве.'
    },
    resignation: {
      title: 'Увольнение',
      text: 'Проверяется заявление сотрудника и приложенный скриншот планшета. Одобрение фиксирует решение об увольнении.'
    },
    reinstatement: {
      title: 'Восстановление в LSPD',
      text: 'Проверяются ранг на момент увольнения, подтверждение ранга и сведения о взысканиях. Одобрение фиксирует решение о восстановлении.'
    }
  };
  const summary = summaries[item.type] || {
    title: item.title || 'Кадровая заявка',
    text: 'Проверьте данные и подтверждения, затем зафиксируйте решение кадрового аудита.'
  };
  let details = '';
  if (item.type === 'transfer') {
    details = `Перевод: ${departmentName(data.currentDepartment)} → ${departmentName(data.targetDepartment)}`;
  } else if (item.type === 'report') {
    details = `Отдел: ${departmentName(data.department)} · Ранг: ${data.currentRank || '—'} → ${data.targetRank || '—'}`;
  } else if (item.type === 'reinstatement') {
    details = `Ранг на момент увольнения: ${data.rankAtDismissal || '—'} · Взыскание: ${data.wasWarned === 'yes' ? 'Да' : data.wasWarned === 'no' ? 'Нет' : 'Не указано'}`;
  } else if (item.type === 'highrank') {
    details = `Диапазон повышения: ${data.rankRange || '—'}`;
  }
  return { ...summary, details };
}

export function formatAuditDate(value, withTime = true) {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return withTime
    ? parsed.toLocaleString('ru-RU')
    : parsed.toLocaleDateString('ru-RU');
}

export function getSubmittedDate(item) {
  if (!item?.submittedAt) return null;
  const parsed = new Date(item.submittedAt);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getAuditItemTitle(item) {
  return TYPE_LABELS[item?.type] || item?.title || 'Кадровая заявка';
}
