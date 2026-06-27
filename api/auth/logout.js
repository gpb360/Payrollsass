const { clearSessionCookie, cookies, send, sql } = require('../_lib.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const token = cookies(req).pr_session;
    if (token) await sql()`delete from sessions where token = ${token}`;
  } catch {
    // no-op: logout should still clear the browser cookie.
  }
  clearSessionCookie(res);
  return send(res, 200, { ok: true });
};
