/**
 * Auth Setup Script - Generate secure credentials
 * Run: npm run auth:setup
 * With --force to overwrite existing values
 */

import crypto from 'crypto';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const scrypt = promisify(crypto.scrypt);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const ENV_PATH = path.join(__dirname, '..', '.env');
const FORCE = process.argv.includes('--force');

// Hidden input prompt (no echo to terminal)
async function promptHidden(prompt) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true
  });

  return new Promise(resolve => {
    rl.question(prompt, { hideEchoBack: true, mask: '*' }, answer => {
      rl.close();
      resolve(answer);
    });
  });
}

// Regular input prompt
async function prompt(promptText) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise(resolve => {
    rl.question(promptText, answer => {
      rl.close();
      resolve(answer);
    });
  });
}

// Check if .env has existing values
function hasExistingValues() {
  if (!fs.existsSync(ENV_PATH)) {
    return false;
  }
  
  const content = fs.readFileSync(ENV_PATH, 'utf-8');
  const hasPhone = /^AUTH_PHONE=/m.test(content);
  const hasHash = /^AUTH_PASSWORD_HASH=/m.test(content);
  const hasSecret = /^AUTH_CHALLENGE_SECRET=/m.test(content);
  
  return hasPhone && hasHash && hasSecret;
}

// Generate scrypt hash with format: scrypt$N$r$p$salt$hash
async function generatePasswordHash(password) {
  const N = 16384; // 2^14
  const r = 8;
  const p = 1;
  const salt = crypto.randomBytes(16);
  
  const hash = await scrypt(password, salt, 64, { N, r, p });
  
  // Format: scrypt$N$r$p$salt$hash (all hex-encoded except N,r,p)
  const saltHex = salt.toString('hex');
  const hashHex = hash.toString('hex');
  
  return `scrypt$${N}$${r}$${p}$${saltHex}$${hashHex}`;
}

// Main setup
async function setup() {
  // Check for existing values
  if (hasExistingValues() && !FORCE) {
    console.error('❌ AUTH credentials already exist in .env');
    console.error('Use --force to overwrite: npm run auth:setup -- --force');
    process.exit(1);
  }

  console.log('\n=== Secure Auth Setup ===\n');
  
  // 1. Phone number
  const phone = await prompt('Phone number (E.164 format, e.g., +919876543210): ');
  
  if (!phone || !/^\+\d{1,15}$/.test(phone)) {
    console.error('❌ Invalid phone format. Must be E.164 format.');
    process.exit(1);
  }
  
  // 2. Password (hidden, twice)
  let password = '';
  let passwordConfirm = '';
  
  while (true) {
    password = await promptHidden('Password (min 12 chars, hidden): ');
    
    if (password.length < 12) {
      console.log('❌ Password must be at least 12 characters');
      continue;
    }
    
    passwordConfirm = await promptHidden('Confirm password (hidden): ');
    
    if (password !== passwordConfirm) {
      console.log('❌ Passwords do not match');
      continue;
    }
    
    break;
  }
  
  // 3. Generate hash
  console.log('\n⏳ Generating password hash (this may take a few seconds)...');
  const passwordHash = await generatePasswordHash(password);
  
  // 4. Generate challenge secret
  const challengeSecret = crypto.randomBytes(32).toString('hex');
  
  // 5. Build .env content
  let envContent = '';
  
  if (fs.existsSync(ENV_PATH)) {
    envContent = fs.readFileSync(ENV_PATH, 'utf-8');
  }
  
  // Update or add values
  const lines = envContent.split('\n');
  const newLines = [];
  let hasPhone = false;
  let hasHash = false;
  let hasSecret = false;
  
  for (const line of lines) {
    if (line.startsWith('AUTH_PHONE=')) {
      newLines.push(`AUTH_PHONE=${phone}`);
      hasPhone = true;
    } else if (line.startsWith('AUTH_PASSWORD_HASH=')) {
      newLines.push(`AUTH_PASSWORD_HASH=${passwordHash}`);
      hasHash = true;
    } else if (line.startsWith('AUTH_CHALLENGE_SECRET=')) {
      newLines.push(`AUTH_CHALLENGE_SECRET=${challengeSecret}`);
      hasSecret = true;
    } else if (line.trim()) {
      newLines.push(line);
    }
  }
  
  // Add missing values
  if (!hasPhone) newLines.push(`AUTH_PHONE=${phone}`);
  if (!hasHash) newLines.push(`AUTH_PASSWORD_HASH=${passwordHash}`);
  if (!hasSecret) newLines.push(`AUTH_CHALLENGE_SECRET=${challengeSecret}`);
  
  // Write .env
  fs.writeFileSync(ENV_PATH, newLines.join('\n') + '\n');
  
  console.log('done');
  process.exit(0);
}

setup().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
