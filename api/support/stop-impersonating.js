const { audit, publicSession, requireSession, send, session, sql } = require('../_lib.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  const current = await requireSession(req, res);
  if (!current) return;
  if (!current.impersonatingUserId) return send(res, 200, { session: publicSession(current) });
  try {
    await audit(current, 'stop_impersonation', 'user', current.impersonatingUserId, {});
    await sql()`update support_impersonation_sessions set ended_at = now() where support_user_id = ${current.realUserId} and target_user_id = ${current.impersonatingUserId} and ended_at is null`;
    await sql()`update sessions set impersonating_user_id = null, impersonation_reason = null where id = ${current.sessionId}`;
    return send(res, 200, { session: publicSession(await session(req)) });
  } catch (error) {
    return send(res, 500, { error: error.message });
  }
};
