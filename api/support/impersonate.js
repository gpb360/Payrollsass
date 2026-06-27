const { audit, body, publicSession, requireSession, send, session, sql } = require('../_lib.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  const current = await requireSession(req, res);
  if (!current) return;
  if (current.role !== 'support_superadmin' || current.impersonatingUserId) return send(res, 403, { error: 'Support superadmin access required' });
  try {
    const { userId, reason } = await body(req);
    if (!userId || !reason?.trim()) return send(res, 400, { error: 'User and reason are required' });
    await sql()`update sessions set impersonating_user_id = ${userId}, impersonation_reason = ${reason} where id = ${current.sessionId}`;
    await sql()`insert into support_impersonation_sessions (support_user_id, target_user_id, reason) values (${current.realUserId}, ${userId}, ${reason})`;
    const next = await session(req);
    await audit(next, 'start_impersonation', 'user', userId, { reason });
    return send(res, 200, { session: publicSession(next) });
  } catch (error) {
    return send(res, 500, { error: error.message });
  }
};
