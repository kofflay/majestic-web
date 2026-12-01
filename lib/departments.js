// ============================================
// ЕДИНЫЙ КОНФИГ ВСЕХ ОТДЕЛОВ LSPD
// ============================================
// 
// Здесь хранятся все данные об отделах:
// - id (используется в коде)
// - name (полное название)
// - roleId / roleId2 (роли для пинга в Discord)
//
// При добавлении нового отдела — добавь строку сюда,
// и он автоматически появится во ВСЕХ формах.
// ============================================

export const DEPARTMENTS = [
  { id: 'swat', name: 'Special Weapons And Tactics', roleId: '1577449847974531183', roleId2: '1566839900618236124' },
  { id: 'pai', name: 'Police Academy Instructors', roleId: '1577449792165126298', roleId2: '1562471963413446731' },
  { id: 'cpd', name: 'Central Patrol Division', roleId: '1577449815325937684', roleId2: '1566840624228081714' },
  { id: 'iad', name: 'Internal Affairs Division', roleId: '1566855295429386310', roleId2: '1577449724162744432' },
  { id: 'db', name: 'Detective Bureau', roleId: '1577449756165148702', roleId2: '1566840573543972935' },
  { id: 'pa', name: 'Police Academy', roleId: '1577449792165126298', roleId2: '1562471963413446731' }
];

// Отделы, куда НЕЛЬЗЯ переводиться (академия, стажёры и т.п.)
export const DEPARTMENTS_WITHOUT_TRANSFER = ['pa'];

// Отделы, доступные для перевода
export const TRANSFER_DEPARTMENTS = DEPARTMENTS.filter(
  d => !DEPARTMENTS_WITHOUT_TRANSFER.includes(d.id)
);

// Получить отдел по ID
export function getDepartment(id) {
  return DEPARTMENTS.find(d => d.id === id);
}

// Получить вебхук для отчётов отдела (только на сервере)
export function getReportWebhook(id) {
  if (!id) return null;
  return process.env['WEBHOOK_REPORT_' + id.toUpperCase()];
}

// Получить вебхук для переводов в отдел (только на сервере)
export function getTransferWebhook(id) {
  if (!id) return null;
  return process.env['WEBHOOK_TRANSFER_' + id.toUpperCase()];
}

// Получить массив упоминаний ролей для пинга
export function getRoleMentions(id) {
  const dept = getDepartment(id);
  if (!dept) return '';
  let mentions = '';
  if (dept.roleId) mentions += `<@&${dept.roleId}> `;
  if (dept.roleId2) mentions += `<@&${dept.roleId2}> `;
  return mentions.trim();
}
