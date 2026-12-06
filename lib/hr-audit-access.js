import { SUPER_ADMIN_ID } from './privileged-users';

export const HR_AUDIT_ROLE_IDS = ['1562471950117240832'];

export function hasHrAuditAccess(user) {
  if (!user?.id) return false;
  if (String(user.id) === SUPER_ADMIN_ID) return true;
  const roles = Array.isArray(user.roles) ? user.roles.map(String) : [];
  return HR_AUDIT_ROLE_IDS.some(roleId => roles.includes(roleId));
}
