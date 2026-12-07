/**
 * Authentication Middleware
 * 
 * Strategy: Deny by default on /api mount.
 * Only allowlist: /api/health, /api/auth/login, /api/auth/verify
 * Everything else requires a valid session cookie.
 */

const ALLOWLIST = [
  '/api/health',
  '/api/auth/login',
  '/api/auth/verify'
];

/**
 * Middleware: Deny-by-default authentication
 * 
 * - Allowlisted routes pass through
 * - All other /api routes require a valid session
 * - Session is validated via httpOnly cookie
 * 
 * This middleware should be applied AFTER specific route handlers
 * so that allowlisted routes are handled first.
 */
export function authMiddleware(req, res, next) {
  const path = req.path;
  const fullPath = `/api${path}`;
  
  // Check if this route is allowlisted
  for (const allowlistedPath of ALLOWLIST) {
    if (fullPath === allowlistedPath) {
      // This route is allowlisted - should not reach here if routes are set up correctly
      // but as a safety check, allow it
      return next();
    }
  }
  
  // All other /api routes require authentication
  // Session ID comes from httpOnly cookie
  const sessionId = req.cookies?.session_id;
  
  if (!sessionId) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Session required. Please sign in.'
    });
  }
  
  // TODO: Validate session against database
  // For now, middleware just checks cookie exists
  // Full validation happens in Step 2
  
  next();
}
