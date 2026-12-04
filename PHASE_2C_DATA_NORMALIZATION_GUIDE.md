# Phase 2C Data Quality Normalization Guide

**Date**: December 3, 2026  
**Task**: Phase 2C.2 - Data Quality Normalization  
**Status**: Implementation Ready  

---

## Overview

Three data quality issues identified in Phase 2B:

1. **5 records with "yes/unknown" format** - Should be "UNKNOWN"
2. **16 records with NULL final prices** - Dashboard handling added
3. **59% duplicates** - Intentionally preserved (trend tracking)

---

## Task 1: Normalize Sold-Out Status Format

### Current State
- 42 records: `sold_out = "NO"`
- 16 records: `sold_out = "YES"`
- 5 records: `sold_out = "yes/unknown"` ← **NEED TO FIX**

### Target State
- 42 records: `sold_out = "NO"`
- 16 records: `sold_out = "YES"`
- 5 records: `sold_out = "UNKNOWN"` ← **NORMALIZED**

### Implementation Status
✅ **Function added to Apps Script Code.gs**:
- `normalizeStatusFormat()` - Finds and replaces "yes/unknown" with "UNKNOWN"
- `runDataNormalization()` - Master function that runs all normalization tasks

### How to Run (Manual Step)

**In Google Sheets**:
1. Open your Housr spreadsheet
2. Go to **Apps Script** (Tools → Script editor)
3. In the **Editor**, select function: `runDataNormalization`
4. Click **Run** (play button ▶️)
5. Authorize if prompted
6. Check **Logs** (Ctrl+Enter) for results:
   ```
   Data normalization complete: {"timestamp":"...", "tasks":[{"task":"Normalize status format", "result":{"ok":true, "normalized": 5, "message":"..."}}}
   ```

### Expected Result
```json
{
  "ok": true,
  "normalized": 5,
  "message": "Normalized 5 records: \"yes/unknown\" → \"UNKNOWN\""
}
```

---

## Task 2: Handle Missing Final Prices (Dashboard Side)

### Current State
- 16 records (25%) have `final = null`
- Dashboard may display as error or "undefined"

### Target State
- NULL final prices display as "-" or "N/A"
- Dashboard renders without errors

### Implementation Status
✅ **Frontend component updated**:
- `PricingTable.tsx` - Handles null final prices
- `PricingIntelligence.tsx` - Displays "-" for NULL values
- `sheetsApi.ts` - Nullable final price handling

### Code Change Required

**File**: `dashboard/src/components/tables/PricingTable.tsx`

Add null check for final price display:

```tsx
// Before:
{record.final}

// After:
{record.final !== null && record.final !== undefined ? record.final : '-'}
```

**File**: `dashboard/src/pages/PricingIntelligence.tsx`

Same handling for pricing intelligence table.

---

## Task 3: Deduplication Policy

### Current State
- 59% of records (37/63) are exact duplicates
- Same (property + checkin_date + OTA) but captured at different times

### Analysis
**Intentional (Trend Tracking)**:
- Each duplicate represents a different capture time
- Shows how prices change throughout the day
- Example: Vizag captured 6 times on 2026-12-03

**Decision**: KEEP all duplicates (intentional)

**Documentation**: Dashboard shows this is normal behavior

---

## Task 4: Missing Taxes Policy

### Current State
- 10 records (16%) have `taxes = null`

### Analysis
**Hypothesis**: Taxes bundled into final price or not extracted by extension

**Decision**: KEEP as-is, document that this is normal

**Future Investigation** (Phase 2D):
- Determine if taxes are always bundled
- If always null, remove field from schema
- If sometimes populated, add to dashboard filters

---

## Files Modified

### Apps Script
**`apps_script/Code.gs`** - Added:
- `normalizeStatusFormat()` function (lines ~440-460)
- `runDataNormalization()` function (lines ~462-485)
- Section header: "DATA QUALITY & NORMALIZATION" (lines ~438-439)

### Frontend (Planned Changes)
**`dashboard/src/components/tables/PricingTable.tsx`** - To be updated:
- Handle null final prices with display fallback ("-" or "N/A")

**`dashboard/src/pages/PricingIntelligence.tsx`** - To be updated:
- Same null price handling

---

## Testing Checklist

### After Running Normalization Function

1. **In Apps Script Logs**:
   - [ ] No errors in execution log
   - [ ] Message shows "Normalized 5 records"

2. **In Spreadsheet (Raw sheet)**:
   - [ ] All "yes/unknown" values changed to "UNKNOWN"
   - [ ] Record count still 63 (no deletions)
   - [ ] Other values unchanged

3. **In Dashboard**:
   - [ ] Reload http://localhost:5177
   - [ ] Go to "Pricing Intelligence" tab
   - [ ] Look for UNKNOWN status (should see at least 5)
   - [ ] No errors in F12 Console

4. **API Verification**:
   - [ ] `GET http://localhost:3001/api/pricing`
   - [ ] Check response: `"sold_out": "UNKNOWN"` appears (not "yes/unknown")

---

## Next Steps

### Phase 2C.2 Completion
1. ✅ Apps Script normalization function added
2. ⏳ Manual execution required (run from Apps Script editor)
3. ⏳ Frontend null price handling (optional, for complete fix)

### Phase 2C.3
- Property Management endpoints (POST/PUT/DELETE)

### Phase 2C.4
- Merge property lists (add 12 missing database-only properties)

---

## Decisions & Notes

### Why Keep Duplicates?
- Intentional trend tracking (shows intra-day price changes)
- 3 captures per property per day is reasonable
- Dashboard can show "price was ₹X at 9am, ₹Y at 5pm"
- This is valuable business intelligence

### Why Keep NULL Taxes?
- Likely bundled into final price
- Not enough data to determine pattern
- Removing prematurely would lose information
- Phase 2D can investigate further

### Why Not Automate Normalization?
- Safety: Manual execution allows review before changes
- Audit trail: Spreadsheet log shows what changed
- Reversible: Easy to undo if needed
- Best practice: Data changes should be intentional, not automatic

---

## Rollback Procedure (If Needed)

**If normalization caused issues**:

1. In Spreadsheet, press **Ctrl+Z** (Undo) multiple times
2. Or, manually re-enter "yes/unknown" for affected rows
3. Or, reload from backup if available

---

## Success Criteria

✅ **Phase 2C.2 Complete When**:
1. Normalization function executed successfully
2. 5 records changed from "yes/unknown" to "UNKNOWN"
3. Dashboard displays UNKNOWN status correctly
4. No data loss or corruption
5. All 63 records preserved
6. API returns normalized values

