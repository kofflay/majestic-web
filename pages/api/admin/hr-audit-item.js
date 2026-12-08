// pages/api/admin/hr-audit-item.js
// Точечное чтение одной кадровой заявки для отдельной страницы /audit/[id].
// Бизнес-логика аудита не дублируется: используются те же ключи Redis и те же проверки доступа.
import { verifySessionToken } from '../../../lib/discord';
import { hasHrAuditAccess, canViewAuditItem } from '../../../lib/hr-audit-access';
import { kv } from '../../../lib/redis.js';

const AUDIT_ITEM_ID_PATTERN = /^[1-9]\d{0,11}$/;

const SUPPORTED_TYPES = [
  'report', 'highrank', 'promotion', 'transfer',
  'transfer-to-lspd', 'hiring', 'resignation', 'reinstatement'
];

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await verifySessionToken(req.cookies?.token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  if (!hasHrAuditAccess(user)) {
    return res.status(403).json({ error: 'Доступ разрешён только уполномоченному проверяющему' });
  }

  res.setHeader('Cache-Control', 'private, no-store, max-age=0, must-revalidate');

  const rawId = req.query?.id;
  if (!AUDIT_ITEM_ID_PATTERN.test(String(rawId ?? ''))) {
    return res.status(400).json({ error: 'Некорректный номер заявки' });
  }

  try {
    const item = await kv.get(`lspd:hr-audit:item:${rawId}`).catch(() => null);
    if (!item || !SUPPORTED_TYPES.includes(item.type) || !canViewAuditItem(user, item)) {
      return res.status(404).json({ error: 'Заявка не найдена' });
    }
    return res.status(200).json({ item });
  } catch (error) {
    console.error('HR audit item failed:', error);
    return res.status(500).json({ error: 'Не удалось загрузить заявку' });
  }
}
