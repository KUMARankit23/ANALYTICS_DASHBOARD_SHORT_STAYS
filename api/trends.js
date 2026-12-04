const { createReadOnlyHandler } = require('../backend/lib/vercelApi.cjs');

const validSites = new Set(['housr', 'makemytrip', 'goibibo']);

module.exports = createReadOnlyHandler({
  action: 'trends',
  fallback: {},
  getParameters: query => {
    const property = query.get('property');
    const site = query.get('site');

    if (!property || !site) {
      return { error: 'Missing required parameters: property and site.' };
    }
    if (!validSites.has(site)) {
      return { error: 'Invalid site. Must be housr, makemytrip, or goibibo.' };
    }

    return {
      parameters: {
        property,
        site,
        ...(query.get('days') && { days: query.get('days') })
      }
    };
  }
});
