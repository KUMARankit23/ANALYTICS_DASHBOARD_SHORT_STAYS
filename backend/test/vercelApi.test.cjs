const test = require('node:test');
const assert = require('node:assert/strict');
const { createReadOnlyHandler } = require('../lib/vercelApi.cjs');
const pricingHandler = require('../../api/pricing.js');
const healthHandler = require('../../api/health.js');

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
    getHeader(name) {
      return this.headers[name];
    },
    json(value) {
      this.body = value;
      return this;
    },
    end() {
      this.ended = true;
      return this;
    }
  };
}

test('read-only handler forwards only approved GET query values', async () => {
  let received;
  const handler = createReadOnlyHandler({
    action: 'pricing',
    getParameters: query => ({
      parameters: { property: query.get('property'), from_date: query.get('fromDate') }
    }),
    fallback: [],
    fetchData: async (action, parameters) => {
      received = { action, parameters };
      return [{ property: parameters.property }];
    }
  });
  const res = createResponse();

  await handler({
    method: 'GET',
    url: '/api/pricing?property=Q%20City&fromDate=2026-12-03&token=not-forwarded',
    headers: { host: 'dashboard.example' }
  }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(received, {
    action: 'pricing',
    parameters: { property: 'Q City', from_date: '2026-12-03' }
  });
});

test('read-only handler rejects mutating methods without calling Apps Script', async () => {
  let called = false;
  const handler = createReadOnlyHandler({
    action: 'properties',
    fetchData: async () => {
      called = true;
      return [];
    }
  });
  const res = createResponse();

  await handler({ method: 'POST', url: '/api/properties', headers: {} }, res);

  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'GET, OPTIONS');
  assert.equal(called, false);
});

test('read-only handler rejects origins outside the exact allow-list', async () => {
  const previous = process.env.FRONTEND_ORIGINS;
  process.env.FRONTEND_ORIGINS = 'https://dashboard.example';
  const handler = createReadOnlyHandler({ action: 'properties' });
  const res = createResponse();

  try {
    await handler({
      method: 'GET',
      url: '/api/properties',
      headers: { host: 'api.example', origin: 'https://attacker.example' }
    }, res);
  } finally {
    if (previous === undefined) delete process.env.FRONTEND_ORIGINS;
    else process.env.FRONTEND_ORIGINS = previous;
  }

  assert.equal(res.statusCode, 403);
});

test('read-only handler answers allowed OPTIONS preflights without Apps Script access', async () => {
  const previous = process.env.FRONTEND_ORIGINS;
  process.env.FRONTEND_ORIGINS = 'https://dashboard.example';
  let called = false;
  const handler = createReadOnlyHandler({
    action: 'properties',
    fetchData: async () => {
      called = true;
      return [];
    }
  });
  const res = createResponse();

  try {
    await handler({
      method: 'OPTIONS',
      url: '/api/properties',
      headers: { host: 'api.example', origin: 'https://dashboard.example' }
    }, res);
  } finally {
    if (previous === undefined) delete process.env.FRONTEND_ORIGINS;
    else process.env.FRONTEND_ORIGINS = previous;
  }

  assert.equal(res.statusCode, 204);
  assert.equal(res.headers['Access-Control-Allow-Origin'], 'https://dashboard.example');
  assert.equal(res.headers['Access-Control-Allow-Methods'], 'GET, OPTIONS');
  assert.equal(called, false);
});

test('pricing function forwards allow-listed filters with its server-only token', async () => {
  const previousUrl = process.env.APPS_SCRIPT_URL;
  const previousToken = process.env.APPS_SCRIPT_TOKEN;
  const previousFetch = global.fetch;
  let upstreamUrl;
  process.env.APPS_SCRIPT_URL = 'https://script.example.test/exec';
  process.env.APPS_SCRIPT_TOKEN = 'unit-test-token';
  global.fetch = async url => {
    upstreamUrl = new URL(url);
    return {
      ok: true,
      json: async () => ({ ok: true, data: [{ property: 'Q City' }] })
    };
  };
  const res = createResponse();

  try {
    await pricingHandler({
      method: 'GET',
      url: '/api/pricing?property=Q%20City&fromDate=2026-12-03&token=untrusted',
      headers: { host: 'dashboard.example' }
    }, res);
  } finally {
    global.fetch = previousFetch;
    if (previousUrl === undefined) delete process.env.APPS_SCRIPT_URL;
    else process.env.APPS_SCRIPT_URL = previousUrl;
    if (previousToken === undefined) delete process.env.APPS_SCRIPT_TOKEN;
    else process.env.APPS_SCRIPT_TOKEN = previousToken;
  }

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, [{ property: 'Q City' }]);
  assert.equal(upstreamUrl.searchParams.get('action'), 'pricing');
  assert.equal(upstreamUrl.searchParams.get('property'), 'Q City');
  assert.equal(upstreamUrl.searchParams.get('from_date'), '2026-12-03');
  assert.equal(upstreamUrl.searchParams.get('token'), 'unit-test-token');
});

test('health function responds without Apps Script credentials', async () => {
  const res = createResponse();

  await healthHandler({
    method: 'GET',
    url: '/api/health',
    headers: { host: 'dashboard.example' }
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'healthy');
});
