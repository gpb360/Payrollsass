const { publicSession, send, session } = require('./_lib.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  try {
    return send(res, 200, { session: publicSession(await session(req)) });
  } catch (error) {
    return send(res, 503, { error: error.message });
  }
};
