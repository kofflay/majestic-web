import { verifySessionToken } from '../../../lib/discord';
import { SUPER_ADMIN_ID } from '../../../lib/privileged-users';
import { kv } from '../../../lib/redis.js';
import {
  getSubmissionGate,
  SUBMISSION_GATE_KEY,
  SUBMISSION_TYPES,
  submissionTypeKey,
} from '../../../lib/submission-gate';
import { logAdminAction } from '../../../lib/admin-audit';

export default async function handler(req, res) {
  const user = await verifySessionToken(req.cookies.token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  if (String(user.id) !== SUPER_ADMIN_ID) {
    return res.status(403).json({ error: 'Нет доступа к управлению приёмом заявок' });
  }

  try {
    if (req.method === 'GET') {
      return res.status(200).json(await getSubmissionGate());
    }

    if (req.method === 'POST') {
      const { enabled, type, scope } = req.body || {};
      if (typeof enabled !== 'boolean') {
        return res.status(400).json({ error: 'Параметр enabled должен быть true или false' });
      }

      if (scope === 'global' || (!scope && !type)) {
        await kv.set(SUBMISSION_GATE_KEY, enabled);
        await logAdminAction(user, {
          action: enabled ? 'submissions.enable' : 'submissions.disable',
          description: enabled ? 'Включил приём всех заявок' : 'Выключил приём всех заявок',
        });
        return res.status(200).json({ success: true, ...(await getSubmissionGate()) });
      }

      if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(SUBMISSION_TYPES, type)) {
        return res.status(400).json({ error: 'Неизвестный тип заявки' });
      }

      await kv.set(submissionTypeKey(type), enabled);
      await logAdminAction(user, {
        action: enabled ? 'submissions.type.enable' : 'submissions.type.disable',
        description: `${enabled ? 'Включил' : 'Выключил'} приём: ${SUBMISSION_TYPES[type]}`,
        metadata: { type },
      });
      return res.status(200).json({ success: true, ...(await getSubmissionGate()) });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Submission gate admin API failed:', error);
    return res.status(503).json({ error: 'Не удалось получить или изменить состояние приёма заявок' });
  }
}
