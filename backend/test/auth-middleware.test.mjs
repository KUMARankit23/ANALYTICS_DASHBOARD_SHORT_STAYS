/**
 * Auth Middleware Test - Using Real App
 * 
 * Tests:
 * 1. Allowlisted routes accessible without session
 * 2. All other routes return 401 without session
 * 3. Exact METHOD + path matching (case-sensitive paths)
 * 4. Query parameters stripped for allowlist matching
 * 5. Garbage session_id cookie is NOT special - still 401 (Step 2 adds validation)
 * 6. CORS allows dashboard origin only
 */

import { test } from 'node:test';
import assert from 'node:assert';
import { app } from '../server.js';

const PORT = 3002;
let server;

test.before(async () => {
  server = await new Promise(resolve => {
    const s = app.listen(PORT, 'localhost', () => resolve(s));
  });
  // Give server a moment to start
  await new Promise(resolve => setTimeout(resolve, 100));
});

test('Auth Middleware: Allowlisted routes accessible without session', async () => {
  const allowlisted = [
    { method: 'GET', path: '/api/health' },
    { method: 'POST', path: '/api/auth/login' },
    { method: 'POST', path: '/api/auth/verify' }
  ];

  for (const route of allowlisted) {
    const response = await fetch(`http://localhost:${PORT}${route.path}`, {
      method: route.method,
      headers: { 'Content-Type': 'application/json' }
    });
    
    // /api/auth/* return 404 since endpoints don't exist yet
    if (route.path.startsWith('/api/auth/')) {
      assert.strictEqual(response.status, 404, `${route.method} ${route.path} should return 404 (endpoint not implemented)`);
      console.log(`✅ ${route.method} ${route.path} → 404 (allowlisted, endpoint not yet implemented)`);
    } else {
      // /api/health should return 200
      assert.strictEqual(response.status, 200, `${route.method} ${route.path} should return 200`);
      console.log(`✅ ${route.method} ${route.path} → 200 (allowlisted)`);
    }
  }
});

test('Auth Middleware: All other /api routes return 401 without session', async () => {
  const protectedRoutes = [
    { method: 'GET', path: '/api/properties' },
    { method: 'GET', path: '/api/pricing' },
    { method: 'GET', path: '/api/trends' },
    { method: 'POST', path: '/api/properties' },
    { method: 'PUT', path: '/api/properties/test-id' },
    { method: 'DELETE', path: '/api/properties/test-id' }
  ];

  for (const route of protectedRoutes) {
    const response = await fetch(`http://localhost:${PORT}${route.path}`, {
      method: route.method,
      headers: { 'Content-Type': 'application/json' }
    });
    
    assert.strictEqual(
      response.status,
      401,
      `${route.method} ${route.path} should return 401 without session`
    );
    
    console.log(`✅ ${route.method} ${route.path} → 401 (protected)`);
  }
});

test('Auth Middleware: Exact METHOD + path matching (case-sensitive)', async () => {
  // /API/properties (uppercase) should return 401, not bypass to route handler
  const response = await fetch(`http://localhost:${PORT}/API/properties`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  });
  
  assert.strictEqual(response.status, 401, 'Case-sensitive path /API/properties should be rejected');
  console.log(`✅ GET /API/properties → 401 (case-sensitive rejection)`);
});

test('Auth Middleware: Query parameters stripped for allowlist matching', async () => {
  // /api/health?foo=bar should still be allowlisted
  const response = await fetch(`http://localhost:${PORT}/api/health?foo=bar&baz=qux`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  });
  
  assert.strictEqual(response.status, 200, '/api/health with query string should be allowlisted');
  console.log(`✅ GET /api/health?foo=bar&baz=qux → 200 (allowlisted, query stripped)`);
});

test('Auth Middleware: Garbage session_id cookie still returns 401', async () => {
  // In Step 1, presence of garbage cookie doesn't matter - everything not allowlisted is 401
  // Step 2 will add session validation
  const response = await fetch(`http://localhost:${PORT}/api/properties`, {
    method: 'GET',
    headers: { 
      'Content-Type': 'application/json',
      'Cookie': 'session_id=garbage-invalid-token-12345'
    }
  });
  
  assert.strictEqual(response.status, 401, 'Garbage session_id cookie should still result in 401');
  console.log(`✅ GET /api/properties with Cookie: session_id=garbage → 401 (rejected by allowlist)`);
});

test('Auth Middleware: Trailing slashes are distinct paths', async () => {
  // /api/health/ (with trailing slash) is NOT the same as /api/health
  // Should return 401 because it's not allowlisted (it's not exactly /api/health)
  const response = await fetch(`http://localhost:${PORT}/api/health/`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  });
  
  // 401 because /api/health/ is not allowlisted (exact match required)
  assert.strictEqual(response.status, 401, '/api/health/ (with trailing slash) should return 401');
  console.log(`✅ GET /api/health/ → 401 (trailing slash not allowlisted)`);
});

test('Auth Middleware: CORS allows dashboard origin', async () => {
  const response = await fetch(`http://localhost:${PORT}/api/health`, {
    method: 'GET',
    headers: { 
      'Origin': 'http://localhost:5177',
      'Content-Type': 'application/json'
    }
  });
  
  assert.strictEqual(response.status, 200);
  assert.strictEqual(response.headers.get('access-control-allow-origin'), 'http://localhost:5177');
  console.log(`✅ CORS allows dashboard origin (http://localhost:5177) → 200`);
});

test('Auth Middleware: CORS rejects unknown origin', async () => {
  const response = await fetch(`http://localhost:${PORT}/api/health`, {
    method: 'GET',
    headers: { 
      'Origin': 'https://evil.com',
      'Content-Type': 'application/json'
    }
  });
  
  const corsHeader = response.headers.get('access-control-allow-origin');
  assert(corsHeader === null || corsHeader === 'false', `CORS should reject evil.com`);
  console.log(`✅ CORS rejects unknown origin (https://evil.com)`);
});

test.after(() => {
  server.close();
  console.log('\n✅✅✅ All auth middleware tests passed.');
  console.log('   - Exact METHOD + path allowlist matching enforced');
  console.log('   - All non-allowlisted routes return 401');
  console.log('   - Query parameters stripped for matching');
  console.log('   - Case-sensitive path checking');
  console.log('   - Trailing slashes are distinct paths');
  console.log('   - CORS allows dashboard origin only');
});
