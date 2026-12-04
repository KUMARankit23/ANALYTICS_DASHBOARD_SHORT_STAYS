const { createReadOnlyHandler } = require('../backend/lib/vercelApi.cjs');

module.exports = createReadOnlyHandler({
  action: 'properties',
  fallback: [],
  getParameters: () => ({ parameters: {} })
});
