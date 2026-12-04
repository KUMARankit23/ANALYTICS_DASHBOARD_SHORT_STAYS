const { fetchAppsScriptData } = require('./appsScriptProxy.cjs');

function allowedOrigins() {
  return (process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
}

function isAllowedOrigin(req, origin) {
  if (!origin) return true;

  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const protocol = (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const requestOrigin = host ? `${protocol}://${host}` : null;

  return origin === requestOrigin || allowedOrigins().includes(origin);
}

function setVaryOrigin(res) {
  const currentVary = res.getHeader('Vary');
  if (!currentVary) {
    res.setHeader('Vary', 'Origin');
  } else if (!String(currentVary).split(',').map(value => value.trim()).includes('Origin')) {
    res.setHeader('Vary', `${currentVary}, Origin`);
  }
}

function createReadOnlyHandler({
  action,
  getParameters = () => ({}),
  fallback,
  createResponse,
  fetchData
}) {
  return async function readOnlyHandler(req, res) {
    const origin = req.headers.origin;
    if (!isAllowedOrigin(req, origin)) {
      return res.status(403).json({ error: 'Origin is not allowed.' });
    }

    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      setVaryOrigin(res);
    }

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET, OPTIONS');
      return res.status(405).json({ error: 'Method not allowed.' });
    }

    const query = new URL(req.url || '/', `https://${req.headers.host || 'localhost'}`).searchParams;
    const parameterResult = getParameters(query);
    if (parameterResult.error) {
      return res.status(400).json({ error: parameterResult.error });
    }

    try {
      let data;
      if (createResponse) {
        data = createResponse();
      } else {
        const loadData = fetchData || fetchAppsScriptData;
        data = await loadData(action, parameterResult.parameters || {});
        if (data == null) data = fallback;
      }
      return res.status(200).json(data);
    } catch (error) {
      console.error(`Read-only API request failed (${action || 'health'}):`, error.message);
      return res.status(502).json({ error: `Failed to fetch ${action || 'health status'}.` });
    }
  };
}

module.exports = { createReadOnlyHandler };
