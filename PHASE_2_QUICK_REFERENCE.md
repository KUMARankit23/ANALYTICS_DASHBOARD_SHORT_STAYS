# Phase 2: Quick Reference Guide

## 📋 System Overview

```
Chrome Extension (popup.js)
    ↓ Captures prices from OTA websites
    ↓ Sends JSON payload with TOKEN
    ↓
Google Apps Script (Code.gs)
    ↓ Validates TOKEN
    ↓ Appends Raw sheet (append-only)
    ↓ Updates Summary sheet (rolling)
    ↓ Syncs to Property_Master sheet (new)
    ↓
Google Sheets
    ├─ Raw (18 cols) - Historical record
    ├─ Summary (22 cols) - Latest by date/property
    └─ Property_Master (13 cols) - Property metadata [NEW]
    ↓
React Dashboard (sheetsApi.ts)
    ↓ Fetches real data via Apps Script
    ↓ Displays pricing & trends
    ↓ Allows property URL management
```

---

## 🔐 Authentication

**TOKEN Storage:**
- Stored in: Google Apps Script Properties Service (secure)
- Not in: Code, frontend, or version control
- Access: `PropertiesService.getScriptProperties().getProperty("TOKEN")`
- Sent by: Chrome extension (in every request)
- Used by: Apps Script validation

**Where TOKEN goes:**
- doPost: In JSON body `{token: "SECRET", ...}`
- doGet: In query param `?token=SECRET&action=...`

---

## 📊 Data Structure

### Raw Sheet (Append-only log)
```
Columns: 18
captured_at | checkin | checkout | property | city | site | 
plan | listed | property_discount | after_discount | 
coupon_name | coupon_amount | taxes | final | 
computed_total | mismatch | sold_out | logged_in
```

### Summary Sheet (Rolling snapshot)
```
Row 1: Headers: Date | Property | City | Housr | (blank×5) | MMT | (blank×5) | Goibibo | (blank×5) | Updated
Row 2: Sub-headers: (blank×3) | Listed | After disc | Coupon | Tax | Final | Status | ... (repeated)
Frozen: Left 3 cols, Top 2 rows
```

### Property_Master Sheet (NEW)
```
Columns: 13
property_id | property_name | city | is_active | 
housr_url | makemytrip_url | goibibo_url |
housr_property_id | makemytrip_id | goibibo_id |
created_at | updated_at | notes
```

---

## 🔄 Data Flow (Phase 2)

### A. Pricing Capture (Existing)
```
1. User opens OTA website
2. Clicks Chrome extension
3. popup.js extracts prices
4. User clicks "Save to Sheet"
5. payload sent: POST doPost(e)
6. Apps Script validates TOKEN
7. appendRaw() - saves to Raw sheet
8. upsertSummary() - updates Summary sheet
9. ensurePropertyInMaster() - [NEW] adds to Property_Master if missing
10. Returns: {ok: true, action: "added"}
```

### B. Dashboard View (New for Phase 2)
```
1. React dashboard loads
2. sheetsApi.ts calls: GET doGet?action=pricing&token=TOKEN
3. Apps Script validates TOKEN
4. getPricingRecords() queries Raw sheet
5. Returns: JSON array of pricing records
6. React displays: Tables, charts, filters
7. User can filter by: date, property, city, OTA
```

### C. Property URL Management (New for Phase 2)
```
1. User opens Settings page
2. Clicks "Edit" on property
3. Updates: Housr URL, MMT URL, Goibibo URL
4. Clicks Save
5. React calls: POST doPost with property_update action [NEW endpoint]
6. Apps Script validates TOKEN
7. handlePropertyUpdate() updates Property_Master
8. Returns: Updated property record
9. React shows: "URLs saved"
```

---

## 🛠️ Implementation Phases

### Phase 2a: Backend Preparation
**What:** Modify Code.gs
**Time:** 1-2 hours
**Risk:** Low (additive only)

**Changes:**
1. Add `validateToken()` helper
2. Add `getProperties()` - read Property_Master
3. Add `getPricingRecords()` - read Raw with filters
4. Add `getPricingTrends()` - aggregate data
5. Enhance `doGet()` with router
6. Update `doPost()` to sync property
7. Create Property_Master sheet

**Safety:**
- doPost() logic preserved exactly
- Extension continues working
- No data deleted or overwritten

### Phase 2b: Frontend Integration
**What:** Update React dashboard
**Time:** 2-3 hours
**Risk:** Low (UI only)

**Changes:**
1. Update sheetsApi.ts endpoints
2. Replace mock data with real
3. Remove demo data labels
4. Add error handling
5. Add loading states

### Phase 2c: Property Management
**What:** Add URL editing
**Time:** 1-2 hours
**Risk:** Low (new feature)

**Changes:**
1. Settings page form binding
2. New Apps Script endpoint
3. Update Property_Master
4. Persist and display URLs

### Phase 2d: Testing
**What:** Verify everything works
**Time:** 2-3 hours
**Risk:** None (validation)

**Tests:**
1. Extension still captures
2. Real data displays
3. Filters work
4. Trends calculate
5. URLs persist

---

## 📝 Configuration Needed

**Before Phase 2 starts, provide:**
1. Apps Script deployment URL (exact)
2. TOKEN value (what's configured)
3. Spreadsheet ID (for reference)
4. Any custom column mappings

**Example:**
```
Apps Script URL: https://script.google.com/macros/d/{SCRIPT_ID}/usercopy
TOKEN: "super-secret-token-12345"
Spreadsheet: https://docs.google.com/spreadsheets/d/{SHEET_ID}
```

---

## ✅ Verification Checklist

**After Phase 2a (Backend):**
- [ ] Property_Master sheet created
- [ ] doGet?action=properties returns data
- [ ] doGet?action=pricing returns data
- [ ] doPost still appends Raw
- [ ] Extension still works
- [ ] No errors in Apps Script

**After Phase 2b (Frontend):**
- [ ] Dashboard loads without errors
- [ ] Real prices display (not demo)
- [ ] Filters work (city, property, date)
- [ ] Charts show real data
- [ ] Tables display all columns
- [ ] Responsive layout intact

**After Phase 2c (Property URLs):**
- [ ] Settings page loads
- [ ] Can edit URLs
- [ ] URLs save to Sheets
- [ ] URLs display in dashboard
- [ ] No validation errors

**After Phase 2d (Testing):**
- [ ] Extension can still capture
- [ ] Dashboard shows latest captures
- [ ] No data loss or corruption
- [ ] All filters functional
- [ ] Error handling works

---

## 🚨 Risk Mitigation

**What could break:**
1. ❌ Apps Script errors → Check error logs
2. ❌ TOKEN mismatch → Verify TOKEN value
3. ❌ Sheet structure issues → Check column counts
4. ❌ Blank prices → Should stay blank (not 0)
5. ❌ Sold-out status → Check "YES"/"NO" values

**How to fix:**
1. Revert Code.gs to original
2. Check TOKEN configuration
3. Verify sheet structure
4. Run data validation
5. Check Raw sheet samples

**Backup:**
- All historical data preserved
- Can rollback each component
- No permanent changes

---

## 📞 Support During Phase 2

**If issues arise:**
1. Check error logs: Apps Script → Executions
2. Check data: Raw sheet → Recent rows
3. Check config: Apps Script Properties → TOKEN
4. Check logs: Chrome extension → Popup console

**Common issues:**
- "TOKEN not set" → Configure TOKEN in Apps Script
- "Invalid token" → TOKEN mismatch, check both sides
- "No data" → Check if Raw sheet has records
- "CORS error" → Apps Script deployment issue

---

## 🎯 Success Criteria

Phase 2 is complete when:

✅ **Backend:**
- Apps Script endpoints functional
- Property_Master sheet created
- TOKEN validation working
- Extension still captures

✅ **Frontend:**
- Dashboard loads real data
- Filters work correctly
- Charts display trends
- Tables show all data

✅ **Features:**
- Property URLs editable
- URLs persist to Sheets
- Dashboard reflects changes
- No data loss

✅ **Quality:**
- No console errors
- All validations pass
- Responsive design intact
- Documentation updated

---

## 🚀 Launch Checklist

**Before going live:**
- [ ] All tests pass
- [ ] No console errors
- [ ] Chrome extension works
- [ ] Dashboard displays real data
- [ ] Property URLs saved
- [ ] Data integrity verified
- [ ] Documentation complete
- [ ] Team trained on new features

**After launch:**
- [ ] Monitor error logs
- [ ] Verify extension captures
- [ ] Check dashboard data
- [ ] Gather user feedback
- [ ] Plan Phase 3 improvements

---

## 📚 Reference Files

**To modify:**
- `apps_script/Code.gs` - Add endpoints, Property_Master sync
- `dashboard/src/services/sheetsApi.ts` - Connect to real endpoints

**To reference:**
- `extension/properties.js` - 13 property list
- `extension/popup.js` - Payload structure
- `extension/parse.js` - Price extraction logic

**To read:**
- `PHASE_2_IMPLEMENTATION_PLAN.md` - Detailed design
- `VERIFICATION_AUDIT_REPORT.md` - Phase 1 results
- Current `Code.gs` - Existing implementation

---

## ⏱️ Timeline

**Estimated (after approval):**
- Day 1: Phase 2a implementation (1-2h)
- Day 1: Phase 2b implementation (2-3h)
- Day 2: Phase 2c + 2d (3-5h)
- **Total: 6-10 hours**

**Actual may vary based on:**
- Configuration availability
- Edge cases discovered
- Testing thoroughness
- Approval turnaround

---

**Status:** 🟡 AWAITING APPROVAL

**Next step:** Review PHASE_2_IMPLEMENTATION_PLAN.md and confirm:
1. Audit findings correct
2. Proposed schema acceptable
3. Security approach approved
4. Ready to begin Phase 2a

