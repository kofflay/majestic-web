import { verifySessionToken } from '../../lib/discord';
import { getSubmissionGate, SUBMISSION_GATE_EXEMPT_ID } from '../../lib/submission-gate';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const user = await verifySessionToken(req.cookies.token);
    const gate = await getSubmissionGate();
    const exempt = String(user?.id || '') === SUBMISSION_GATE_EXEMPT_ID;
    const forms = Object.fromEntries(
      Object.entries(gate.forms).map(([type, enabled]) => [type, exempt || (gate.enabled && enabled)])
    );
    return res.status(200).json({
      enabled: gate.enabled,
      forms,
      exempt,
      canSubmit: exempt || (gate.enabled && Object.values(gate.forms).some(Boolean)),
    });
  } catch (error) {
    console.error('Submission status lookup failed:', error);
    return res.status(503).json({ error: 'Не удалось проверить доступность приёма заявок' });
  }
}
