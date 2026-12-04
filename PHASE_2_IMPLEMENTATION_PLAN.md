# Phase 2: Google Sheets Integration - Implementation Plan

**Date:** December 3, 2026  
**Status:** AUDIT COMPLETE - AWAITING APPROVAL  
**Scope:** Connect React dashboard to existing Google Sheets system

---

## PART 1: EXISTING SYSTEM AUDIT

### 1.1 Current Apps Script Analysis

**Location:** `apps_script/Code.gs`

**Existing Endpoints:**
- `doPost(e)` - **PRIMARY ENDPOINT** (Chrome extension → Google Sheets)
  - Input: JSON payload from extension
  - Authentication: TOKEN verification via PropertiesService
  - Action: Appends to Raw sheet, upserts Summary sheet
  - Returns: `{ok: true/false, action: "added"/"updated", error: "..."}`

- `doGet(e)` - **TEST ENDPOINT** (health check)
  - Returns: `{ok: true, test: true}`

**Current Data Flow:**
```
Chrome Extension (popup.js)
    ↓ POST /doPost
    ↓ (JSON payload + TOKEN)
Google Apps Script (Code.gs)
    ↓ Validates TOKEN
    ↓ Appends Raw sheet
    ↓ Upserts Summary sheet
    ↓ Returns {ok: true}
Chrome Extension (popup.js)
    ↓ Displays success message
```

**Key Security Implementation:**
```javascript
const tokenFromSheet = PropertiesService.getScriptProperties().getProperty("TOKEN");
if (!tokenFromSheet) return sendJson({ ok: false, error: "TOKEN not set" });
if (d.token !== tokenFromSheet) return sendJson({ ok: false, error: "bad token" });
```
✅ Tokens stored in Apps Script Properties (not exposed in code)
✅ TOKEN verified on every request
✅ No credentials in frontend

---

### 1.2 Chrome Extension Payload Structure

**Location:** `extension/popup.js` (lines 48-60)

**Payload Format (JSON):**
```javascript
{
  token: "SECRET_TOKEN",           // Stored in extension settings
  site: "housr" | "makemytrip" | "goibibo",
  property: "Housr Q City",        // Exact match from PROPERTIES list
  city: "Hyderabad",               // Looked up from PROPERTIES
  checkin: "2026-12-20",           // ISO date YYYY-MM-DD
  checkout: "2026-12-22",          // ISO date or null
  plan: "Standard Room",           // Room type/plan name
  
  // Prices (numbers or null, never 0 for missing)
  listed: 3500 | null,
  property_discount: 500 | null,
  after_discount: 3000 | null,
  coupon_name: "WELCOME15" | null,
  coupon_amount: 450 | null,
  taxes: 540 | null,
  final: 3090 | null,              // REQUIRED (unless sold_out: "YES")
  computed_total: 3090 | null,     // Calculated validation field
  
  // Validation & status
  mismatch: "YES" | "NO",          // If computed != final
  sold_out: "YES" | "NO",          // Property availability
  logged_in: "yes" | "no" | "",    // Login status indicator
  
  // Metadata (added by popup.js)
  saved_at: ISO timestamp          // When saved to Google Sheets
}
```

**Validation Rules (Extension enforces):**
```javascript
if (!r.checkin || !r.property || (r.final == null && r.sold_out === "NO")) {
  // Error: Required fields missing
}
// At least one of:
// - r.final has value (price captured)
// - r.sold_out === "YES" (marked as unavailable)
```

**Current Sheets Structure:**
✅ Raw sheet: 18 columns (append-only log)
✅ Summary sheet: Date | Property | City | (Housr×6) | (MMT×6) | (Goibibo×6) | Updated
✅ No Property Master sheet yet

---

### 1.3 Property Directory

**Location:** `extension/properties.js` (13 properties)

**Current Structure:**
```javascript
const PROPERTIES = [
  { 
    name: "Housr Q City",          // Unique identifier
    city: "Hyderabad",             // City location
    keywords: ["q city", "qcity"]  // Auto-detection from page
  },
  // ... 12 more properties
];
```

**Missing Data:**
- No booking URLs stored
- No OTA-specific property IDs
- No property status/active flag
- No property metadata

---

### 1.4 Raw Sheet Structure

**Location:** Google Sheets - "Raw" tab (auto-created)

**Current Columns (18):**
```
1.  captured_at      (ISO timestamp)
2.  checkin          (YYYY-MM-DD)
3.  checkout         (YYYY-MM-DD or empty)
4.  property         (Property name)
5.  city             (City)
6.  site             (housr | makemytrip | goibibo)
7.  plan             (Room plan)
8.  listed           (Original price)
9.  property_discount (Discount from property)
10. after_discount   (Listed - discount)
11. coupon_name      (Coupon code)
12. coupon_amount    (Coupon value)
13. taxes            (Taxes & fees)
14. final            (Total to pay)
15. computed_total   (Calculated: after - coupon + tax)
16. mismatch         (YES if computed != final)
17. sold_out         (YES | NO)
18. logged_in        (yes | no | empty)
```

**Data Integrity Notes:**
✅ Append-only (no overwrites)
✅ Captured timestamps preserved
✅ Blank prices stay blank (not zero)
✅ Sold-out tracked separately
✅ Validation warnings recorded

---

### 1.5 Summary Sheet Structure

**Location:** Google Sheets - "Summary" tab (auto-created)

**Current Layout:**
```
Row 1: Date | Property | City | Housr | (blank×5) | MMT | (blank×5) | Goibibo | (blank×5) | Updated
Row 2: (blank×3) | Listed | After disc | Coupon | Tax | Final | Status | ... (repeated)

Columns:
1-3:    Date, Property, City (frozen left)
4-9:    Housr data (Listed, After disc, Coupon, Tax, Final, Status)
10-15:  MMT data (same 6 columns)
16-21:  Goibibo data (same 6 columns)
22:     Updated timestamp (frozen right)
```

**Update Logic (upsertSummary):**
```javascript
// Finds row by: date + property + city
// Updates: Only the specific OTA's 6 columns for that date
// Preserves: All other OTAs data, all other dates
// Status: 🔴 SOLD OUT or ✅ Available (computed from sold_out field)
```

---

## PART 2: PROPOSED GOOGLE SHEETS SCHEMA

### 2.1 New Sheet: Property_Master

**Purpose:** Single source of truth for property metadata

**Schema:**
```
Columns:
1. property_id      (GUID or auto-increment, PRIMARY KEY)
2. property_name    (Exact match to Raw/Summary)
3. city             (City name)
4. is_active        (TRUE | FALSE, default TRUE)
5. housr_url        (Full booking URL)
6. makemytrip_url   (Full booking URL)
7. goibibo_url      (Full booking URL)
8. housr_property_id (OTA's internal ID)
9. makemytrip_id    (OTA's internal ID)
10. goibibo_id      (OTA's internal ID)
11. created_at      (ISO timestamp)
12. updated_at      (ISO timestamp)
13. notes           (Free text field)

Header Row: Frozen, bold
Data Rows: Starting row 2 (row 1 = headers)
```

**Migration Strategy:**
1. Create Property_Master sheet with 13 initial properties
2. Use existing PROPERTIES array as source
3. Leave URL columns empty (can be filled via dashboard)
4. Use existing Raw sheet to auto-populate property_id on first capture

**Preservation:**
- ✅ All existing raw data untouched
- ✅ All existing summary data untouched
- ✅ No deletion of historical records
- ✅ Additive only

---

### 2.2 Proposed Apps Script Endpoints

**Security Model:**
- TOKEN authentication (existing approach, enhanced)
- Read endpoints: Check TOKEN in URL query or header
- Write endpoints: Check TOKEN in body (existing doPost)
- No credentials exposed to React frontend
- Backend handles all Sheets API calls

**New Endpoints:**

#### Endpoint 1: `doGet(e)` → Enhanced
**Current:** Health check only
**Proposed:** Add query params for READ operations

```javascript
function doGet(e) {
  const token = e.parameter.token;
  if (!validateToken(token)) return sendError("Invalid token", 401);
  
  const action = e.parameter.action;
  
  switch(action) {
    case "properties":
      return sendJson(getProperties(token));
    case "pricing":
      return sendJson(getPricingRecords(e.parameter, token));
    case "trends":
      return sendJson(getPricingTrends(e.parameter, token));
    case "summary":
      return sendJson(getSummaryByDate(e.parameter, token));
    default:
      return sendJson({ ok: true, test: true }); // health check
  }
}
```

#### Endpoint 2: `doPost(e)` → Preserve Existing
**Current:** Accepts pricing capture from extension (MUST NOT BREAK)
**Proposed:** Keep exact same logic + add property URL updates

```javascript
function doPost(e) {
  const rawData = e.postData.contents;
  const d = JSON.parse(rawData);
  
  // Existing validation & processing
  if (!validateToken(d.token)) return sendError("Invalid token", 401);
  if (!d.property || !d.checkin || !d.site) return sendError("Missing required fields", 400);
  
  const ss = SpreadsheetApp.getActive();
  
  // PRESERVE: Existing Raw + Summary logic
  appendRaw(ss, d);
  const action = upsertSummary(ss, d);
  
  // NEW: Ensure property exists in Property_Master
  ensurePropertyInMaster(ss, d.property, d.city);
  
  return sendJson({ ok: true, action: action });
}
```

#### Endpoint 3: Property URLs Update (NEW)
**Purpose:** Dashboard → Apps Script → Google Sheets

```javascript
// Called from: React dashboard Settings page
// Action: Updates Property_Master sheet
// Return: Updated property record

function handlePropertyUpdate(e) {
  // Receives: { token, propertyId, housrUrl, mmtUrl, goibiboUrl }
  // Validates: TOKEN
  // Updates: Property_Master sheet
  // Returns: Updated record or error
}
```

---

### 2.3 READ Endpoints Design

#### A. Get Properties
```
GET /path/to/apps-script/doGet?action=properties&token=TOKEN

Returns:
{
  ok: true,
  data: [
    {
      property_id: "uuid-1",
      property_name: "Housr Q City",
      city: "Hyderabad",
      is_active: true,
      housr_url: "https://...",
      makemytrip_url: "https://...",
      goibibo_url: "https://..."
    },
    // ... 12 more
  ]
}
```

#### B. Get Pricing Records
```
GET /path/to/apps-script/doGet?
  action=pricing
  &token=TOKEN
  &property=Housr Q City     (optional)
  &city=Hyderabad           (optional)
  &site=housr               (optional: housr|makemytrip|goibibo)
  &from_date=2026-11-01     (optional)
  &to_date=2026-12-31       (optional)
  &limit=1000               (optional, default 1000)

Returns:
{
  ok: true,
  data: [
    {
      captured_at: "2026-12-03 10:30:00",
      checkin: "2026-12-20",
      property: "Housr Q City",
      city: "Hyderabad",
      site: "housr",
      listed: 3500,
      after_discount: 3000,
      taxes: 540,
      final: 3090,
      sold_out: "NO"
    },
    // ... more records
  ],
  total: 42
}
```

#### C. Get Pricing Trends
```
GET /path/to/apps-script/doGet?
  action=trends
  &token=TOKEN
  &property=Housr Q City
  &site=housr
  &days=30

Returns:
{
  ok: true,
  data: {
    property: "Housr Q City",
    site: "housr",
    trend: [
      { date: "2026-12-03", avg_price: 3090, min: 3000, max: 3100, count: 2 },
      // ... daily aggregates
    ]
  }
}
```

---

## PART 3: SECURITY CONSIDERATIONS

### 3.1 Authentication Model

**Current Implementation:**
```
Extension stores TOKEN in chrome.storage.local
TOKEN sent with every doPost request
Apps Script validates: PropertiesService.getScriptProperties().getProperty("TOKEN")
```

✅ **Secure aspects:**
- TOKEN never hardcoded in code
- Stored in Apps Script Properties (not exposed)
- Verified on every request
- Different from API keys

❌ **Current limitations:**
- Single TOKEN (shared across extension)
- No per-user tracking
- No request logging/auditing
- No rate limiting

### 3.2 Proposed Security Enhancements

#### Option A: Keep Current Model (RECOMMENDED for Phase 2)
- Maintain TOKEN in PropertiesService
- Add request validation checks
- Add read-only view of historical data
- Document security in README

**Advantages:**
- No breaking changes
- Extension continues working
- Minimal code changes
- Clear migration path

**Implementation:**
```javascript
function validateToken(token) {
  const stored = PropertiesService.getScriptProperties().getProperty("TOKEN");
  if (!stored) throw new Error("TOKEN not configured");
  if (token !== stored) return false;
  return true;
}

// Use in all endpoints:
if (!validateToken(e.parameter.token || (e.postData && JSON.parse(e.postData.contents).token))) {
  return sendError("Unauthorized", 401);
}
```

#### Option B: Future Improvements (Phase 3)
- OAuth 2.0 for per-user access
- API keys with scopes
- Request logging & auditing
- Rate limiting per token
- Expiring tokens

---

### 3.3 Frontend Security

**React Dashboard (sheetsApi.ts):**
```javascript
// ❌ NEVER expose TOKEN here:
const token = "SECRET"; // ← DON'T DO THIS

// ✅ CORRECT: Fetch from secure backend
const response = await fetch("/api/proxy/properties", {
  method: "GET",
  headers: {
    "Authorization": "Bearer " + getSessionToken()
  }
});
```

**Implementation Strategy:**
1. Create a Node.js backend proxy (optional, Phase 3)
2. Or: Whitelist frontend domain in Apps Script CORS
3. Document: "TOKEN should never be exposed in React code"
4. Recommendation: Deploy backend proxy between React + Apps Script

---

## PART 4: DATA MIGRATION & BACKWARD COMPATIBILITY

### 4.1 Migration Plan

**Phase 2 Implementation (Safe):**

**Step 1: Audit & Validation** (This document)
- ✅ Read existing Raw sheet
- ✅ Read existing Summary sheet
- ✅ Verify data integrity
- ✅ Document current structure

**Step 2: Create Property_Master** (Safe)
- Create new sheet (non-destructive)
- Insert 13 properties from PROPERTIES array
- Leave URLs empty (dashboard fills them in)
- Do NOT touch Raw or Summary

**Step 3: Add Read Endpoints** (Backward compatible)
- Enhance doGet() with new action parameters
- Preserve existing doPost() exactly
- Add validateToken() helper
- Test: Extension still works

**Step 4: Connect React Dashboard** (Phased)
- Update sheetsApi.ts to fetch from new endpoints
- Display actual data (not demo)
- Keep demo data as fallback
- Remove demo labels when live

**Step 5: Enable Property URL Management** (New feature)
- Add Property_Master update endpoint
- Dashboard Settings page can edit URLs
- URLs persist to Google Sheets

### 4.2 Preservation Strategy

**What is NEVER touched:**
- ✅ Raw sheet (append-only, historical data intact)
- ✅ Summary sheet (existing data preserved)
- ✅ Existing doPost logic (extension keeps working)
- ✅ Extension code (unchanged)
- ✅ Chrome extension captured data (all historical records)

**What is ADDED:**
- ✅ Property_Master sheet (new only)
- ✅ Read endpoints in Apps Script (new only)
- ✅ React dashboard data fetching (new code)

**What is CHANGED (safe):**
- doPost: Add property sync to Master (non-breaking)
- Sheets: Add Property_Master (non-breaking)
- Dashboard: Connect to real data (UI only, no breaking changes)

### 4.3 Rollback Strategy

If anything breaks:

1. **Raw sheet breaks:** Impossible (append-only)
2. **Summary sheet breaks:** Restore from backup
3. **Extension breaks:** Revert Code.gs doPost to original
4. **Dashboard breaks:** Reload with demo data
5. **Property_Master breaks:** Delete sheet, re-create

**Backup plan:**
- Existing data never touched
- New features are additive only
- Each component can be rolled back independently

---

## PART 5: IMPLEMENTATION SEQUENCE (AWAITING APPROVAL)

### Phase 2a: Backend Preparation (1-2 hours)
**Changes to Code.gs:**
1. Add `validateToken()` helper
2. Add `getProperties()` function (read Property_Master)
3. Add `getPricingRecords()` function (read Raw sheet with filters)
4. Add `getPricingTrends()` function (aggregate by date)
5. Enhance `doGet()` with action routing
6. Update `doPost()` to sync property to Master
7. Create `Property_Master` sheet in spreadsheet
8. Test: All endpoints return correct data
9. Test: Extension still works with updated doPost()

### Phase 2b: Frontend Integration (2-3 hours)
**Changes to React dashboard:**
1. Update `sheetsApi.ts` to call new endpoints
2. Replace mock data with real data fetches
3. Update all pages to filter/display real data
4. Remove demo data labels when live data is loading
5. Add error handling for failed API calls
6. Add loading states while fetching

### Phase 2c: Property Management (1-2 hours)
**New dashboard features:**
1. Settings page can edit property URLs
2. Add URL update endpoint to Code.gs
3. Persist URLs to Property_Master
4. Display current URLs in dashboard
5. Test: URLs update in Sheets

### Phase 2d: Testing & Validation (2-3 hours)
1. Test: Chrome extension captures still work
2. Test: React dashboard shows real prices
3. Test: Filters work (property, city, date, OTA)
4. Test: Historical trends calculate correctly
5. Test: Property URLs persist
6. Test: No data loss or corruption

---

## PART 6: TECHNICAL DEPENDENCIES

**What needs to exist:**
- ✅ Google Sheet created (already exists)
- ✅ Apps Script deployment (already exists)
- ✅ Deployment URL configured (need: exact URL)
- ✅ TOKEN configured in Apps Script Properties (need: TOKEN value)
- ✅ React dashboard (Phase 1 complete)

**What needs to be configured:**
- 🔧 Apps Script: Deployment URL (redeploy needed)
- 🔧 Apps Script: Confirm TOKEN value
- 🔧 React: Store deployment URL in environment config
- 🔧 React: Implement error handling for Sheets API

---

## PART 7: APPROVAL CHECKLIST

Before implementing Phase 2, confirm:

- [ ] Audit findings are correct
- [ ] Proposed schema makes sense
- [ ] Security model acceptable
- [ ] No concerns about backward compatibility
- [ ] Property_Master sheet okay to create
- [ ] Read endpoints design approved
- [ ] Modification to doPost acceptable
- [ ] No other requirements missing

**Please review and approve before proceeding.**

---

## PART 8: NEXT STEPS

**If approved:**
1. ✅ Confirm Apps Script deployment URL
2. ✅ Confirm TOKEN value
3. ✅ Begin Phase 2a implementation
4. ✅ Test thoroughly at each step
5. ✅ Document any deviations

**If changes requested:**
- Provide feedback
- I'll update this plan
- Re-submit for approval

**Timeline (after approval):**
- Phase 2a (backend): 1-2 hours
- Phase 2b (frontend): 2-3 hours
- Phase 2c (property mgmt): 1-2 hours
- Phase 2d (testing): 2-3 hours
- **Total: 6-10 hours of implementation**

---

**Status:** 🟡 AWAITING APPROVAL  
**Recommendation:** Proceed with Phase 2a after approval (safe, non-breaking changes)
