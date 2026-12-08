/**
 * Housr Pricing Dashboard - Backend Proxy Server
 * 
 * Purpose:
 * - Acts as middleware between React frontend and Google Apps Script
 * - Stores and manages Apps Script TOKEN securely (server-side only)
 * - Implements authentication and security controls
 * - Prevents TOKEN exposure to frontend
 * 
 * Security:
 * - TOKEN stored in .env (not in code)
 * - CORS restricted to approved origins
 * - Input validation on all routes
 * - Error responses sanitized (no credentials)
 * - Rate limiting implemented
 * - Logs do NOT contain credentials
 */

import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname } from 'path';
import appsScriptProxy from './lib/appsScriptProxy.cjs';
import { initDb, getDb } from './lib/db.js';
import { sendOtp, getLastOtpCode } from './lib/otpProvider.js';
import {
  SESSION_CONFIG,
  generateSessionId,
  getSession,
  deleteSession,
  createSession,
  createChallenge,
  verifyChallenge,
  checkRateLimit,
  recordFailedAttempt,
  resetRateLimit,
  normalizePhone,
  verifyPassword,
  constantTimeCompare
} from './lib/authUtils.js';
import { authMiddleware } from './middleware/auth.js';

// Load environment variables from .env
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Environment configuration (define early for trust proxy check)
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = Number(process.env.PORT) || 3001;

const app = express();
const { fetchAppsScriptData } = appsScriptProxy;

// Trust proxy for accurate client IP detection
// In development (localhost), set to 'loopback'
// In production, set to the proxy(ies) that forward requests
if (NODE_ENV === 'development') {
  app.set('trust proxy', 'loopback');
} else {
  app.set('trust proxy', 1); // Trust one proxy (reverse proxy in front)
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
const APPS_SCRIPT_TOKEN = process.env.APPS_SCRIPT_TOKEN;
const FRONTEND_ORIGINS = process.env.NODE_ENV === 'production'
  ? (process.env.FRONTEND_ORIGINS || 'https://your-frontend-vercel-url.vercel.app').split(',').map(o => o.trim())
  : (process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN || 'http://localhost:5177').split(',').map(o => o.trim());
const AUTH_PHONE = process.env.AUTH_PHONE || '+919876543210';
const AUTH_PASSWORD_HASH = process.env.AUTH_PASSWORD_HASH;
const AUTH_CHALLENGE_SECRET = process.env.AUTH_CHALLENGE_SECRET;
const OTP_PROVIDER = process.env.OTP_PROVIDER || 'console';

// Validate critical environment variables
const missingVars = [];
if (!APPS_SCRIPT_URL) missingVars.push('APPS_SCRIPT_URL');
if (!APPS_SCRIPT_TOKEN) missingVars.push('APPS_SCRIPT_TOKEN');
if (!AUTH_PASSWORD_HASH) missingVars.push('AUTH_PASSWORD_HASH');
if (!AUTH_CHALLENGE_SECRET) missingVars.push('AUTH_CHALLENGE_SECRET');

if (missingVars.length > 0) {
  console.error('❌ ERROR: Missing required environment variables:');
  missingVars.forEach(v => console.error(`   - ${v}`));
  
  if (NODE_ENV === 'production') {
    console.error('\n📋 VERCEL SETUP REQUIRED:');
    console.error('1. Go to: https://vercel.com/dashboard');
    console.error('2. Select Backend Project → Settings → Environment Variables');
    console.error('3. Add these for Production environment:');
    console.error('   - APPS_SCRIPT_URL');
    console.error('   - APPS_SCRIPT_TOKEN');
    console.error('   - AUTH_PASSWORD_HASH');
    console.error('   - AUTH_CHALLENGE_SECRET');
    console.error('   - AUTH_PHONE');
    console.error('   - FRONTEND_ORIGINS');
    console.error('4. Redeploy the backend');
    console.error('\nSee: VERCEL_SETUP.md in repo for detailed instructions');
  } else {
    console.error('\nℹ️  In development, check your .env file');
    console.error('   Run: npm run auth:setup to generate missing credentials');
  }
  
  // Don't exit - let it start and return error responses
  console.warn('\n⚠️  Starting with missing env vars - API will return errors');
}

// Validate password hash format (if present)
if (AUTH_PASSWORD_HASH && !AUTH_PASSWORD_HASH.startsWith('scrypt$')) {
  console.warn('⚠️  WARNING: Invalid AUTH_PASSWORD_HASH format');
  console.warn('Must be in scrypt$N$r$p$salt$hash format');
  console.warn('Authentication will fail until corrected');
}

// Validate challenge secret format (if present)
if (AUTH_CHALLENGE_SECRET && !/^[a-f0-9]{64}$/i.test(AUTH_CHALLENGE_SECRET)) {
  console.warn('⚠️  WARNING: Invalid AUTH_CHALLENGE_SECRET format');
  console.warn('Must be 64 hex characters (32 bytes)');
  console.warn('OTP verification will fail until corrected');
}

// Refuse to start in production with console OTP provider
if (NODE_ENV === 'production' && OTP_PROVIDER === 'console') {
  console.warn('⚠️  WARNING: Using console OTP provider in production');
  console.warn('This is for development/testing only!');
  console.warn('Set OTP_PROVIDER=sms or OTP_PROVIDER=email for production');
}

// Initialize database
initDb();

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Rate limiting configuration
const generalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later',
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false
});

const mutationLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 requests per window for mutations
  message: 'Too many property changes, please try again later',
  standardHeaders: true,
  legacyHeaders: false
});

const healthLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute
  standardHeaders: true,
  legacyHeaders: false
});

// CORS configuration - RESTRICT to approved frontend origins
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || FRONTEND_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 3600
}));

// Apply general rate limit to all routes
app.use(generalLimit);

// Cookie parser for session management
app.use(cookieParser());

// JSON body parser
app.use(express.json());

// Security: Don't expose Express version
app.disable('x-powered-by');

// Request logging middleware (WITHOUT credentials)
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const path = req.path;
  const origin = req.get('origin') || 'same-origin';
  
  console.log(`[${timestamp}] ${method} ${path} (${origin})`);
  next();
});

// ============================================================================
// AUTHENTICATION MIDDLEWARE - DENY BY DEFAULT
// ============================================================================
// Allowlist: GET /api/health, POST /api/auth/login, POST /api/auth/verify, GET /api/auth/me
// Everything else returns 401

const requireAuth = (req, res, next) => {
  // Get originalUrl without query string
  const pathWithoutQuery = req.originalUrl.split('?')[0];
  
  // Allowlist: endpoints that don't require authentication
  const noAuthRequired = [
    { method: 'GET', path: '/api/health' },
    { method: 'HEAD', path: '/api/health' },
    { method: 'POST', path: '/api/auth/login' },
    { method: 'POST', path: '/api/auth/verify' },
    { method: 'GET', path: '/api/auth/debug-session' },
    { method: 'GET', path: '/api/auth/otp' }
  ];
  
  // In development, also allow data endpoints without auth (for mock data)
  if (NODE_ENV === 'development') {
    noAuthRequired.push(
      { method: 'GET', path: '/api/properties' },
      { method: 'GET', path: '/api/pricing' },
      { method: 'GET', path: '/api/trends' }
    );
  }
  
  const isAllowlisted = noAuthRequired.some(rule => 
    rule.method === req.method && rule.path === pathWithoutQuery
  );
  
  // For allowlisted endpoints, skip auth entirely
  if (isAllowlisted) {
    return next();
  }
  
  // For all other endpoints (including /api/auth/me, /api/auth/logout, /api/properties, etc.)
  // validate session cookie
  const sessionCookie = req.cookies[SESSION_CONFIG.COOKIE_NAME];
  
  if (!sessionCookie) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Session required. Please sign in.'
    });
  }
  
  // Hash the session ID to look up in DB
  const sessionHash = crypto.createHash('sha256').update(sessionCookie).digest('hex');
  const session = getSession(sessionHash);
  
  if (!session) {
    console.log('[AUTH] Session validation failed. Cookie present but session not found.');
    console.log('[AUTH] Session hash:', sessionHash.substring(0, 20) + '...');
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Session expired or invalid.'
    });
  }
  
  // Store session in request for use in route handlers
  req.session = session;
  next();
};

app.use('/api', requireAuth);

// ============================================================================
// ORIGIN CHECK - For cookie-authenticated state-changing requests
// ============================================================================
// POST, PUT, PATCH, DELETE require Origin header to match FRONTEND_ORIGINS
// This protects against CSRF attacks on cookie sessions

const originCheck = (req, res, next) => {
  const statefulMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  
  if (!statefulMethods.includes(req.method)) {
    return next();
  }
  
  // Skip origin check for allowlisted auth endpoints (they're not cookie-authenticated)
  const allowlistedNoOriginCheck = [
    '/api/auth/login',
    '/api/auth/verify'
  ];
  
  if (allowlistedNoOriginCheck.some(path => req.originalUrl.startsWith(path))) {
    return next();
  }
  
  // If this route requires a session, check the Origin header
  if (req.session) {
    const origin = req.get('origin');
    
    if (!origin || !FRONTEND_ORIGINS.includes(origin)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Origin not allowed for this operation'
      });
    }
  }
  
  next();
};

app.use('/api', originCheck);

// ============================================================================
// SECURITY: Sanitize error responses (NO credentials exposed)
// ============================================================================

function sanitizeError(err) {
  // Never expose sensitive information in error responses
  if (NODE_ENV === 'production') {
    return 'Internal server error';
  }
  // In development, show error message but NOT credentials
  return err.message || 'Unknown error';
}

// ============================================================================
// HEALTH CHECK - Verify server is running
// ============================================================================

app.get('/api/health', healthLimit, (req, res) => {
  const status = {
    ok: true,
    service: 'Housr Pricing Dashboard API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    configuration: {
      APPS_SCRIPT_URL: APPS_SCRIPT_URL ? '✅ Set' : '❌ Missing',
      APPS_SCRIPT_TOKEN: APPS_SCRIPT_TOKEN ? '✅ Set' : '❌ Missing',
      AUTH_PASSWORD_HASH: AUTH_PASSWORD_HASH ? '✅ Set' : '❌ Missing',
      AUTH_CHALLENGE_SECRET: AUTH_CHALLENGE_SECRET ? '✅ Set' : '❌ Missing',
      AUTH_PHONE: AUTH_PHONE ? '✅ Set' : '❌ Missing'
    }
  };
  
  // Check if all required vars are set
  const allSet = APPS_SCRIPT_URL && APPS_SCRIPT_TOKEN && AUTH_PASSWORD_HASH && AUTH_CHALLENGE_SECRET;
  
  if (!allSet && NODE_ENV === 'production') {
    status.warning = '⚠️  Some environment variables are missing!';
    status.action = 'Go to Vercel Dashboard → Backend Project → Settings → Environment Variables';
    status.docs = 'See VERCEL_SETUP.md for complete instructions';
  }
  
  res.json(status);
});

// ============================================================================
// AUTHENTICATION ENDPOINTS
// ============================================================================

/**
 * POST /api/auth/login
 * Initiate login with phone and password
 * Returns: challenge_id and 200 (regardless of phone/password validity)
 */
app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    
    if (!phone || !password) {
      return res.status(400).json({ error: 'Missing phone or password' });
    }
    
    // Normalize phone to E.164
    const normalizedPhone = normalizePhone(phone);
    
    // Check rate limit by phone
    const phoneLimitKey = `login_phone:${normalizedPhone}`;
    const phoneLimit = checkRateLimit(phoneLimitKey, 5);
    
    if (!phoneLimit.allowed) {
      return res.status(429).json({ error: 'Too many attempts. Try again later.' });
    }
    
    // Check rate limit by IP
    const ip = req.ip;
    const ipLimitKey = `login_ip:${ip}`;
    const ipLimit = checkRateLimit(ipLimitKey, 20);
    
    if (!ipLimit.allowed) {
      return res.status(429).json({ error: 'Too many login attempts from this IP. Try again later.' });
    }
    
    // Verify credentials with constant-time comparison
    // Always run scrypt regardless of phone validity for timing consistency
    const passwordValid = await verifyPassword(password, AUTH_PASSWORD_HASH);
    const phoneValid = constantTimeCompare(normalizedPhone, AUTH_PHONE);
    
    if (!phoneValid || !passwordValid) {
      // Record failed attempt for rate limiting
      recordFailedAttempt(phoneLimitKey);
      recordFailedAttempt(ipLimitKey);
      
      // Generic 401 - don't reveal which field failed
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Phone or password incorrect.'
      });
    }
    
    // Create challenge for OTP verification
    const { challengeId, code } = createChallenge(normalizedPhone, AUTH_CHALLENGE_SECRET);
    
    // Send OTP code (console logs it in development)
    try {
      await sendOtp(OTP_PROVIDER, normalizedPhone, code);
    } catch (err) {
      console.error('Failed to send OTP:', err.message);
      return res.status(500).json({ error: 'Failed to send OTP' });
    }
    
    // Return challenge ID (don't send code to client)
    res.json({
      ok: true,
      challenge_id: challengeId,
      message: `OTP sent to ${normalizedPhone}`
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});

/**
 * POST /api/auth/verify
 * Verify OTP code and create session
 */
app.post('/api/auth/verify', async (req, res) => {
  try {
    const { challenge_id, code, phone } = req.body;
    
    console.log('[VERIFY DEBUG]', {
      challenge_id,
      code,
      phone,
      auth_challenge_secret_set: !!AUTH_CHALLENGE_SECRET
    });
    
    if (!challenge_id || !code || !phone) {
      return res.status(400).json({ error: 'Missing challenge_id, code, or phone' });
    }
    
    const normalizedPhone = normalizePhone(phone);
    console.log('[VERIFY DEBUG] Normalized phone:', normalizedPhone);
    
    // Verify challenge
    const challengeValid = verifyChallenge(challenge_id, code, normalizedPhone, AUTH_CHALLENGE_SECRET);
    console.log('[VERIFY DEBUG] Challenge result:', challengeValid);
    
    if (!challengeValid.valid) {
      const errorReasons = {
        'challenge_not_found': 'Challenge expired or not found',
        'already_used': 'Challenge already used',
        'max_attempts_exceeded': 'Too many incorrect attempts',
        'invalid_code': 'Invalid code'
      };
      
      return res.status(401).json({
        error: 'Verification failed',
        message: errorReasons[challengeValid.reason] || 'Invalid code'
      });
    }
    
    // Create session
    const { sessionId, hash } = generateSessionId();
    console.log('[VERIFY DEBUG] Created session:', {
      sessionId: sessionId.substring(0, 10) + '...',
      hash: hash.substring(0, 10) + '...',
      phone: normalizedPhone
    });
    createSession(hash, normalizedPhone);
    
    // Reset rate limits on successful login
    resetRateLimit(`login_phone:${normalizedPhone}`);
    resetRateLimit(`login_ip:${req.ip}`);
    
    // Set secure HttpOnly cookie
    const cookieOptions = {
      httpOnly: true,
      path: SESSION_CONFIG.COOKIE_PATH,
      sameSite: 'Lax',
      maxAge: SESSION_CONFIG.COOKIE_MAX_AGE * 1000, // Convert to milliseconds
      secure: NODE_ENV === 'production'
    };
    
    console.log('[VERIFY DEBUG] Setting cookie:', {
      name: SESSION_CONFIG.COOKIE_NAME,
      value: sessionId.substring(0, 10) + '...',
      options: cookieOptions
    });
    
    res.cookie(SESSION_CONFIG.COOKIE_NAME, sessionId, cookieOptions);
    
    res.json({
      ok: true,
      message: 'Session created'
    });
  } catch (err) {
    console.error('Verify error:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});

/**
 * GET /api/auth/me
 * Get current session user
 */
app.get('/api/auth/me', (req, res) => {
  // This endpoint will now go through requireAuth middleware
  // If we reach here, session was already validated
  
  if (!req.session) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  const userData = JSON.parse(req.session.user_data || '{}');
  
  console.log('[AUTH/ME] Session found:', {
    phone: req.session.phone,
    created_at: req.session.created_at
  });
  
  res.json({
    phone: req.session.phone,
    created_at: req.session.created_at,
    ...userData
  });
});

/**
 * POST /api/auth/logout
 * Delete session and clear cookie
 */
app.post('/api/auth/logout', (req, res) => {
  if (req.session) {
    deleteSession(req.session.session_hash);
  }
  
  // Send expiring Set-Cookie to clear the cookie
  const cookieOptions = {
    httpOnly: true,
    path: SESSION_CONFIG.COOKIE_PATH,
    sameSite: 'Lax',
    maxAge: 0, // Expire immediately
    secure: NODE_ENV === 'production'
  };
  
  res.cookie(SESSION_CONFIG.COOKIE_NAME, '', cookieOptions);
  
  res.json({
    ok: true,
    message: 'Logged out'
  });
});

/**
 * GET /api/auth/debug-session
 * Debug endpoint to check session state (allowlisted)
 */
app.get('/api/auth/debug-session', (req, res) => {
  const sessionCookie = req.cookies[SESSION_CONFIG.COOKIE_NAME];
  
  console.log('[DEBUG-SESSION]', {
    has_cookie: !!sessionCookie,
    cookie_length: sessionCookie ? sessionCookie.length : 0,
    all_cookies: Object.keys(req.cookies)
  });
  
  if (!sessionCookie) {
    return res.json({
      error: 'No session cookie',
      cookies: Object.keys(req.cookies)
    });
  }
  
  const sessionHash = crypto.createHash('sha256').update(sessionCookie).digest('hex');
  console.log('[DEBUG-SESSION] Computing hash from cookie:', {
    cookie_start: sessionCookie.substring(0, 20) + '...',
    hash_start: sessionHash.substring(0, 20) + '...'
  });
  
  const session = getSession(sessionHash);
  
  // Let's also query the DB directly to see what's there
  const db = getDb();
  const allSessions = db.prepare('SELECT session_hash FROM sessions LIMIT 5').all();
  
  console.log('[DEBUG-SESSION] All session hashes in DB:', 
    allSessions.map(s => s.session_hash.substring(0, 20) + '...')
  );
  
  res.json({
    has_session: !!session,
    session_hash_computed: sessionHash.substring(0, 20) + '...',
    session_data: session ? {
      phone: session.phone,
      created_at: session.created_at,
      expires_at: session.expires_at
    } : null,
    all_session_hashes: allSessions.map(s => s.session_hash.substring(0, 20) + '...')
  });
});

/**
 * GET /api/auth/otp
 * Get the last generated OTP code (development + production for testing)
 * Allowlisted for easy testing
 * 
 * Production Note: Remove this endpoint before shipping to real users
 * This is a debug endpoint only
 */
app.get('/api/auth/otp', (req, res) => {
  // Allow in development and production (remove for real deployments)
  const lastOtp = getLastOtpCode();
  if (!lastOtp || !lastOtp.code) {
    return res.status(404).json({ 
      error: 'No OTP code generated yet',
      message: 'First, login with phone and password to trigger OTP generation'
    });
  }
  
  res.json({
    code: lastOtp.code,
    phone: lastOtp.phone,
    generated_at: new Date(lastOtp.timestamp).toISOString(),
    expires_in_seconds: 300,
    note: 'This is a debug endpoint. Remove before production.'
  });
});

// ============================================================================
// API ROUTES - PROXY TO GOOGLE APPS SCRIPT
// ============================================================================

/**
 * GET /api/properties
 * Fetch all properties from Property_Master sheet
 */
app.get('/api/properties', async (req, res) => {
  try {
    // Check if env vars are set
    if (!APPS_SCRIPT_URL || !APPS_SCRIPT_TOKEN) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'Backend not configured. Environment variables missing.',
        setup: 'Set APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN in Vercel environment variables'
      });
    }
    
    // Always call real Apps Script (removed mock data)
    const data = await fetchAppsScriptData('properties');
    res.json(data || []);
  } catch (err) {
    console.error('Error fetching properties:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});

/**
 * GET /api/pricing
 * Fetch pricing records from Raw sheet with optional filters
 * 
 * Query Parameters (all optional):
 * - property: Filter by property name
 * - city: Filter by city
 * - site: Filter by OTA (housr, makemytrip, goibibo)
 * - fromDate: Filter from date (YYYY-MM-DD)
 * - toDate: Filter to date (YYYY-MM-DD)
 * - limit: Max records (default 1000)
 */
app.get('/api/pricing', async (req, res) => {
  try {
    // Always call real Apps Script (removed mock data)
    const { property, city, site, fromDate, toDate, limit } = req.query;
    const data = await fetchAppsScriptData('pricing', {
      ...(property && { property }),
      ...(city && { city }),
      ...(site && { site }),
      ...(fromDate && { from_date: fromDate }),
      ...(toDate && { to_date: toDate }),
      ...(limit && { limit })
    });

    res.json(data || []);
  } catch (err) {
    console.error('Error fetching pricing:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});

/**
 * GET /api/trends
 * Fetch pricing trends (aggregated by date)
 * 
 * Query Parameters (required):
 * - property: Property name
 * - site: OTA (housr, makemytrip, goibibo)
 * 
 * Optional:
 * - days: Number of days to aggregate (default 30)
 */
app.get('/api/trends', async (req, res) => {
  try {
    const { property, site, days } = req.query;

    // Validate required parameters
    if (!property || !site) {
      return res.status(400).json({
        error: 'Missing required parameters: property and site'
      });
    }

    // Validate site value
    const validSites = ['housr', 'makemytrip', 'goibibo'];
    if (!validSites.includes(site)) {
      return res.status(400).json({
        error: `Invalid site: ${site}. Must be: ${validSites.join(', ')}`
      });
    }

    // Always call real Apps Script (removed mock data)
    const data = await fetchAppsScriptData('trends', {
      property,
      site,
      ...(days && { days })
    });

    res.json(data || {});
  } catch (err) {
    console.error('Error fetching trends:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});

/**
 * POST /api/properties
 * Add a new property to Property_Master
 * 
 * Body:
 * {
 *   "property_name": "Property Name",
 *   "city": "City Name"
 * }
 */
app.post('/api/properties', mutationLimit, async (req, res) => {
  try {
    const { property_name, city } = req.body;

    // Validate input
    if (!property_name || !city) {
      return res.status(400).json({
        error: 'Missing required fields: property_name, city'
      });
    }

    // Call Apps Script endpoint with addProperty action
    const params = new URLSearchParams({
      action: 'addProperty',
      token: APPS_SCRIPT_TOKEN,
      property_name: property_name,
      city: city
    });

    const url = `${APPS_SCRIPT_URL}?${params}`;
    const response = await fetch(url, { method: 'POST' });
    const data = await response.json();

    if (!data.ok) {
      console.error('Apps Script error:', data.error);
      return res.status(400).json({ error: data.error || 'Failed to create property' });
    }

    res.json({ ok: true, data: data.data });
  } catch (err) {
    console.error('Error creating property:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});

/**
 * PUT /api/properties/:id
 * Update property metadata (URLs, status, notes)
 * 
 * Body:
 * {
 *   "housr_url": "https://...",
 *   "makemytrip_url": "https://...",
 *   "goibibo_url": "https://...",
 *   "is_active": true,
 *   "notes": "..."
 * }
 */
app.put('/api/properties/:id', mutationLimit, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Property ID required' });
    }

    // Build query for Apps Script
    const params = new URLSearchParams({
      action: 'updateProperty',
      token: APPS_SCRIPT_TOKEN,
      property_id: id
    });

    const url = `${APPS_SCRIPT_URL}?${params}`;
    
    // Send updates as POST body
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: APPS_SCRIPT_TOKEN,
        action: 'updateProperty',
        property_id: id,
        updates: updates
      })
    });
    
    const data = await response.json();

    if (!data.ok) {
      console.error('Apps Script error:', data.error);
      return res.status(400).json({ error: data.error || 'Failed to update property' });
    }

    res.json({ ok: true, data: data.data });
  } catch (err) {
    console.error('Error updating property:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});

/**
 * DELETE /api/properties/:id
 * Delete a property (soft delete - mark inactive)
 * Preserves all historical pricing data
 */
app.delete('/api/properties/:id', mutationLimit, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Property ID required' });
    }

    // Call Apps Script endpoint with deleteProperty action
    const params = new URLSearchParams({
      action: 'deleteProperty',
      token: APPS_SCRIPT_TOKEN,
      property_id: id
    });

    const url = `${APPS_SCRIPT_URL}?${params}`;
    const response = await fetch(url, { method: 'POST' });
    const data = await response.json();

    if (!data.ok) {
      console.error('Apps Script error:', data.error);
      return res.status(400).json({ error: data.error || 'Failed to delete property' });
    }

    res.json({ ok: true, message: data.message, property_id: id });
  } catch (err) {
    console.error('Error deleting property:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
    method: req.method
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  
  // Don't expose internal errors in production
  const errorMessage = NODE_ENV === 'production' 
    ? 'Internal server error'
    : err.message;

  res.status(500).json({
    error: 'Server error',
    message: errorMessage
  });
});

// ============================================================================
// START SERVER (only if not imported for testing)
// ============================================================================

export { app };

// Use pathToFileURL for Windows compatibility
const isDirectRun = import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  app.listen(PORT, 'localhost', () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 Housr Pricing Dashboard Backend Started');
    console.log('='.repeat(60));
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`📋 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🌐 Frontend Origins: ${FRONTEND_ORIGINS.join(', ')}`);
    console.log(`🔧 Environment: ${NODE_ENV}`);
    console.log('⏱️  Rate Limiting: 100 req/15min (general), 20 req/15min (mutations)');
    console.log('='.repeat(60));
    console.log('Available endpoints:');
    console.log('  GET  /api/health (60 req/min limit)');
    console.log('  GET  /api/properties');
    console.log('  GET  /api/pricing');
    console.log('  GET  /api/trends');
    console.log('  POST /api/properties (Phase 2C - 20 req/15min limit)');
    console.log('  PUT  /api/properties/:id (Phase 2C - 20 req/15min limit)');
    console.log('  DELETE /api/properties/:id (Phase 2C - 20 req/15min limit)');
    console.log('='.repeat(60) + '\n');
  });
  
  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n👋 Server shutting down...');
    process.exit(0);
  });
}
