# Phase 2B Testing Guide

**Last Updated**: December 3, 2026  
**Status**: Ready for manual dashboard testing  

---

## Quick Start: Run Dashboard

**Current Issue**: Vite process lock (port 5174)  
**Solution**: Use bypass-lock flag

```bash
cd dashboard
npm run dev -- --bypass-lock
# Dashboard will start on http://localhost:5176 (new port)
```

**Backend (Already Running)**:
- Port: 3001
- Health: http://localhost:3001/api/health

---

## Manual Testing Checklist

### 1. Dashboard Pages - Real Data Verification

#### Page: Overview
- [ ] Real properties load from API
- [ ] Pricing metrics display (avg, min, max)
- [ ] No DEMO text or placeholder data visible
- [ ] Loading state appears on first load
- [ ] All KPI cards populated

**Expected Data**:
- 14 properties (note: includes 10 invented properties - see reconciliation report)
- 63 pricing records
- Mixed OTAs (housr primary)

#### Page: Property Pricing
- [ ] Table shows all properties with current pricing
- [ ] Columns: Property, City, Housr Price, MMT Price, Goibibo Price
- [ ] Prices match API /pricing endpoint responses
- [ ] "SOLD OUT" status displays correctly for sold_out="YES" records
- [ ] Loading spinner visible on initial load
- [ ] Error message if API fails

**Expected Data Structure**:
```json
{
  "property": "Housr Q City",
  "city": "Hyderabad",
  "checkin": "2026-12-03",
  "housr": {
    "final": 1155,
    "status": "available"
  }
}
```

#### Page: Property Management
- [ ] All 14 properties listed in table
- [ ] URL fields visible but empty (by design)
- [ ] Add/Edit forms work without errors
- [ ] Forms show proper validation errors if incomplete
- [ ] Edit button populates form with existing data
- [ ] "Phase 2C" message displays for CRUD operations

**Expected URL Fields**:
```
Housr URL: (empty)
MakeMyTrip URL: (empty)
Goibibo URL: (empty)
```

#### Page: Historical Analytics
- [ ] Charts render without errors
- [ ] Price trends display for selected property + OTA
- [ ] X-axis shows dates (2026-12-03 for now)
- [ ] Y-axis shows price range
- [ ] No hardcoded demo data visible

**Sample Trend Data**:
```json
{
  "date": "2026-12-03",
  "avg_price": 1155,
  "min_price": 1155,
  "max_price": 1155,
  "available_count": 2,
  "sold_out_count": 1
}
```

#### Page: Pricing Intelligence
- [ ] Filters work (property, OTA, date range)
- [ ] Results update when filters change
- [ ] Table shows raw pricing records
- [ ] Column: Captured At, Property, Site, Listed, Final, Status
- [ ] Sold-out indicator shows correctly

**Data Format Check**:
```
sold_out: "yes/unknown" (NOTE: format is inconsistent - should be YES/NO/UNKNOWN)
```

#### Page: Collection Logs
- [ ] Log entries display with timestamps
- [ ] Captured records grouped by property
- [ ] Each record shows: Date, Property, Site, Final Price
- [ ] No errors or missing data

#### Page: Settings
- [ ] Settings form renders without errors
- [ ] Form fields are visible (not broken)
- [ ] Save button present
- [ ] "Phase 2C" message displays for save operations

---

### 2. Network Tab Security Verification (F12)

**Goal**: Verify no TOKEN exposure in network traffic

```
1. Open Dashboard at http://localhost:5176
2. Open Browser DevTools (F12)
3. Go to Network tab
4. Refresh page (Ctrl+R)
5. For each /api/ call, check:
```

#### Check 1: Request Headers
- ✅ Should see: `GET /api/properties HTTP/1.1`
- ❌ Should NOT see: `Authorization: Bearer XXXXX`
- ❌ Should NOT see: `token=...` in URL

#### Check 2: Response Headers
- ✅ Should see: `Content-Type: application/json`
- ❌ Should NOT see any credentials
- ❌ Should NOT see TOKEN in response

#### Check 3: Response Body (Pricing Records)
```json
{
  "property": "Housr Q City",
  "site": "housr",
  "final": 1155
}
```
- ❌ Should NOT contain: TOKEN
- ❌ Should NOT contain: APPS_SCRIPT_TOKEN
- ❌ Should NOT contain: APPS_SCRIPT_URL

#### Check 4: Cookies
- ✅ Should be empty or only session/analytics cookies
- ❌ Should NOT contain credentials

---

### 3. Console Errors & Warnings

**Expected**:
- No red errors
- Possible yellow warnings (non-blocking)

**Check For**:
```
❌ 401 Unauthorized (should not happen - backend handles auth)
❌ 500 Internal Server Error (backend issue)
❌ CORS errors (backend misconfigured)
❌ Uncaught TypeError (component issue)
❌ "undefined" values in key fields
```

---

### 4. Data Quality Spot Checks

#### Check 1: Pricing Consistency
```
Property: Housr Q City
Checkin: 2026-12-03
Expected fields present:
  - final: 1155
  - sold_out: "yes/unknown" or "YES"/"NO" (inconsistent format)
  - captured_at: 2026-12-03 11:30:49 (or similar)
```

#### Check 2: Empty States
- [ ] Show message if no data for selected filters
- [ ] Loading state clears when data arrives
- [ ] Error state shows if API fails

#### Check 3: Sold-Out Status
- [ ] Records with `sold_out: "YES"` show red "SOLD OUT" indicator
- [ ] Records with `sold_out: "NO"` show green "Available"
- [ ] Records with `sold_out: "yes/unknown"` handled correctly (or error)

---

### 5. API Response Validation

#### Run from Terminal (PowerShell):

```powershell
# Health Check
$url = "http://localhost:3001/api/health"
$response = Invoke-WebRequest -Uri $url -UseBasicParsing
$response.Content | ConvertFrom-Json | ConvertTo-Json

# Properties
$url = "http://localhost:3001/api/properties"
$response = Invoke-WebRequest -Uri $url -UseBasicParsing
$json = $response.Content | ConvertFrom-Json
Write-Host "Properties: $($json.Count)"

# Pricing with Filter
$url = "http://localhost:3001/api/pricing?property=Housr+Q+City"
$response = Invoke-WebRequest -Uri $url -UseBasicParsing
$json = $response.Content | ConvertFrom-Json
Write-Host "Records for Housr Q City: $($json.Count)"

# Trends
$url = "http://localhost:3001/api/trends?property=Housr+Q+City&site=housr"
$response = Invoke-WebRequest -Uri $url -UseBasicParsing
$response.Content | ConvertFrom-Json | ConvertTo-Json
```

---

## Expected Test Results

### ✅ Should Pass

1. **Backend Health**: API responds on port 3001
2. **Properties Load**: Dashboard shows 14 properties
3. **Pricing Loads**: Dashboard shows 63 records
4. **Real Data**: No "DEMO" or hardcoded values visible
5. **Security**: No TOKEN in browser network traffic
6. **Builds**: `npm run build` succeeds, bundle < 1MB
7. **Bundle Safety**: No TOKEN/credentials in dist/assets/index-*.js

### ⚠️ Expected Issues

1. **Property Mismatch**: 10 properties are invented (see reconciliation report)
2. **Vite Lock**: Initial "another process" error (use --bypass-lock)
3. **Sold-Out Format**: "yes/unknown" value (inconsistent)
4. **Missing Taxes**: Most records have null taxes
5. **URL Fields**: All empty (Phase 2C feature)

### ❌ Should NOT Appear

1. TOKEN in network traffic
2. 401/403 auth errors from backend
3. CORS origin errors
4. Hardcoded API URLs in frontend
5. "DEMO" labels or mock data
6. Credentials in browser console
7. Credentials in HTML source
8. Credentials in bundle (dist/)

---

## Troubleshooting

### Dashboard Won't Start

```
Error: Found another Vite dev process for this project at http://localhost:5174/
```

**Solution**:
```bash
npm run dev -- --bypass-lock
```

This starts the dev server on a new port (5176) without killing the old process.

### Cannot Connect to Backend

```
Error: Failed to fetch API endpoint
```

**Check**:
1. Backend is running: `netstat -ano | findstr :3001`
2. Backend health: `curl http://localhost:3001/api/health`
3. CORS origin: Verify FRONTEND_ORIGIN in backend/.env matches your URL
4. Terminal connection: Try `ping localhost`

### No Data Appears

**Check**:
1. Backend /api/properties returns data
2. F12 Network tab shows successful responses (200 status)
3. Console shows no errors
4. Wait 2-3 seconds for data to load
5. Try page refresh (Ctrl+R)

### "Invalid or missing token" Error

**This should NOT happen** in dashboard (frontend doesn't use TOKEN)

**If it appears**:
1. Backend .env has APPS_SCRIPT_TOKEN set
2. Apps Script deployment URL is correct
3. Apps Script TOKEN is valid (not expired)

---

## Security Verification Checklist

After testing, verify:

- [ ] No TOKEN in network requests
- [ ] No TOKEN in browser console logs
- [ ] No TOKEN in HTML source (view-source)
- [ ] No TOKEN in production build (dist/assets/index-*.js)
- [ ] CORS only allows localhost:5176
- [ ] Error messages don't expose internal details
- [ ] API rate limiting ready (Phase 2C)
- [ ] .env file not committed to git
- [ ] .env.example contains only placeholders

---

## Next Steps

After completing manual testing:

1. **Report Results**: Screenshots + observations
2. **Property Reconciliation**: Decide on INITIAL_PROPERTIES correction
3. **Security Review**: Any concerns or findings?
4. **Phase 2C**: Ready to start booking URL management

---

## Test Data Summary

**Properties**: 14 total (2 correct, 10 invented, 1 duplicate)  
**Pricing Records**: 63 captures (single day: 2026-12-03)  
**OTAs**: Housr (primary capture), MMT/Goibibo (empty)  
**URLs**: All empty (by design, Phase 2C feature)  
**Taxes**: Most null (investigate in Phase 2C)  

