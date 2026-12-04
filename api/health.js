const { createReadOnlyHandler } = require('../backend/lib/vercelApi.cjs');

module.exports = createReadOnlyHandler({
  createResponse: () => ({
    ok: true,
    service: 'Housr Pricing Dashboard API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'production'
  })
});
