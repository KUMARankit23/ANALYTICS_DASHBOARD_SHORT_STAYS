// Live checks - no test framework, just raw requests
(async () => {
  console.log("=== LIVE CHECKS (RAW REQUESTS) ===\n");
  
  const checks = [
    { name: 'GET /api/properties (no session)', method: 'GET', path: '/api/properties' },
    { name: 'GET /api/properties with Cookie: session_id=garbage', method: 'GET', path: '/api/properties', cookie: 'session_id=garbage-invalid-token' },
    { name: 'GET /API/properties (uppercase, no session)', method: 'GET', path: '/API/properties' },
    { name: 'GET /api/health (allowlisted)', method: 'GET', path: '/api/health' }
  ];
  
  for (const check of checks) {
    console.log(`--- ${check.name} ---`);
    try {
      const opts = {
        method: check.method,
        headers: { 'Content-Type': 'application/json' }
      };
      if (check.cookie) {
        opts.headers['Cookie'] = check.cookie;
      }
      
      const res = await fetch(`http://localhost:3001${check.path}`, opts);
      console.log(`Status: ${res.status}`);
      
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const body = await res.text();
        console.log(`Body: ${body.substring(0, 200)}${body.length > 200 ? '...' : ''}`);
      } else {
        const body = await res.text();
        console.log(`Body: ${body}`);
      }
    } catch (e) {
      console.log(`Error: ${e.message}`);
    }
    console.log("");
  }
  
  console.log("✅ Live checks complete");
  process.exit(0);
})();
