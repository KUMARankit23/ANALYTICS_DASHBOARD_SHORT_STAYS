/**
 * Session & Auth Database
 * Uses better-sqlite3 for persistent storage
 */

import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file - use AUTH_DB_PATH env var for testing, otherwise default
const DB_PATH = process.env.AUTH_DB_PATH || path.join(__dirname, '..', 'auth.db');

let db = null;

/**
 * Initialize database with schema
 */
export function initDb() {
  if (db) {
    return db;
  }
  
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  
  // Create sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      session_hash TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      last_accessed_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      user_data TEXT
    );
    
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
  `);
  
  // Create challenges table (for OTP verification)
  db.exec(`
    CREATE TABLE IF NOT EXISTS challenges (
      id TEXT PRIMARY KEY,
      challenge_hash TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      attempt_count INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      consumed INTEGER DEFAULT 0,
      consumed_at INTEGER
    );
    
    CREATE INDEX IF NOT EXISTS idx_challenges_expires_at ON challenges(expires_at);
    CREATE INDEX IF NOT EXISTS idx_challenges_phone ON challenges(phone);
  `);
  
  // Create rate limit tracking table
  db.exec(`
    CREATE TABLE IF NOT EXISTS rate_limits (
      id TEXT PRIMARY KEY,
      key TEXT NOT NULL,
      attempt_count INTEGER DEFAULT 1,
      backoff_until INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    
    CREATE INDEX IF NOT EXISTS idx_rate_limits_key ON rate_limits(key);
    CREATE INDEX IF NOT EXISTS idx_rate_limits_backoff_until ON rate_limits(backoff_until);
  `);
  
  return db;
}

/**
 * Get database instance
 */
export function getDb() {
  if (!db) {
    initDb();
  }
  return db;
}

/**
 * Close database (for testing)
 */
export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

/**
 * Clean up expired sessions and challenges
 */
export function cleanupExpired() {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare('DELETE FROM challenges WHERE expires_at < ?').run(now);
  db.prepare('DELETE FROM rate_limits WHERE backoff_until < ?').run(now);
}
