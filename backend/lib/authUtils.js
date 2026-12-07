/**
 * Authentication Utilities
 */

import crypto from 'crypto';
import { promisify } from 'util';
import { getDb, cleanupExpired } from './db.js';

const scrypt = promisify(crypto.scrypt);
const timingSafeEqual = crypto.timingSafeEqual;

// Session configuration
export const SESSION_CONFIG = {
  IDLE_TIMEOUT: 8 * 60 * 60,      // 8 hours in seconds
  ABSOLUTE_TIMEOUT: 7 * 24 * 60 * 60, // 7 days in seconds
  COOKIE_NAME: 'session_id',
  COOKIE_PATH: '/',
  COOKIE_MAX_AGE: 7 * 24 * 60 * 60 // 7 days in ms for Set-Cookie
};

// Challenge configuration
export const CHALLENGE_CONFIG = {
  TTL: 5 * 60,          // 5 minutes
  MAX_ATTEMPTS: 5,      // 5 attempts allowed
  CODE_LENGTH: 6        // 6-digit code
};

/**
 * Generate a random 6-digit OTP code
 */
export function generateOtpCode() {
  const code = Math.floor(100000 + Math.random() * 900000);
  return code.toString().padStart(CHALLENGE_CONFIG.CODE_LENGTH, '0');
}

/**
 * Normalize phone number to E.164 format
 */
export function normalizePhone(phone) {
  // Simple normalization: remove spaces, hyphens, etc.
  const normalized = phone.replace(/[\s\-()]/g, '');
  
  // Ensure it starts with +
  if (!normalized.startsWith('+')) {
    // If it's a 10-digit number, assume India (+91)
    if (normalized.match(/^\d{10}$/)) {
      return `+91${normalized}`;
    }
    // If it's 12 digits (91 + 10 digits for India), add +
    if (normalized.match(/^91\d{10}$/)) {
      return `+${normalized}`;
    }
  }
  
  return normalized;
}

/**
 * Constant-time string comparison
 */
export function constantTimeCompare(a, b) {
  try {
    return timingSafeEqual(Buffer.from(a), Buffer.from(b));
  } catch (e) {
    return false;
  }
}

/**
 * Hash a password using scrypt
 * This is called by auth:setup script, not by the server
 */
export async function hashPassword(password, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(16);
  } else if (typeof salt === 'string') {
    salt = Buffer.from(salt, 'hex');
  }
  
  const N = 16384; // 2^14
  const r = 8;
  const p = 1;
  
  const hash = await scrypt(password, salt, 64, { N, r, p });
  const saltHex = salt.toString('hex');
  const hashHex = hash.toString('hex');
  
  return `scrypt$${N}$${r}$${p}$${saltHex}$${hashHex}`;
}

/**
 * Verify a password against its scrypt hash
 * Hash format: scrypt$N$r$p$salt$hash (all hex-encoded except params)
 */
export async function verifyPassword(password, hashString) {
  try {
    // Parse hash string
    const parts = hashString.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') {
      console.error('Invalid hash format');
      return false;
    }
    
    const N = parseInt(parts[1], 10);
    const r = parseInt(parts[2], 10);
    const p = parseInt(parts[3], 10);
    const salt = Buffer.from(parts[4], 'hex');
    const storedHash = parts[5];
    
    // Derive key using the same params
    const derived = await scrypt(password, salt, 64, { N, r, p });
    const derivedHex = derived.toString('hex');
    
    // Constant-time compare
    return constantTimeCompare(derivedHex, storedHash);
  } catch (err) {
    console.error('Error verifying password:', err.message);
    return false;
  }
}

/**
 * Generate HMAC for challenge
 */
export function generateChallengeHash(secret, challengeId, code) {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(`${challengeId}:${code}`);
  return hmac.digest('hex');
}

/**
 * Generate session ID and hash
 */
export function generateSessionId() {
  const sessionId = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(sessionId).digest('hex');
  return { sessionId, hash };
}

/**
 * Create a session in the database
 */
export function createSession(sessionHash, phone) {
  cleanupExpired();
  
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + SESSION_CONFIG.ABSOLUTE_TIMEOUT;
  
  const stmt = db.prepare(`
    INSERT INTO sessions (id, session_hash, phone, created_at, last_accessed_at, expires_at, user_data)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  
  const id = crypto.randomUUID();
  stmt.run(id, sessionHash, phone, now, now, expiresAt, JSON.stringify({ phone }));
  
  return id;
}

/**
 * Get session by hash
 */
export function getSession(sessionHash) {
  cleanupExpired();
  
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  
  // Check if session exists and is not expired
  const session = db.prepare(`
    SELECT * FROM sessions WHERE session_hash = ? AND expires_at > ?
  `).get(sessionHash, now);
  
  if (!session) {
    return null;
  }
  
  // Check idle timeout
  const idleExpiry = session.last_accessed_at + SESSION_CONFIG.IDLE_TIMEOUT;
  if (now > idleExpiry) {
    // Session idle timeout exceeded
    db.prepare('DELETE FROM sessions WHERE session_hash = ?').run(sessionHash);
    return null;
  }
  
  // Update last accessed time
  db.prepare('UPDATE sessions SET last_accessed_at = ? WHERE session_hash = ?').run(now, sessionHash);
  
  return session;
}

/**
 * Delete session
 */
export function deleteSession(sessionHash) {
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE session_hash = ?').run(sessionHash);
}

/**
 * Create a challenge for OTP verification
 */
export function createChallenge(phone, challengeSecret) {
  cleanupExpired();
  
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + CHALLENGE_CONFIG.TTL;
  const code = generateOtpCode();
  const challengeId = crypto.randomUUID();
  
  // Generate HMAC for the code
  const challengeHash = generateChallengeHash(challengeSecret, challengeId, code);
  
  const stmt = db.prepare(`
    INSERT INTO challenges (id, challenge_hash, phone, attempt_count, created_at, expires_at, consumed)
    VALUES (?, ?, ?, 0, ?, ?, 0)
  `);
  
  stmt.run(challengeId, challengeHash, phone, now, expiresAt);
  
  return { challengeId, code };
}

/**
 * Verify a challenge code
 */
export function verifyChallenge(challengeId, code, phone, challengeSecret) {
  cleanupExpired();
  
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  
  // Get challenge
  const challenge = db.prepare(`
    SELECT * FROM challenges WHERE id = ? AND phone = ? AND expires_at > ?
  `).get(challengeId, phone, now);
  
  if (!challenge) {
    return { valid: false, reason: 'challenge_not_found' };
  }
  
  // Check if already consumed
  if (challenge.consumed) {
    return { valid: false, reason: 'already_used' };
  }
  
  // Check attempt count
  if (challenge.attempt_count >= CHALLENGE_CONFIG.MAX_ATTEMPTS) {
    return { valid: false, reason: 'max_attempts_exceeded' };
  }
  
  // Verify code
  const expectedHash = generateChallengeHash(challengeSecret, challengeId, code);
  const codeValid = constantTimeCompare(expectedHash, challenge.challenge_hash);
  
  if (!codeValid) {
    // Increment attempt count
    db.prepare('UPDATE challenges SET attempt_count = attempt_count + 1 WHERE id = ?').run(challengeId);
    return { valid: false, reason: 'invalid_code' };
  }
  
  // Mark as consumed
  db.prepare(`
    UPDATE challenges SET consumed = 1, consumed_at = ? WHERE id = ?
  `).run(now, challengeId);
  
  return { valid: true };
}

/**
 * Check rate limit for a key
 */
export function checkRateLimit(key, maxAttempts = 5) {
  cleanupExpired();
  
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  
  // Get existing rate limit
  const rateLimit = db.prepare(`
    SELECT * FROM rate_limits WHERE key = ? AND backoff_until > ?
  `).get(key, now);
  
  if (!rateLimit) {
    return { allowed: true, backoffUntil: null };
  }
  
  if (rateLimit.attempt_count >= maxAttempts) {
    // Calculate exponential backoff: 2^(attempts-maxAttempts) minutes
    const backoffMinutes = Math.pow(2, Math.min(rateLimit.attempt_count - maxAttempts, 5));
    const backoffSeconds = backoffMinutes * 60;
    const backoffUntil = now + backoffSeconds;
    
    // Update backoff
    db.prepare(`
      UPDATE rate_limits SET backoff_until = ?, attempt_count = attempt_count + 1 WHERE key = ?
    `).run(backoffUntil, key);
    
    return { allowed: false, backoffUntil };
  }
  
  // Within limit
  return { allowed: true, backoffUntil: null };
}

/**
 * Record a failed attempt for rate limiting
 */
export function recordFailedAttempt(key) {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  
  const existing = db.prepare('SELECT * FROM rate_limits WHERE key = ?').get(key);
  
  if (existing) {
    db.prepare(`
      UPDATE rate_limits SET attempt_count = attempt_count + 1, backoff_until = ? WHERE key = ?
    `).run(now + 60, key);
  } else {
    db.prepare(`
      INSERT INTO rate_limits (id, key, attempt_count, backoff_until, created_at)
      VALUES (?, ?, 1, ?, ?)
    `).run(crypto.randomUUID(), key, now + 60, now);
  }
}

/**
 * Reset rate limit for a key (on successful login)
 */
export function resetRateLimit(key) {
  const db = getDb();
  db.prepare('DELETE FROM rate_limits WHERE key = ?').run(key);
}
