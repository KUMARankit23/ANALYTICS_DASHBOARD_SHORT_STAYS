# Phase 2B Dashboard Manual Testing Report

**Date**: December 3, 2026  
**Type**: Dashboard Pages - Manual Testing Instructions & Status  
**Status**: Instructions Prepared - Awaiting Manual Execution by User  

---

## Testing Overview

This report provides instructions for manually testing all 7 dashboard pages with the running backend server.

**Prerequisites**:
- Backend running on port 3001: ✅ VERIFIED
- API endpoints responding: ✅ VERIFIED
- Production build created: ✅ VERIFIED (0.65 MB)
- No credentials in code: ✅ VERIFIED

**Testing Environment**:
- Dashboard URL: `http://localhost:5176` (new port, use --bypass-lock flag)
- Backend URL: `http://localhost:3001`
- Browser: Chrome, Firefox, Edge (any modern browser)
- Developer Tools: F12 (Network tab, Console tab)

---

## Vite Process Lock Issue

### Current Status

**Problem**: Previous Vite process may still be holding port 5174
```
Error: Found another Vite dev process for this project at http://localhost:5174/
```

### Safe Resolution

**Command**:
```bash
cd c:\Users\ankit\Downloads\housr_extension\dashboard
npm run dev -- --bypass-lock
```

**Expected Result**:
- Dashboard starts on **port 5176** (new port)
- Old port 5174 remains unused
- No process termination needed
- Dashboard accessible at `http://localhost:5176`

---

## Page-by-Page Testing Matrix

### Page 1: Overview

**Navigation**: Open `http://localhost:5176` (home/landing page)

**Manual Testing Checklist**:
- [ ] Page loads without errors
- [ ] Dashboard title visible ("Housr Pricing Intelligence" or similar)
- [ ] KPI cards visible (Expected: 4-6 cards with metrics)
- [ ] Data displayed is NOT "DEMO" placeholder text
- [ ] Real property names visible (from API)
- [ ] Real pricing numbers visible
- [ ] Loading spinner appeared briefly (or not at all if cached)
- [ ] No red errors in console (F12 → Console)

**Network Tab Check** (F12 → Network):
- [ ] Find request: `GET /api/properties`
- [ ] Status: 200 OK
- [ ] Response shows 14 property objects
- [ ] Check request URL: Should NOT contain token
- [ ] Check response: Should NOT contain token or credentials

**What to Look For**:
```
Good:
- KPI Cards show values like "14 Properties" or "63 Records"
- Chart shows real data points
- No "DEMO" or placeholder text

Bad:
- KPI Cards show "0" or "N/A"
- Chart empty or shows demo data
- Error message in footer
- Red text in console
```

---

### Page 2: Property Pricing

**Navigation**: Click "Property Pricing" tab/link

**Manual Testing Checklist**:
- [ ] Page loads without errors
- [ ] Table visible with property data
- [ ] Table columns: Property, City, Housr Price, MMT Price, Goibibo Price
- [ ] Table shows multiple rows (at least 10)
- [ ] Row data contains property names from extension list (Q City, Wakad, HSR-1, etc.)
- [ ] Prices displayed as numbers (not empty)
- [ ] "Available" status visible for some rows (green indicator if present)
- [ ] "Sold Out" status visible for some rows (red indicator if present)
- [ ] No loading spinner (data loaded)
- [ ] No red errors in console

**Network Tab Check** (F12 → Network):
- [ ] Find request: `GET /api/pricing`
- [ ] Status: 200 OK
- [ ] Response contains array of 63 record objects
- [ ] Check response: No token or credentials
- [ ] Check request URL: No sensitive query parameters visible

**Data Verification**:
- [ ] At least 42 records show "Available" (67% from data)
- [ ] At least 16 records show "Sold Out" (25% from data)
- [ ] Some records may show "Unknown/Incomplete"

---

### Page 3: Property Management

**Navigation**: Click "Property Management" tab/link

**Manual Testing Checklist**:
- [ ] Page loads without errors
- [ ] Table visible with 14 properties
- [ ] Columns: Property Name, City, Housr URL, MMT URL, Goibibo URL, Status, Actions
- [ ] "Add Property" button present
- [ ] All 14 properties visible in table rows
- [ ] URL fields show empty (by design - Phase 2C feature)
- [ ] "Active" status visible for properties
- [ ] Edit button (pencil icon) present for each row
- [ ] Delete button (trash icon) present for each row
- [ ] "Phase 2C" message shows when clicking Add/Edit/Delete
- [ ] No red errors in console

**Network Tab Check** (F12 → Network):
- [ ] Find request: `GET /api/properties`
- [ ] Status: 200 OK
- [ ] Response contains 14 property objects with all fields
- [ ] Check URL fields: Empty (expected)

**UI Interaction Test**:
- [ ] Click "Add Property" button
- [ ] Verify form appears (Phase 2C message shown)
- [ ] Form fields: Property Name, City, Housr URL, MMT URL, Goibibo URL
- [ ] Try to edit a property (click Edit button)
- [ ] Verify form pre-fills with existing data
- [ ] Click Cancel to close form

---

### Page 4: Historical Analytics

**Navigation**: Click "Historical Analytics" tab/link

**Manual Testing Checklist**:
- [ ] Page loads without errors
- [ ] Chart visible (line chart or similar)
- [ ] Chart title shows property name and OTA (or placeholder)
- [ ] Chart X-axis shows dates (should show 2026-12-03)
- [ ] Chart Y-axis shows price range (numbers)
- [ ] At least one data point visible on chart
- [ ] Loading spinner appeared briefly (or not if cached)
- [ ] No red errors in console

**Interactive Elements**:
- [ ] Property filter dropdown present (or select field)
- [ ] OTA filter dropdown present (housr, makemytrip, goibibo)
- [ ] Try selecting different property
- [ ] Try selecting different OTA
- [ ] Chart should update (or show loading)

**Network Tab Check** (F12 → Network):
- [ ] Find request: `GET /api/trends?property=...&site=...`
- [ ] Status: 200 OK
- [ ] Response shows trend data with date and prices
- [ ] Check URL: Property name and site in query string (no token)

**Data Expectations**:
- [ ] Housr Q City + housr should show 1 data point (2026-12-03)
- [ ] Price shown should match API trends data (~1155 avg)
- [ ] Sold-out count should show (~1 sold out)

---

### Page 5: Pricing Intelligence

**Navigation**: Click "Pricing Intelligence" tab/link

**Manual Testing Checklist**:
- [ ] Page loads without errors
- [ ] Table visible with 63 pricing records
- [ ] Table columns: Captured At, Property, Site, Listed, Final, Status
- [ ] Multiple rows visible (at least 20)
- [ ] Timestamps visible (2026-12-03 HH:MM:SS format)
- [ ] Property names from extension list visible
- [ ] OTA names visible (housr, makemytrip, goibibo)
- [ ] Prices displayed as numbers
- [ ] Status column shows "Available", "Sold Out", or "Unknown"
- [ ] No red errors in console

**Filter Testing**:
- [ ] Property filter dropdown present
- [ ] Try filtering by property name
- [ ] Table should show only records for selected property
- [ ] Try clearing filter
- [ ] All records should reappear

**Network Tab Check** (F12 → Network):
- [ ] Find request: `GET /api/pricing` (with optional filters)
- [ ] Status: 200 OK
- [ ] Response contains array of 63 record objects
- [ ] Check pagination or scroll: Should handle 63 records

**Data Verification**:
- [ ] 42 records show "Available" (or "NO" if status shows as-is)
- [ ] 16 records show "Sold Out" (or "YES")
- [ ] 5 records show "Unknown" or "yes/unknown" (data quality issue)

---

### Page 6: Collection Logs

**Navigation**: Click "Collection Logs" tab/link

**Manual Testing Checklist**:
- [ ] Page loads without errors
- [ ] Log entries visible with timestamps
- [ ] Each entry shows: Date, Property, Site, Quantity, Last Updated
- [ ] Timestamps follow format: YYYY-MM-DD HH:MM:SS or ISO
- [ ] Property names visible (from extension list)
- [ ] Site names visible (housr, makemytrip, goibibo)
- [ ] Quantity shows number of captures (count > 0)
- [ ] Multiple log entries visible
- [ ] No red errors in console

**Network Tab Check**:
- [ ] Check which API endpoints are called
- [ ] Should use pricing and/or properties endpoints
- [ ] All responses should be 200 OK

---

### Page 7: Settings

**Navigation**: Click "Settings" tab/link

**Manual Testing Checklist**:
- [ ] Page loads without errors
- [ ] Settings form visible
- [ ] Form fields present (may include: API endpoint, token, threshold, etc.)
- [ ] Form does NOT show actual token (should be masked or empty)
- [ ] "Save" button present
- [ ] "Cancel" or "Reset" button present
- [ ] No red errors in console

**Security Check**:
- [ ] Check if any input field shows token or credentials
- [ ] Should NOT see: TOKEN, APPS_SCRIPT_TOKEN, or any secret values
- [ ] Check F12 Network tab: No token passed in requests

**UI Interaction**:
- [ ] Try changing a setting value
- [ ] Click "Save" button
- [ ] Verify Phase 2C message shows ("Phase 2C" or "Coming soon")
- [ ] No actual save should happen (Phase 2C placeholder)

---

## Security Verification Checklist

**F12 Network Tab Analysis** (perform for each page):

For each request to `/api/*`:

1. **Request URL**:
   - [ ] Should NOT contain `token=` query parameter
   - [ ] Should NOT contain authorization header with credentials
   - [ ] Example GOOD: `GET /api/properties`
   - [ ] Example BAD: `GET /api/properties?token=REDACTED_TOKEN...`

2. **Request Headers**:
   - [ ] Should NOT have `Authorization: Bearer <token>`
   - [ ] Should have `Content-Type: application/json` (if POST)
   - [ ] Should NOT contain custom headers with credentials

3. **Response Status**:
   - [ ] All successful requests should be 200 OK
   - [ ] No 401 Unauthorized (would indicate missing auth)
   - [ ] No 403 Forbidden (would indicate permission issue)
   - [ ] No 500 Server Error

4. **Response Headers**:
   - [ ] Should NOT contain token or credentials
   - [ ] Should have `Content-Type: application/json`
   - [ ] May have `Access-Control-Allow-Origin: http://localhost:5176`

5. **Response Body**:
   - [ ] Should NOT contain literal token value
   - [ ] Should NOT contain APPS_SCRIPT_TOKEN field
   - [ ] Should contain only actual data (properties, pricing, trends)

**Console Analysis** (F12 → Console tab):

- [ ] No red error messages
- [ ] No credential warnings
- [ ] No "Unexpected token" or JSON parse errors
- [ ] May have yellow warnings (non-critical)
- [ ] No "CORS" errors from unauthorized origins

---

## Common Issues & Troubleshooting

### Issue: Dashboard Won't Start

**Error**: "Found another Vite dev process"

**Solution**:
```bash
npm run dev -- --bypass-lock
```

**Expected**: Starts on port 5176 instead of 5174

---

### Issue: Backend Returns 500 Error

**Error**: `GET /api/properties` returns status 500

**Checks**:
1. Backend running? `netstat -ano | findstr :3001`
2. Apps Script URL correct? Check `.env` file
3. Apps Script TOKEN valid? Check if old token was rotated
4. Apps Script responses? Test directly with curl/postman

---

### Issue: No Data Displays in Tables

**Possible Causes**:
1. Backend not running
2. API endpoints not responding
3. Frontend not connecting to backend
4. CORS blocking request
5. Response data malformed

**Debug Steps**:
1. Open F12 → Network tab
2. Reload page (Ctrl+R)
3. Look for `/api/properties` request
4. Check if 200 OK or error
5. Click on request → Response tab
6. Verify JSON is valid

---

### Issue: "Available" Records Show Null Prices

**Expected Behavior**: 
- Some available records will have null final prices (25% from data)
- Dashboard should handle null gracefully (show "-" or "N/A")
- Do NOT show as 0

**What to Verify**:
- [ ] Null prices do NOT display as "0"
- [ ] Null prices do NOT display as "undefined"
- [ ] Table still readable with null values

---

## Testing Log Template

**Use this template to record your manual testing results**:

```
# Phase 2B Dashboard Manual Testing Results

Date: ___________
Tester: _________

## Overview Page
- [ ] Loads without error
- [ ] Real data visible (not DEMO)
- [ ] No console errors
- [ ] Network: /api/properties returns 200 OK
- [ ] Network: No token in URL
Observations: _______________

## Property Pricing Page
- [ ] Loads without error
- [ ] 14 properties visible in table
- [ ] Real pricing numbers visible
- [ ] Available/Sold Out status correct
- [ ] No console errors
- [ ] Network: /api/pricing returns 200 OK
Observations: _______________

[Repeat for each page]

## Overall Security Assessment
- [ ] No token visible in Network tab
- [ ] No token in console
- [ ] No token in HTML source
- [ ] All requests return 200 OK
- [ ] No CORS errors

## Issues Found
1. _______________
2. _______________
3. _______________

## Recommendations
1. _______________
2. _______________
```

---

## Expected vs. Actual Results

### Expected Positive Results

- ✅ All 7 pages load without errors
- ✅ Real data from API displayed (14 properties, 63 records)
- ✅ No "DEMO" or placeholder text
- ✅ No token visible in Network tab or console
- ✅ All `/api/` requests return 200 OK
- ✅ CORS headers present in responses
- ✅ Filters work (if implemented)
- ✅ Charts render (if implemented)
- ✅ Tables show correct data counts

### Acceptable Issues

- ⚠️ Some records have null prices (25% expected)
- ⚠️ Some records show "unknown" status
- ⚠️ Some duplicates in pricing table (59% from data)
- ⚠️ Minor UI glitches (non-breaking)

### Critical Issues (Stop & Report)

- 🔴 All pages show "DEMO" or placeholder
- 🔴 Backend not responding (500 errors)
- 🔴 Token visible in Network tab
- 🔴 Token visible in console
- 🔴 CORS errors blocking all requests
- 🔴 No data visible despite API returning data

---

## Sign-Off

**Testing Status**: ⏳ **AWAITING EXECUTION**

**Next Steps**:
1. User runs: `npm run dev -- --bypass-lock`
2. User manually tests all 7 pages
3. User documents findings
4. User reports results

**When Testing Complete**:
1. Record issues found
2. Take screenshots of any problems
3. Check console for errors (F12)
4. Verify security (no token exposure)
5. Report back with findings

---

**Report Status**: Instructions prepared and ready for manual execution  
**Execution Status**: PENDING USER ACTION  
**Data Changes**: NONE  
**Next Step**: User to manually test dashboard pages

