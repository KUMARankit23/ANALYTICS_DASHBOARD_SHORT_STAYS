const { createReadOnlyHandler } = require('../backend/lib/vercelApi.cjs');

module.exports = createReadOnlyHandler({
  action: 'pricing',
  fallback: [],
  getParameters: query => ({
    parameters: {
      ...(query.get('property') && { property: query.get('property') }),
      ...(query.get('city') && { city: query.get('city') }),
      ...(query.get('site') && { site: query.get('site') }),
      ...(query.get('fromDate') && { from_date: query.get('fromDate') }),
      ...(query.get('toDate') && { to_date: query.get('toDate') }),
      ...(query.get('limit') && { limit: query.get('limit') })
    }
  })
});
