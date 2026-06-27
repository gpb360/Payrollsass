const { body, requireSession, send } = require('../_lib.cjs');
const { loadPayRun } = require('../_payroll.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  const current = await requireSession(req, res);
  if (!current) return;
  try {
    const { fallback } = await body(req);
    return send(res, 200, { input: await loadPayRun(current, fallback) });
  } catch (error) {
    return send(res, 500, { error: error.message });
  }
};
