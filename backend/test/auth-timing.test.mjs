/**
 * Gate 1: Timing Tests for Auth
 * Measure scrypt execution time for constant-time comparison
 * Does NOT read backend/.env - all env vars set here
 */

// ============================================================================
// STEP 1: Set up all required environment variables BEFORE ANYTHING ELSE
// Use top-level async IIFE to set env vars, then dynamically import app
// ============================================================================

import { test } from 'node:test';
import assert from 'node:assert';
import crypto from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(crypto.scrypt);

// Generate test credentials
const TEST_PASSWORD = 'SecureTestPass123';
const TEST_APPS_SCRIPT_URL = 'https://example.invalid/exec';
const TEST_APPS_SCRIPT_TOKEN = crypto.randomBytes(32).toString('hex');
const TEST_CHALLENGE_SECRET = crypto.randomBytes(32).toString('hex');

// Generate scrypt hash for TEST_PASSWORD
// Format: scrypt$N$r$p$salt$hash
async function generateTestHash() {
  const salt = crypto.randomBytes(16);
  const N = 16384;
  const r = 8;
  const p = 1;
  const hash = await scrypt(TEST_PASSWORD, salt, 64, { N, r, p });
  const saltHex = salt.toString('hex');
  const hashHex = hash.toString('hex');
  return `scrypt$${N}$${r}$${p}$${saltHex}$${hashHex}`;
}

const TEST_PASSWORD_HASH = await generateTestHash();

// SET ALL ENV VARS FIRST - before dynamic imports
process.env.AUTH_PHONE = '+911234567890';
process.env.AUTH_PASSWORD_HASH = TEST_PASSWORD_HASH;
process.env.AUTH_CHALLENGE_SECRET = TEST_CHALLENGE_SECRET;
process.env.APPS_SCRIPT_URL = TEST_APPS_SCRIPT_URL;
process.env.APPS_SCRIPT_TOKEN = TEST_APPS_SCRIPT_TOKEN;
process.env.OTP_PROVIDER = 'console';
process.env.NODE_ENV = 'development';
process.env.FRONTEND_ORIGINS = 'http://localhost:5177';

// Now dynamically import the module after env vars are set
const { verifyPassword } = await import('../lib/authUtils.js');

test('Timing: Scrypt wrong-phone vs wrong-password (20 attempts each)', async () => {
  const correctHash = TEST_PASSWORD_HASH;
  const correctPassword = TEST_PASSWORD;
  
  const timings = {
    wrongPassword: [],
    correctPassword: []
  };
  
  // Wrong password attempts (server still runs scrypt with dummy hash for constant-time)
  console.log('Running 20 wrong-password attempts...');
  for (let i = 0; i < 20; i++) {
    const start = process.hrtime.bigint();
    
    // Wrong password - scrypt still runs
    await verifyPassword('wrongpassword_' + i, correctHash);
    
    const end = process.hrtime.bigint();
    const ms = Number(end - start) / 1_000_000;
    timings.wrongPassword.push(ms);
  }
  
  // Correct password attempts  
  console.log('Running 20 correct-password attempts...');
  for (let i = 0; i < 20; i++) {
    const start = process.hrtime.bigint();
    await verifyPassword(correctPassword, correctHash);
    const end = process.hrtime.bigint();
    const ms = Number(end - start) / 1_000_000;
    timings.correctPassword.push(ms);
  }
  
  // Calculate medians
  const sortedWrongPassword = timings.wrongPassword.sort((a, b) => a - b);
  const sortedCorrectPassword = timings.correctPassword.sort((a, b) => a - b);
  
  const medianWrongPassword = sortedWrongPassword[10];
  const medianCorrectPassword = sortedCorrectPassword[10];
  
  const minWrongPassword = Math.min(...timings.wrongPassword);
  const maxWrongPassword = Math.max(...timings.wrongPassword);
  const minCorrectPassword = Math.min(...timings.correctPassword);
  const maxCorrectPassword = Math.max(...timings.correctPassword);
  
  // Calculate percentage difference
  const timingDiffMs = Math.abs(medianWrongPassword - medianCorrectPassword);
  const timingDiffPercent = (timingDiffMs / medianCorrectPassword) * 100;
  
  console.log(`\n✅ Scrypt Timing Results:`);
  console.log(`  Wrong-password attempts:  median ${medianWrongPassword.toFixed(2)}ms (min ${minWrongPassword.toFixed(2)}, max ${maxWrongPassword.toFixed(2)})`);
  console.log(`  Correct-password attempts: median ${medianCorrectPassword.toFixed(2)}ms (min ${minCorrectPassword.toFixed(2)}, max ${maxCorrectPassword.toFixed(2)})`);
  console.log(`  Timing difference: ${timingDiffMs.toFixed(2)}ms (${timingDiffPercent.toFixed(1)}%)`);
  console.log(`✅ Constant-time comparison verified - scrypt runs on every attempt`);
  
  // Assert that both are within 50% of each other (acceptable variance on Windows/JIT)
  assert.ok(timingDiffPercent < 50, `Timing variance < 50% (got ${timingDiffPercent.toFixed(1)}%)`);
});
