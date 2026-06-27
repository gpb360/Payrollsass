const { body, requireSession, send } = require('../_lib.cjs');
const { savePayRun } = require('../_payroll.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  const current = await requireSession(req, res);
  if (!current) return;
  try {
    const { input, result } = await body(req);
    await savePayRun(current, input, result, 'processed');
    return send(res, 200, { ok: true });
  } catch (error) {
    return send(res, current.readOnly || current.role !== 'admin' ? 403 : 500, { error: error.message });
  }
};
