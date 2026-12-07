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
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import appsScriptProxy from './lib/appsScriptProxy.cjs';
import { authMiddleware } from './middleware/auth.js';

// Load environment variables from .env
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const { fetchAppsScriptData } = appsScriptProxy;

// ============================================================================
// CONFIGURATION
// ============================================================================

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
const APPS_SCRIPT_TOKEN = process.env.APPS_SCRIPT_TOKEN;
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN || 'http://localhost:5177')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const NODE_ENV = process.env.NODE_ENV || 'development';

// Validate critical environment variables
if (!APPS_SCRIPT_URL || !APPS_SCRIPT_TOKEN) {
  console.error('❌ ERROR: Missing required environment variables');
  console.error('   - APPS_SCRIPT_URL');
  console.error('   - APPS_SCRIPT_TOKEN');
  console.error('Please configure .env file with these values.');
  process.exit(1);
}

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
    callback(null, Boolean(origin && FRONTEND_ORIGINS.includes(origin)));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true  // Allow httpOnly cookies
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
// Allowlist: GET /api/health, POST /api/auth/login, POST /api/auth/verify
// Everything else returns 401
// Note: No cookie validation in Step 1 - just enforce allowlist (Step 2 adds session validation)

const requireAuth = (req, res, next) => {
  // Get originalUrl without query string (e.g., /api/properties from /api/properties?limit=10)
  const pathWithoutQuery = req.originalUrl.split('?')[0];
  
  // Exact METHOD + path matching for allowlist
  const allowlist = [
    { method: 'GET', path: '/api/health' },
    { method: 'POST', path: '/api/auth/login' },
    { method: 'POST', path: '/api/auth/verify' }
  ];
  
  const isAllowlisted = allowlist.some(rule => 
    rule.method === req.method && rule.path === pathWithoutQuery
  );
  
  if (isAllowlisted) {
    return next();
  }
  
  // All other /api routes are denied
  return res.status(401).json({
    error: 'Unauthorized',
    message: 'This endpoint requires authentication.'
  });
};

app.use('/api', requireAuth);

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
  res.json({
    ok: true,
    service: 'Housr Pricing Dashboard API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV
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

    // Build URL with proper encoding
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
import { pathToFileURL } from 'url';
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
