# Phase 2A Implementation - Deployment & Testing Guide

**Status:** ✅ Code Complete - Ready for Deployment  
**Date:** December 3, 2026  
**Phase:** 2A Backend Preparation

---

## 🎯 Overview

Phase 2A implementation is **complete and ready to deploy**. The updated `Code.gs` includes:

✅ All 13 properties pre-configured  
✅ Property_Master sheet auto-creation  
✅ 3 read endpoints (properties, pricing, trends)  
✅ Existing doPost() preserved exactly  
✅ TOKEN validation on all endpoints  
✅ Full backward compatibility  

---

## 📋 What Changed in Code.gs

### New Functions Added:
- `validateToken()` - Security validation
- `ensurePropertyMaster()` - Create Property_Master if missing
- `ensurePropertyInMaster()` - Add property to Master
- `getProperties()` - Read all properties
- `getPricingRecords()` - Read pricing with filters
- `getPricingTrends()` - Aggregate pricing by date
- Helper functions: `generateId()`, `getCurrentTimestamp()`, `sendError()`

### Preserved Functions (Unchanged):
- `doPost()` - Extension price captures (security added: property sync)
- `appendRaw()` - Save to Raw sheet (100% same)
- `upsertSummary()` - Update Summary sheet (100% same)
- `doGet()` - Enhanced with routing (backward compatible)

### Preserved Data:
✅ Raw sheet - All historical records intact  
✅ Summary sheet - All historical records intact  
✅ Extension integration - Still works identically  

---

## 🚀 Deployment Steps

### STEP 1: Open Google Apps Script Editor

1. Go to your Google Sheet
2. Click: **Tools** → **Script editor**
3. This opens Google Apps Script editor

### STEP 2: Replace Code

1. Select ALL existing code in the script editor
2. Delete it
3. Copy the entire contents of `apps_script/Code.gs` (from your local file)
4. Paste into the editor
5. Click: **File** → **Save** (Ctrl+S)
6. Wait for "Saved" message

### STEP 3: Deploy as Web App

**IMPORTANT: Changes only take effect after deployment!**

1. Click: **Deploy** (top right) → **New Deployment** (if first time)
   - OR: **Deploy** → **Manage Deployments** (if updating)

2. If NEW deployment:
   - Click: **+ New deployment**
   - Select: **Type** → **Web app**
   - Set: **Execute as** → Your email
   - Set: **Who has access** → "Me" (or as appropriate)
   - Click: **Deploy**
   - Copy the deployment URL (looks like: `https://script.google.com/macros/d/SCRIPT_ID/usercopy`)

3. If UPDATING existing deployment:
   - Click: **Manage Deployments**
   - Find the "Web app" deployment
   - Click the pencil icon to edit
   - In "New Version": Select the latest version
   - Click: **Deploy**

**Save the deployment URL - you'll need it for React integration**

### STEP 4: Configure TOKEN in Apps Script Properties

1. In Google Apps Script editor, click: **Project Settings** (left sidebar)
2. Scroll down to: **Script Properties**
3. Add or update:
   - **Key:** `TOKEN`
   - **Value:** Your secret token (keep it secure!)
4. Click: **Save Script Project**

**Example TOKEN:** `your-secret-token-12345` (use something strong)

---

## 🧪 Testing Phase 2A

### TEST 1: Health Check (No Auth Required)
Tests that the endpoint responds at all.

**URL:**
```
{DEPLOYMENT_URL}?action=
```

**Expected Response:**
```json
{
  "ok": true,
  "test": true
}
```

**What it verifies:**
- ✅ Deployment working
- ✅ Apps Script responding

---

### TEST 2: Chrome Extension Still Works
Tests that existing extension price captures work with the new code.

**Setup:**
1. Open your Chrome extension
2. Navigate to any OTA website (Housr, MakeMyTrip, Goibibo)
3. Use the extension to capture a price as normal

**Expected Response:**
```json
{
  "ok": true,
  "action": "added"  // or "updated"
}
```

**What it verifies:**
- ✅ doPost() still works
- ✅ TOKEN validation working
- ✅ Raw sheet appended
- ✅ Summary sheet updated
- ✅ Extension integration preserved

**Check after:**
- Open Google Sheet
- Go to "Raw" sheet → Should have new row with captured data
- Go to "Summary" sheet → Should have new/updated row

---

### TEST 3: Property_Master Created
Tests that Property_Master sheet is auto-created with all 13 properties.

**URL:**
```
{DEPLOYMENT_URL}?action=properties&token=YOUR_TOKEN
```

**Expected Response:**
```json
{
  "ok": true,
  "data": [
    {
      "property_id": "uuid-1",
      "property_name": "Housr Q City",
      "city": "Hyderabad",
      "is_active": true,
      "housr_url": "",
      "makemytrip_url": "",
      "goibibo_url": "",
      "housr_property_id": "",
      "makemytrip_id": "",
      "goibibo_id": "",
      "created_at": "2026-12-03T...",
      "updated_at": "2026-12-03T...",
      "notes": ""
    },
    // ... 12 more properties
  ],
  "total": 13
}
```

**What it verifies:**
- ✅ Property_Master sheet created
- ✅ All 13 properties initialized
- ✅ Columns correct
- ✅ Read endpoint working

**Check after:**
- Open Google Sheet
- Should have new "Property_Master" sheet
- Should show 13 properties: Q City, Rajahmundry, Trichy, Calicut, Purl, Ahmedabad, Pune, Bangalore, Madurai, Nashik, Kolkata, Mumbai, Delhi
- All URLs should be empty (can fill in dashboard later)

---

### TEST 4: Get Pricing Records
Tests that pricing data can be read from Raw sheet.

**URL (all records):**
```
{DEPLOYMENT_URL}?action=pricing&token=YOUR_TOKEN
```

**URL (filtered by property):**
```
{DEPLOYMENT_URL}?action=pricing&token=YOUR_TOKEN&property=Housr%20Q%20City
```

**URL (filtered by multiple fields):**
```
{DEPLOYMENT_URL}?action=pricing&token=YOUR_TOKEN&property=Housr%20Q%20City&site=housr&from_date=2026-12-01&to_date=2026-12-31
```

**Expected Response:**
```json
{
  "ok": true,
  "data": [
    {
      "captured_at": "2026-12-03 10:30:00",
      "checkin": "2026-12-20",
      "checkout": "2026-12-22",
      "property": "Housr Q City",
      "city": "Hyderabad",
      "site": "housr",
      "plan": "Standard Room",
      "listed": 3500,
      "property_discount": 500,
      "after_discount": 3000,
      "coupon_name": "WELCOME15",
      "coupon_amount": 450,
      "taxes": 540,
      "final": 3090,
      "computed_total": 3090,
      "mismatch": "NO",
      "sold_out": "NO",
      "logged_in": "yes"
    },
    // ... more records
  ],
  "total": 42,
  "filters": { ... }
}
```

**What it verifies:**
- ✅ getPricingRecords() working
- ✅ Filters work (property, site, date)
- ✅ Blank prices stay null (not 0)
- ✅ Sold-out tracked separately
- ✅ Token validation required

---

### TEST 5: Get Pricing Trends
Tests that price trends are calculated correctly.

**URL:**
```
{DEPLOYMENT_URL}?action=trends&token=YOUR_TOKEN&property=Housr%20Q%20City&site=housr
```

**Expected Response:**
```json
{
  "ok": true,
  "data": {
    "property": "Housr Q City",
    "site": "housr",
    "trend": [
      {
        "date": "2026-12-03",
        "avg_price": 3090,
        "min_price": 3000,
        "max_price": 3100,
        "available_count": 2,
        "sold_out_count": 0,
        "total_captures": 2
      },
      // ... more dates
    ]
  }
}
```

**What it verifies:**
- ✅ getPricingTrends() working
- ✅ Aggregation by date correct
- ✅ Min/max/average calculated
- ✅ Sold-out tracking separate

---

### TEST 6: Token Validation
Tests that endpoints reject invalid tokens.

**URL (no token):**
```
{DEPLOYMENT_URL}?action=properties
```

**Expected Response:**
```json
{
  "ok": false,
  "error": "Invalid or missing token",
  "code": 401
}
```

**URL (wrong token):**
```
{DEPLOYMENT_URL}?action=properties&token=wrong-token
```

**Expected Response:**
```json
{
  "ok": false,
  "error": "Invalid or missing token",
  "code": 401
}
```

**What it verifies:**
- ✅ Token validation working
- ✅ Unauthorized access blocked
- ✅ Security enforced

---

## 🛠️ Testing Checklist

Before approving Phase 2A, verify:

- [ ] Code.gs deployed to Google Apps Script
- [ ] New deployment URL generated
- [ ] TOKEN configured in Script Properties
- [ ] TEST 1: Health check succeeds
- [ ] TEST 2: Extension captures still work
- [ ] TEST 3: Property_Master sheet created with 13 properties
- [ ] TEST 4: Get pricing records returns data
- [ ] TEST 5: Get pricing trends calculates correctly
- [ ] TEST 6: Token validation blocks unauthorized access
- [ ] Raw sheet: All historical data intact
- [ ] Summary sheet: All historical data intact
- [ ] Chrome extension: Still captures prices normally
- [ ] No console errors in Apps Script logs

---

## 📊 Verification Report Template

After running all tests, complete this report:

### DEPLOYMENT VERIFICATION

**Deployment URL:**
```
https://script.google.com/macros/d/{SCRIPT_ID}/usercopy
```

**TOKEN Configured:** Yes / No  
**Latest Deployment Version:** {VERSION_NUMBER}  
**Last Deployed:** {DATE} {TIME}

### TEST RESULTS

| Test | Status | Notes |
|------|--------|-------|
| Health Check | ✅ PASS / ❌ FAIL | {notes} |
| Extension Capture | ✅ PASS / ❌ FAIL | {notes} |
| Property_Master Created | ✅ PASS / ❌ FAIL | {notes} |
| Get Properties | ✅ PASS / ❌ FAIL | {notes} |
| Get Pricing Records | ✅ PASS / ❌ FAIL | {notes} |
| Get Pricing Trends | ✅ PASS / ❌ FAIL | {notes} |
| Token Validation | ✅ PASS / ❌ FAIL | {notes} |

### DATA INTEGRITY

| Check | Status | Details |
|-------|--------|---------|
| Raw Sheet | ✅ INTACT / ❌ CORRUPTED | Last row count: {N} |
| Summary Sheet | ✅ INTACT / ❌ CORRUPTED | Last row count: {N} |
| Property_Master | ✅ CREATED / ❌ MISSING | Property count: 13 |
| Blank Prices | ✅ NULL / ❌ ZERO | Sample: {check_one} |
| Sold Out Status | ✅ TEXT / ❌ BROKEN | Sample: {check_one} |

### NEXT PHASE

**Phase 2A Status:** ✅ COMPLETE & VERIFIED  
**Ready for Phase 2B:** Yes / No  

**If No, blockers:**
- {blocker 1}
- {blocker 2}

**Configuration for Phase 2B:**
- Deployment URL: {URL}
- TOKEN: (kept secure)
- Spreadsheet ID: {ID}

---

## 🔧 Troubleshooting

### "Invalid or missing token"
- Check: TOKEN is configured in Script Properties
- Check: TOKEN value matches what extension has
- Check: Token is in URL as `&token=YOUR_TOKEN`

### "Property_Master sheet not created"
- Check: Run health check to confirm deployment
- Check: Try running `getPricingRecords()` once (should trigger creation)
- Check: Refresh Google Sheet (may not appear immediately)

### "No data returned"
- Check: Raw sheet has records
- Check: Use GET `/doGet?action=pricing&token=...` (no filters)
- Check: Property names are case-sensitive

### Extension captures fail after deployment
- Check: TOKEN in Apps Script Properties matches extension
- Check: Deployment was redeployed (not just saved)
- Check: Use new deployment URL if changed

### Raw/Summary sheet data missing
- **CRITICAL**: This should not happen (append-only logic preserved)
- Check: Undo any sheet deletions
- Check: Restore from backup if corrupted
- Contact: I can help investigate

---

## 🚀 Once All Tests Pass

1. ✅ Document deployment URL
2. ✅ Document TOKEN (keep secure)
3. ✅ Create Phase 2A Implementation Report
4. ✅ Update README with new API endpoints
5. ✅ Ready to proceed to Phase 2B (React integration)

---

## 📞 Support

If anything fails:

1. Check the troubleshooting section above
2. Review the error message in Apps Script logs
3. Verify TOKEN configuration
4. Try redeploying the script
5. Contact for help if needed

---

**Status:** 🟢 Code Complete - Ready for Deployment  
**Next Step:** Deploy to Google Apps Script following steps above

