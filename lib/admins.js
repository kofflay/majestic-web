import { kv } from './redis.js';

import { SUPER_ADMIN_ID } from './privileged-users';

export { SUPER_ADMIN_ID };

export const ADMINS = [
  '200102286473691139',
];

// Discord-роли, дающие доступ к админке.
export const ADMIN_ROLE_IDS = ['1562471930592890921'];

export const SUPER_ADMIN_ID = '200102286473691139';
const DENIED_ADMINS_KEY = 'lspd:admin_denied_ids';

export function isAdmin(userId) {
  return ADMINS.includes(String(userId || ''));
}

export function isSuperAdmin(userOrId) {
  const userId = typeof userOrId === 'string' ? userOrId : userOrId?.id;
  return String(userId || '') === SUPER_ADMIN_ID;
}

export async function hasAdminAccess(user) {
  const userId = String(user?.id || '');
  if (!userId) return false;

  // Явный запрет супер-администратора всегда важнее ролей и любых списков.
  try {
    const denied = await kv.sismember(DENIED_ADMINS_KEY, userId);
    if (denied) return false;
  } catch (error) {
    console.error('Admin deny-list lookup failed:', error);
    return false;
  }

  if (isSuperAdmin(userId) || isAdmin(userId)) return true;

  const roles = Array.isArray(user.roles) ? user.roles : [];
  if (roles.some(roleId => ADMIN_ROLE_IDS.includes(String(roleId)))) return true;

  try {
    const manualAdmins = await kv.get('lspd:manual_admins');
    return Array.isArray(manualAdmins) && manualAdmins.includes(userId);
  } catch (error) {
    console.error('Admin access lookup failed:', error);
    return false;
  }
}
