import { SUPER_ADMIN_ID } from './privileged-users';

export const HR_AUDIT_ROLE_IDS = ['1562471950117240832', '1562471965850083448', '1562471956169629857'];

// Роли отделов, дающие доступ к закрытым заявлениям своего отдела (report, transfer).
// Обе роли отдела (roleId и roleId2) считаются "ролью отдела".
const DEPARTMENT_ROLE_IDS = {
  swat: ['1577449847974531183', '1566839900618236124'],
  pai: ['1577449792165126298', '1562471963413446731'],
  cpd: ['1577449815325937684', '1566840624228081714'],
  iad: ['1566855295429386310', '1577449724162744432'],
  db: ['1577449756165148702', '1566840573543972935'],
  // Академию (pa) курируют инструкторы PAI — те же роли + отдельная роль 1562471956169629857.
  pa: ['1577449792165126298', '1562471963413446731', '1562471956169629857']
};

export function getUserDepartmentRoles(user) {
  const roles = Array.isArray(user?.roles) ? user.roles.map(String) : [];
  const departments = [];
  for (const [departmentId, roleIds] of Object.entries(DEPARTMENT_ROLE_IDS)) {
    if (roleIds.some(roleId => roles.includes(roleId))) departments.push(departmentId);
  }
  return departments;
}

export function hasHrAuditAccess(user) {
  if (!user?.id) return false;
  if (String(user.id) === SUPER_ADMIN_ID) return true;
  const roles = Array.isArray(user.roles) ? user.roles.map(String) : [];
  return HR_AUDIT_ROLE_IDS.some(roleId => roles.includes(roleId));
}

// Заявки этих типов видит только уполномоченный проверяющий с ролью соответствующего отдела.
// Остальные типы — базовый доступ аудита.
const RESTRICTED_TYPES = ['report', 'transfer', 'highrank'];

// Роли, дающие доступ к отчётам High-Rank (хай-повышения).
const HIGH_RANK_AUDIT_ROLE_IDS = ['1562471929774874644', '1562471930592890921', '1577407855617773658'];

export function getAuditItemDepartment(item) {
  const data = item?.data || {};
  if (item?.type === 'report') return String(data.department || '');
  if (item?.type === 'transfer') return String(data.targetDepartment || '');
  return null;
}

// true — заявку можно показать пользователю. Базовый доступ без dept-роли
// не видит закрытые заявки отделов; держатель роли отдела видит "свои".
export function hasHighRankAuditAccess(user) {
  if (!user?.id) return false;
  const roles = Array.isArray(user.roles) ? user.roles.map(String) : [];
  return HIGH_RANK_AUDIT_ROLE_IDS.some(roleId => roles.includes(roleId));
}

export function canViewAuditItem(user, item) {
  if (!item || !hasHrAuditAccess(user)) return false;
  if (item.type === 'highrank') return hasHighRankAuditAccess(user);
  const department = getAuditItemDepartment(item);
  if (!RESTRICTED_TYPES.includes(item.type) || !department) return true;
  return getUserDepartmentRoles(user).includes(department);
}

export function filterAuditItemsForUser(user, items) {
  return (Array.isArray(items) ? items : []).filter(item => canViewAuditItem(user, item));
}
