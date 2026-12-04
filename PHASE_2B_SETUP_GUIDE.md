# Phase 2B Setup & Deployment Guide

**Status:** ✅ Implementation Complete  
**Phase:** 2B React Dashboard Integration  
**Date:** December 3, 2026

---

## Overview

Phase 2B implements a secure server-side proxy between React frontend and Google Apps Script:

```
React (No TOKEN)
  ↓
Node.js Backend (Stores TOKEN in .env)
  ↓
Google Apps Script (Validates TOKEN)
  ↓
Google Sheets
```

---

## What Was Implemented

### 1. Backend Server (`backend/` directory)

**Files Created:**
- `backend/server.js` - Express server with 6 routes
- `backend/package.json` - Node.js dependencies
- `backend/.env.example` - Template for secrets (commit to git)
- `backend/.gitignore` - Prevent .env from being committed
- `backend/README.md` - Complete backend documentation

**Features:**
- ✅ Secure credential storage (TOKEN in .env)
- ✅ CORS restricted to frontend origin
- ✅ Input validation on all routes
- ✅ Sanitized error responses
- ✅ No credentials in logs
- ✅ 6 API routes (health, properties, pricing, trends, POST/PUT stubs)

### 2. React Frontend Service (`dashboard/src/services/sheetsApi.ts`)

**Updated:**
- Removed all DEMO data
- Updated to call backend routes instead of mock data
- Proper error handling
- Data transformation (snake_case → camelCase)
- Comments explaining data flow

**Key Change:**
```typescript
// OLD: Called mock data
return DEMO_PRICING;

// NEW: Calls backend proxy
const response = await fetch('http://localhost:3001/api/pricing');
return response.json();
```

---

## Setup Instructions

### STEP 1: Generate New TOKEN (Critical Security)

You must generate a NEW TOKEN for Phase 2B (different from Phase 2A).

**On Mac/Linux:**
```bash
openssl rand -hex 16
# Output: a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6
```

**On Windows:**
```bash
# Option 1: Use online generator: https://generate-random.org/ (hex, 32 chars)
# Option 2: Use PowerShell:
$bytes = [System.Random]::new().NextBytes(16); ([System.BitConverter]::ToString($bytes) -replace '-','').ToLower()
```

**Save this new TOKEN:**
```
NEW_TOKEN_FOR_PHASE_2B: ___________________________
```

### STEP 2: Update Google Apps Script Properties

The TOKEN in Google Apps Script Properties must be changed to the new one:

1. Open Google Apps Script editor
2. Click: **Project Settings** → **Script Properties**
3. Update:
   - **Key:** `TOKEN`
   - **Value:** [Your new token from STEP 1]
4. Click: **Save Script Project**

**Note:** This is DIFFERENT from the Phase 2A TOKEN. After this change:
- ✅ Phase 2A Chrome extension still works (uses same Apps Script)
- ✅ Phase 2B backend works (uses new TOKEN from .env)

### STEP 3: Install Backend Dependencies

```bash
cd backend
npm install
```

### STEP 4: Configure Backend .env

```bash
# Copy template
cp .env.example .env

# Edit .env with your values:
```

**File: `backend/.env`**

```bash
# Apps Script Integration
APPS_SCRIPT_URL=https://script.google.com/macros/s/REDACTED_DEPLOYMENT_ID/exec
APPS_SCRIPT_TOKEN=[Your new token from STEP 1]

# Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:5176
```

**CRITICAL:** Do NOT commit .env to git. Git will ignore it because of .gitignore.

### STEP 5: Test Backend Server

```bash
# Start backend in development mode
npm run dev

# Expected output:
# 🚀 Housr Pricing Dashboard Backend Started
# 📍 Server: http://localhost:3001
# [Ready for requests]
```

**Keep this terminal open and running.**

### STEP 6: Test Backend Routes

Open a new terminal and test:

```bash
# Health check
curl http://localhost:3001/api/health

# Get properties
curl http://localhost:3001/api/properties

# Get pricing
curl "http://localhost:3001/api/pricing?property=Housr%20Q%20City"

# Get trends
curl "http://localhost:3001/api/trends?property=Housr%20Q%20City&site=housr"
```

**Expected:** JSON responses with real data from Google Sheets

**If failing:**
- Check .env configuration
- Verify new TOKEN is set in Google Apps Script
- Check server logs for errors

### STEP 7: Start React Dashboard

In a NEW terminal:

```bash
cd dashboard
npm run dev

# Expected: http://localhost:5176/
```

**Leave this terminal running.**

### STEP 8: Verify Dashboard Connections

Open browser: `http://localhost:5176/`

Navigate to each page and verify real data is loading:

**Expected Results:**

| Page | Expected Data |
|------|----------------|
| Overview | Real pricing records, trends |
| Property Pricing | Real prices from all 3 OTAs |
| Property Management | List of 13 properties |
| Historical Analytics | Real historical data, trends |
| Pricing Intelligence | Insights based on real data |
| Collection Logs | Records from Raw sheet |
| Settings | Property URLs (can edit in Phase 2C) |

**If NOT seeing real data:**
- Check browser console for errors (F12)
- Check backend server logs
- Verify backend is running on port 3001
- Verify React is configured to call backend

---

## Verification Checklist

### Backend

- [ ] Backend server starts without errors
- [ ] Health check returns `{"ok":true}`
- [ ] /api/properties returns 13 items
- [ ] /api/pricing returns pricing records
- [ ] /api/trends returns trend data
- [ ] No TOKEN is exposed in responses
- [ ] Error responses are sanitized
- [ ] .env file is NOT committed

### React Frontend

- [ ] Dashboard loads without errors
- [ ] All 7 pages render correctly
- [ ] Real pricing data is displayed
- [ ] No "DEMO" labels visible
- [ ] Filters work (property, city, date)
- [ ] Charts show real data
- [ ] Loading states appear while fetching
- [ ] Error states show if data fetch fails

### Data Integrity

- [ ] Null prices stay null (not 0)
- [ ] SOLD OUT stays as "YES"/"NO"
- [ ] Timestamps are preserved
- [ ] Extension still captures (backward compatible)
- [ ] Raw sheet untouched
- [ ] Summary sheet untouched

### Security

- [ ] TOKEN in .env, NOT in React code
- [ ] TOKEN NOT visible in browser network tab
- [ ] TOKEN NOT in error messages
- [ ] TOKEN NOT in console logs
- [ ] CORS properly restricted
- [ ] Frontend origin matches FRONTEND_ORIGIN in .env

---

## Common Issues & Fixes

### "Cannot connect to backend"

**Symptom:** Dashboard won't load data, console shows connection refused

**Fix:**
1. Verify backend is running: `npm run dev` in backend folder
2. Check port 3001 is free: `lsof -i :3001` (Mac/Linux)
3. Verify FRONTEND_ORIGIN in .env matches React URL

### "Apps Script returns 401"

**Symptom:** Backend error "Invalid or missing token"

**Fix:**
1. New TOKEN in .env must match TOKEN in Google Apps Script Properties
2. Verify you updated Google Apps Script Properties with new TOKEN
3. Restart backend: `npm run dev`

### "CORS error"

**Symptom:** Browser console shows "CORS blocked this request"

**Fix:**
1. FRONTEND_ORIGIN in .env must match React URL exactly
2. Default is `http://localhost:5176` for Vite
3. If using different port, update .env
4. Restart backend after changing .env

### "Dashboard shows no data"

**Symptom:** Dashboard loads but all pages are empty

**Fix:**
1. Check browser console (F12) for errors
2. Check backend logs for errors
3. Test backend directly: `curl http://localhost:3001/api/properties`
4. Verify Google Sheet has data in Raw sheet
5. Verify new TOKEN is working

### "Build fails: 'Cannot find module'"

**Symptom:** `npm run build` shows module not found errors

**Fix:**
```bash
cd dashboard
npm install
npm run build
```

---

## Production Deployment

### Before Going Live

**Checklist:**
1. [ ] Generate production-strength TOKEN
2. [ ] Set TOKEN in Google Apps Script Properties
3. [ ] Configure backend .env on production server
4. [ ] Set NODE_ENV=production
5. [ ] Run production build: `npm run build` (dashboard)
6. [ ] Run production server: `npm start` (backend)
7. [ ] Test all endpoints with real data
8. [ ] Verify no credentials in logs
9. [ ] Enable HTTPS on backend
10. [ ] Restrict CORS to production frontend origin

### Deployment Steps

```bash
# Backend
cd backend
npm install
# Configure .env on production server
NODE_ENV=production npm start

# Frontend (Vite)
cd dashboard
npm run build
# Deploy dist/ folder to web server
```

---

## Security Reminders

**🔒 Critical Security Points:**

1. **TOKEN Management:**
   - ✅ Generate new TOKEN for Phase 2B
   - ✅ Store in backend .env only
   - ❌ Never commit .env to git
   - ❌ Never expose TOKEN in React code
   - ❌ Never log TOKEN

2. **Environment Variables:**
   - ✅ APPS_SCRIPT_URL in .env
   - ✅ APPS_SCRIPT_TOKEN in .env
   - ❌ NOT in VITE environment variables
   - ❌ NOT in React code

3. **Error Handling:**
   - ✅ Sanitize error responses
   - ✅ No credentials in error messages
   - ❌ Don't expose internal paths
   - ❌ Don't expose system information

4. **CORS:**
   - ✅ Restrict to approved origins
   - ✅ Set FRONTEND_ORIGIN in .env
   - ❌ Don't allow `*` in production

---

## Next Steps

### Phase 2B Complete When:

- ✅ Backend server running and responding
- ✅ All 6 routes working
- ✅ React dashboard showing real data
- ✅ All 7 pages displaying correctly
- ✅ No TOKEN exposure
- ✅ Chrome extension still works
- ✅ All data integrity checks pass

### Phase 2C (URL Management):

After Phase 2B is verified:
- Implement POST /api/properties (create)
- Implement PUT /api/properties/:id (update URLs)
- Settings page form binding
- Save URLs to Property_Master

---

## Support

For issues:

1. **Check backend logs:** Terminal where `npm run dev` runs
2. **Check browser console:** F12 → Console tab
3. **Check network tab:** F12 → Network tab (verify requests to localhost:3001)
4. **Test endpoints directly:** Use curl or Postman
5. **Verify configuration:** Check .env file values

---

**Status:** ✅ Setup Complete - Ready to Test

