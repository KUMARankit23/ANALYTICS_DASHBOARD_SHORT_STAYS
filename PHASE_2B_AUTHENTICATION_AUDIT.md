# Phase 2B Authentication & Architecture Audit

**Date:** December 3, 2026  
**Phase:** 2B React Dashboard Integration  
**Status:** Pre-Implementation Audit  
**Security Focus:** No TOKEN in frontend - MANDATORY

---

## Executive Summary

**Current State:**
- ✅ Phase 2A backend deployed (Google Apps Script with 3 read endpoints)
- ✅ React dashboard exists with mock data
- ❌ No Node.js backend proxy exists
- ❌ No authentication layer for frontend

**Required for Phase 2B:**
1. Create Node.js + Express backend proxy
2. Store Apps Script TOKEN in backend .env (NOT frontend)
3. Implement secure API routes that frontend calls
4. Frontend never sees the TOKEN
5. Backend validates all requests

---

## PART 1: Existing Architecture Analysis

### Current Google Apps Script (Phase 2A)

**Deployment URL:**
```
https://script.google.com/macros/s/REDACTED_DEPLOYMENT_ID/exec
```

**TOKEN (Currently in Apps Script Properties):**
```
REDACTED_TOKEN
```

**Available Endpoints:**
1. `GET /?action=properties&token=TOKEN`
   - Returns all 13 properties
2. `GET /?action=pricing&token=TOKEN&[filters]`
   - Returns pricing records with optional filters
3. `GET /?action=trends&token=TOKEN&property=X&site=Y`
   - Returns aggregated price trends

**Authentication Model:**
- TOKEN required in URL query parameter
- Simple string comparison against PropertiesService
- No session/JWT/bearer tokens
- No request signing

---

### Current React Dashboard (Phase 1)

**Location:** `dashboard/src/`

**Structure:**
```
src/
├─ services/sheetsApi.ts         (Currently returns MOCK data)
├─ pages/
│  ├─ Overview.tsx
│  ├─ PropertyPricing.tsx
│  ├─ PropertyManagement.tsx
│  ├─ HistoricalAnalytics.tsx
│  ├─ PricingIntelligence.tsx
│  ├─ CollectionLogs.tsx
│  └─ Settings.tsx
├─ types/
│  ├─ pricing.ts                  (PricingRecord, PropertyPricing)
│  └─ property.ts                 (Property interface)
└─ components/                    (UI components)
```

**Current Mock Data:**
- 4 sample records in sheetsApi.ts
- All have DEMO_PRICING prefix
- No real Google Sheets connection

**No Backend Server:**
- ❌ No Node.js/Express
- ❌ No .env file
- ❌ No authentication middleware
- ❌ No proxy routes

---

## PART 2: Security Requirements Analysis

### Mandatory Constraints

**❌ NEVER:**
1. Put Apps Script TOKEN in React code (checked at build time)
2. Store TOKEN in VITE environment variables (checked at runtime)
3. Send TOKEN from browser to frontend (network traffic)
4. Expose TOKEN in logs or error messages
5. Reuse compromised TOKEN (create new one after ANY exposure)

**✅ MUST HAVE:**
1. Node.js backend server
2. Backend stores TOKEN in .env (server-side only)
3. Frontend calls backend routes (not Apps Script directly)
4. Backend validates all requests internally
5. Backend adds its own auth layer (optional: API keys, JWT)

---

## PART 3: Proposed Architecture - Server-Side Proxy Pattern

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      Browser (React)                         │
│                                                              │
│  Pages:                                                      │
│  - Overview, PropertyPricing, Settings, etc.                │
│                                                              │
│  sheetsApi.ts:                                              │
│  - Calls: /api/properties                                   │
│  - Calls: /api/pricing                                      │
│  - Calls: /api/trends                                       │
│  - NO TOKEN EVER                                            │
└─────────────────────────────────────┬──────────────────────┘
                                      │
                HTTP (No Auth Needed)  │
                (Local Network Safe)   │
                                      ▼
┌─────────────────────────────────────────────────────────────┐
│          Node.js + Express Backend Proxy                    │
│                                                              │
│  Routes:                                                    │
│  GET  /api/properties                                      │
│  GET  /api/pricing                                         │
│  GET  /api/trends                                          │
│  POST /api/properties                                      │
│  PUT  /api/properties/:id                                  │
│                                                              │
│  Internally:                                                │
│  - Loads TOKEN from .env                                   │
│  - Calls: Apps Script + TOKEN                              │
│  - Transforms response                                      │
│  - Returns to React                                         │
│                                                              │
│  Security:                                                  │
│  - TOKEN never exposed in responses                         │
│  - Validates error handling                                 │
│  - No credentials in logs                                   │
└─────────────────────────────────────┬──────────────────────┘
                                      │
                HTTPS (Secure)        │
                                      ▼
┌─────────────────────────────────────────────────────────────┐
│      Google Apps Script Web App (Phase 2A)                 │
│                                                              │
│  Routes:                                                    │
│  GET  /?action=properties&token=TOKEN                       │
│  GET  /?action=pricing&token=TOKEN&[filters]               │
│  GET  /?action=trends&token=TOKEN&property=X&site=Y        │
│  POST /                                                     │
│                                                              │
│  Security:                                                  │
│  - Validates TOKEN from query param                         │
│  - Returns 401 if TOKEN invalid                             │
└─────────────────────────────────────┬──────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────┐
│           Google Sheets (Data Only)                         │
│                                                              │
│  Sheets:                                                    │
│  - Raw       (append-only pricing history)                 │
│  - Summary   (rolling snapshot by date/property)           │
│  - Property_Master (13 properties)                          │
└─────────────────────────────────────────────────────────────┘
```

### Why This Architecture?

**Benefits:**
1. ✅ TOKEN stays server-side (never exposed to browser)
2. ✅ React frontend is completely decoupled from Apps Script
3. ✅ Backend can add additional security layers (rate limiting, logging)
4. ✅ Easy to modify authentication later (OAuth, API keys, JWT)
5. ✅ Error responses can be sanitized (no sensitive data)
6. ✅ Can cache responses to reduce API calls
7. ✅ Single point of control for all Sheets access

---

## PART 4: Proposed Backend Implementation

### Technology Stack

**Backend Server:**
- Node.js (JavaScript runtime)
- Express.js (HTTP framework)
- fetch or axios (HTTP client)
- dotenv (environment variables)

**Directory Structure:**
```
backend/
├─ .env                          (TOKEN stored here - NOT in git)
├─ .env.example                  (Template, safe to commit)
├─ .gitignore                    (Add: .env, node_modules)
├─ package.json
├─ server.js                     (Express server)
├─ routes/
│  └─ api.js                     (API routes)
└─ middleware/
   └─ auth.js                    (Optional: request validation)
```

### .env Structure

**`.env` (DO NOT COMMIT):**
```
# Apps Script Integration
APPS_SCRIPT_URL=https://script.google.com/macros/s/REDACTED_DEPLOYMENT_ID/exec
APPS_SCRIPT_TOKEN=REDACTED_TOKEN

# Server Configuration
PORT=3001
NODE_ENV=development
```

**`.env.example` (COMMIT THIS):**
```
# Apps Script Integration
APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
APPS_SCRIPT_TOKEN=your-secret-token-here

# Server Configuration
PORT=3001
NODE_ENV=development
```

### Authentication Strategy

**Option A: No Auth (For Local Development)**
- Backend routes accessible to anyone on local network
- Good for: Testing, development
- Risk: Anyone on same network can access

**Option B: Simple API Key**
- Backend routes require `?key=development-key`
- Key different from Apps Script TOKEN
- Good for: Development, testing
- Risk: Key still visible in browser network tab

**Option C: Session Cookie (Recommended)**
- Frontend logs in with simple credential
- Backend sets httpOnly cookie
- Cookie sent automatically with requests
- Cookie NOT visible to JavaScript (httpOnly)
- Good for: Production
- Risk: Need session storage (Redis, database)

**For Phase 2B: Recommendation**
Use **Option B** (Simple API Key) for MVP. Easy to implement, good enough for first release.

---

## PART 5: API Routes Design

### Backend Routes (Node.js Express)

**Route 1: Get Properties**
```javascript
// File: backend/routes/api.js

app.get('/api/properties', (req, res) => {
  // 1. Load TOKEN from .env
  const token = process.env.APPS_SCRIPT_TOKEN;
  
  // 2. Call Apps Script
  const url = `${process.env.APPS_SCRIPT_URL}?action=properties&token=${token}`;
  const response = await fetch(url);
  const data = await response.json();
  
  // 3. Validate response
  if (!data.ok) {
    return res.status(500).json({ error: 'Failed to fetch properties' });
  }
  
  // 4. Return to React
  res.json(data.data);
});
```

**Route 2: Get Pricing (with filters)**
```javascript
app.get('/api/pricing', (req, res) => {
  const { property, city, site, fromDate, toDate } = req.query;
  
  const token = process.env.APPS_SCRIPT_TOKEN;
  
  // Build URL with filters
  const params = new URLSearchParams({
    action: 'pricing',
    token: token,
    ...(property && { property }),
    ...(city && { city }),
    ...(site && { site }),
    ...(fromDate && { from_date: fromDate }),
    ...(toDate && { to_date: toDate })
  });
  
  const url = `${process.env.APPS_SCRIPT_URL}?${params}`;
  const response = await fetch(url);
  const data = await response.json();
  
  res.json(data.data || []);
});
```

**Route 3: Get Trends**
```javascript
app.get('/api/trends', (req, res) => {
  const { property, site } = req.query;
  
  if (!property || !site) {
    return res.status(400).json({ error: 'property and site required' });
  }
  
  const token = process.env.APPS_SCRIPT_TOKEN;
  const url = `${process.env.APPS_SCRIPT_URL}?action=trends&token=${token}&property=${encodeURIComponent(property)}&site=${site}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  res.json(data.data || {});
});
```

### React Frontend Routes (No TOKEN)

**File: `dashboard/src/services/sheetsApi.ts`**

```typescript
const API_BASE = 'http://localhost:3001/api';  // Backend URL

export const sheetsApi = {
  async getPricingRecords(): Promise<PricingRecord[]> {
    const response = await fetch(`${API_BASE}/pricing`);
    return response.json();
  },

  async getProperties(): Promise<Property[]> {
    const response = await fetch(`${API_BASE}/properties`);
    return response.json();
  },

  async getPricingTrends(property: string, site: string) {
    const response = await fetch(
      `${API_BASE}/trends?property=${encodeURIComponent(property)}&site=${site}`
    );
    return response.json();
  }
};
```

**Key Point:** React never touches TOKEN or Apps Script URL directly.

---

## PART 6: Implementation Sequence

### Phase 2B Implementation Steps

**Step 1: Create Backend Project** (30 min)
- Create `backend/` folder
- Initialize Node.js project
- Install Express
- Create server.js
- Create .env and .env.example

**Step 2: Implement Backend Routes** (1 hour)
- Create /api/properties route
- Create /api/pricing route  
- Create /api/trends route
- Test each route locally
- Verify TOKEN works from backend

**Step 3: Connect React to Backend** (1 hour)
- Update sheetsApi.ts
- Remove mock data
- Replace with backend calls
- Update pages to use real data
- Remove DEMO labels

**Step 4: Add UI Features** (1 hour)
- Loading indicators
- Error states
- Empty states
- Refresh button
- Last updated timestamp

**Step 5: Test All Pages** (1 hour)
- Overview page
- Property Pricing page
- Property Management page
- Historical Analytics page
- Pricing Intelligence page
- Collection Logs page
- Settings page

**Step 6: Verification & Report** (30 min)
- Create implementation report
- Document TOKEN configuration
- Provide deployment guide

---

## PART 7: TOKEN Security - Critical

### Current TOKEN (Phase 2A)

**Current Value:**
```
REDACTED_TOKEN
```

**Current Location:**
- ✅ Stored in Google Apps Script Properties (server-side, secure)
- ❌ But NOT yet protected from exposure in Phase 2B

### New TOKEN Required for Phase 2B

**Why Generate New TOKEN?**
- Current TOKEN may be exposed during development
- Best practice: rotate after potential exposure
- Separates Phase 2A setup from Phase 2B secrets

**New TOKEN Generation:**

Use this command to generate a secure 32-character token:

```bash
# On Mac/Linux:
openssl rand -hex 16

# Result: a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6
```

**New TOKEN will be:**
```
[Will be generated by user - should be new, strong, different from Phase 2A]
```

### Configuration for Phase 2B

**Backend `.env` will have:**
```
APPS_SCRIPT_URL=https://script.google.com/macros/s/REDACTED_DEPLOYMENT_ID/exec
APPS_SCRIPT_TOKEN=[New TOKEN value - kept secure in .env]
```

**React Frontend will have:**
```
No TOKEN anywhere
No APPS_SCRIPT_URL
Only: http://localhost:3001/api
```

---

## PART 8: Pre-Implementation Checklist

Before starting Phase 2B implementation, confirm:

**Architecture Approval:**
- [ ] Server-side proxy pattern acceptable?
- [ ] Backend stores TOKEN in .env (not frontend)?
- [ ] API routes design looks good?

**Token Management:**
- [ ] Ready to generate new TOKEN for Phase 2B?
- [ ] Understand new TOKEN will replace current one?
- [ ] Will NOT be exposed in React code?

**Backward Compatibility:**
- [ ] Chrome extension will continue working (Phase 2A unchanged)?
- [ ] Raw sheet will remain untouched?
- [ ] Summary sheet will remain untouched?
- [ ] Extension captures will continue?

**Data Preservation:**
- [ ] Null prices will stay null?
- [ ] SOLD OUT stays as "YES"/"NO"?
- [ ] Original timestamps preserved?
- [ ] No historical records overwritten?

---

## Summary

**Current State:**
- ✅ Phase 2A backend deployed and tested
- ❌ No proxy authentication layer
- ❌ TOKEN will be exposed if not careful

**Required for Phase 2B:**
1. Create Node.js + Express backend
2. Store TOKEN in backend .env
3. Frontend calls backend (not Apps Script)
4. Implement 3 read-only API routes
5. Update React services

**Security Guarantee:**
- TOKEN never touches React code
- TOKEN never sent over frontend network calls
- TOKEN only used server-side internally
- New TOKEN generated for Phase 2B

**Next Step:**
- Do you approve this architecture?
- Ready to proceed with implementation?

---

**Status:** 🟡 Ready for Implementation (Awaiting Approval)

