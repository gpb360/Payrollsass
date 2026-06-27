const crypto = require('crypto');
const postgres = require('postgres');

let db;

function sql() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  db ??= postgres(process.env.DATABASE_URL, { ssl: 'require' });
  return db;
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify(body));
}

async function body(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

function cookies(req) {
  return Object.fromEntries((req.headers.cookie ?? '').split(';').filter(Boolean).map((item) => {
    const [key, ...value] = item.trim().split('=');
    return [key, decodeURIComponent(value.join('='))];
  }));
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('set-cookie', `pr_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secure}`);
}

function clearSessionCookie(res) {
  res.setHeader('set-cookie', 'pr_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
}

async function session(req) {
  const token = cookies(req).pr_session;
  if (!token) return null;

  const rows = await sql()`
    select
      s.id,
      s.user_id,
      s.impersonating_user_id,
      s.impersonation_reason,
      u.email as real_email,
      u.role as real_role,
      eu.email as effective_email,
      eu.role as effective_role,
      cm.company_id,
      cm.employee_id
    from sessions s
    join app_users u on u.id = s.user_id
    join app_users eu on eu.id = coalesce(s.impersonating_user_id, s.user_id)
    left join company_members cm on cm.user_id = eu.id
    where s.token = ${token} and s.expires_at > now()
    limit 1
  `;
  const row = rows[0];
  if (!row) return null;
  const readOnly = row.real_role === 'support_superadmin' && Boolean(row.impersonating_user_id);
  return {
    sessionId: row.id,
    userId: row.impersonating_user_id ?? row.user_id,
    realUserId: row.user_id,
    email: row.effective_email,
    role: row.effective_role,
    companyId: row.company_id,
    employeeId: row.employee_id,
    impersonatingUserId: row.impersonating_user_id,
    impersonationReason: row.impersonation_reason,
    readOnly,
  };
}

async function requireSession(req, res) {
  try {
    const current = await session(req);
    if (!current) {
      send(res, 401, { error: 'Not signed in' });
      return null;
    }
    return current;
  } catch (error) {
    send(res, 503, { error: error.message });
    return null;
  }
}

async function audit(current, action, entityType, entityId, payload = {}) {
  try {
    await sql()`
      insert into audit_events (company_id, user_id, entity_type, entity_id, action, payload)
      values (${current.companyId}, ${current.realUserId}, ${entityType}, ${entityId}, ${action}, ${sql().json(payload)})
    `;
  } catch {
    // ponytail: audit failure should not break read-only support inspection in the prototype.
  }
}

function token() {
  return crypto.randomBytes(32).toString('base64url');
}

function publicSession(current) {
  return current && {
    userId: current.userId,
    email: current.email,
    role: current.role,
    companyId: current.companyId,
    employeeId: current.employeeId,
    impersonatingUserId: current.impersonatingUserId,
    impersonationReason: current.impersonationReason,
    readOnly: current.readOnly,
  };
}

module.exports = { audit, body, clearSessionCookie, cookies, publicSession, requireSession, send, session, setSessionCookie, sql, token };
