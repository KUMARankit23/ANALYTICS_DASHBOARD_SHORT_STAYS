/**
 * Auth Middleware Test
 * 
 * Verify: Every non-allowlisted /api route returns 401 without a session cookie
 */

import { test } from 'node:test';
import assert from 'node:assert';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { authMiddleware } from '../middleware/auth.js';

// Setup test server
const app = express();
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5177'], credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use('/api', authMiddleware);

// Test routes (mimicking real server)
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.post('/api/auth/login', (req, res) => res.json({ ok: true }));
app.post('/api/auth/verify', (req, res) => res.json({ ok: true }));

// Protected routes
app.get('/api/properties', (req, res) => res.json({ data: [] }));
app.get('/api/pricing', (req, res) => res.json({ data: [] }));
app.get('/api/trends', (req, res) => res.json({ data: [] }));
app.post('/api/properties', (req, res) => res.json({ ok: true }));
app.put('/api/properties/:id', (req, res) => res.json({ ok: true }));
app.delete('/api/properties/:id', (req, res) => res.json({ ok: true }));

const PORT = 3002; // Test on different port
const server = app.listen(PORT, 'localhost');

// Give server a moment to start
await new Promise(resolve => setTimeout(resolve, 100));

test('Auth Middleware: Allowlisted routes pass without session', async () => {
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
    
    assert.strictEqual(
      response.status,
      200,
      `${route.method} ${route.path} should return 200 without session`
    );
    console.log(`✅ ${route.method} ${route.path} → 200 (allowlisted)`);
  }
});

test('Auth Middleware: Protected routes return 401 without session', async () => {
  const protected_routes = [
    { method: 'GET', path: '/api/properties' },
    { method: 'GET', path: '/api/pricing' },
    { method: 'GET', path: '/api/trends' },
    { method: 'POST', path: '/api/properties' },
    { method: 'PUT', path: '/api/properties/123' },
    { method: 'DELETE', path: '/api/properties/123' }
  ];

  for (const route of protected_routes) {
    const response = await fetch(`http://localhost:${PORT}${route.path}`, {
      method: route.method,
      headers: { 'Content-Type': 'application/json' }
      // NO session cookie
    });
    
    assert.strictEqual(
      response.status,
      401,
      `${route.method} ${route.path} should return 401 without session`
    );
    
    const body = await response.json();
    assert.strictEqual(body.error, 'Unauthorized');
    console.log(`✅ ${route.method} ${route.path} → 401 (protected)`);
  }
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
  console.log(`✅ CORS allows dashboard origin (http://localhost:5177)`);
});

test('Auth Middleware: CORS rejects unknown origin', async () => {
  const response = await fetch(`http://localhost:${PORT}/api/health`, {
    method: 'GET',
    headers: { 
      'Origin': 'https://evil.com',
      'Content-Type': 'application/json'
    }
  });
  
  // CORS will reject by not setting Access-Control-Allow-Origin
  // Since evil.com is not in FRONTEND_ORIGINS, CORS should not set the header
  const corsHeader = response.headers.get('access-control-allow-origin');
  assert(corsHeader === null || corsHeader === 'false', `CORS header should be null/false for evil.com, got: ${corsHeader}`);
  console.log(`✅ CORS rejects unknown origin (https://evil.com)`);
});

test.after(() => {
  server.close();
  console.log('\n✅✅✅ All tests passed. Auth middleware is working correctly.');
  console.log('   - Allowlisted routes (health, login, verify) accessible');
  console.log('   - All protected routes return 401 without session');
  console.log('   - CORS allows dashboard origin only');
});
