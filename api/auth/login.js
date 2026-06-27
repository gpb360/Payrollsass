const { body, publicSession, send, session, setSessionCookie, sql, token } = require('../_lib.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const { email, password } = await body(req);
    const users = await sql()`
      select id from app_users
      where lower(email) = lower(${email ?? ''})
        and password_hash = crypt(${password ?? ''}, password_hash)
        and active = true
      limit 1
    `;
    const user = users[0];
    if (!user) return send(res, 401, { error: 'Invalid email or password' });
    const nextToken = token();
    await sql()`insert into sessions (user_id, token, expires_at) values (${user.id}, ${nextToken}, now() + interval '7 days')`;
    setSessionCookie(res, nextToken);
    return send(res, 200, { session: publicSession(await session({ headers: { cookie: `pr_session=${encodeURIComponent(nextToken)}` } })) });
  } catch (error) {
    return send(res, 503, { error: error.message });
  }
};
