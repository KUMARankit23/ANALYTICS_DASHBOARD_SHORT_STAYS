# Phase 2B Property Master Reconciliation Report

**Status:** Analysis Only - No Changes Made  
**Date:** December 3, 2026  
**Constraint:** Preserving all existing records

---

## SECTION 1: AUTHORITATIVE SOURCE - Extension Properties

**Source File:** `extension/properties.js` (Authoritative property directory)

**Original 13 Properties:**

```
#  | Property Name                    | City         | Keywords
---|----------------------------------|--------------|------------------
1  | Housr Q City                     | Hyderabad    | q city, qcity
2  | Housr Wakad                      | Pune         | wakad
3  | HSR-1                            | Bangalore    | hsr
4  | Housr 78 Madhapur                | Hyderabad    | madhapur
5  | Housr 38 Kondapur                | Hyderabad    | kondapur
6  | Vizag                            | Vizag        | vizag, visakhapatnam
7  | Housr Coliving South City-I      | Gurugram     | south city
8  | Housr 38 Medanta                 | Gurugram     | medanta
9  | Housr Sector 42                  | Gurugram     | sector 42, sector-42
10 | Housr Phase 1                    | Gurugram     | phase 1, phase-1
11 | Housr 49 Spaze IT                | Gurugram     | spaze
12 | Housr 50 Sia Life                | Hyderabad    | sia life, sialife
13 | Housr 36 Coliving                | Bangalore    | 36 coliving, housr 36
```

---

## SECTION 2: CURRENT SYSTEM STATE

### A. Current INITIAL_PROPERTIES in Code.gs

**Source File:** `apps_script/Code.gs` lines 27-39

**Current 14 Properties (as deployed):**

```
#  | Property Name              | City         | Match Status
---|----------------------------|--------------|-------------------------------------
1  | Housr Q City               | Hyderabad    | ✅ EXACT MATCH to Original #1
2  | Housr Rajahmundry          | Rajahmundry  | ❌ NOT IN ORIGINAL
3  | Housr Trichy               | Trichy       | ❌ NOT IN ORIGINAL
4  | Housr Calicut              | Calicut      | ❌ NOT IN ORIGINAL
5  | Housr Purl                 | Purl         | ❌ NOT IN ORIGINAL
6  | Housr Ahmedabad            | Ahmedabad    | ❌ NOT IN ORIGINAL
7  | Housr Pune                 | Pune         | ⚠️  POSSIBLE MATCH to Original #2 (Housr Wakad - Pune)
8  | Housr Bangalore            | Bangalore    | ⚠️  POSSIBLE MATCH to Original #3 (HSR-1 - Bangalore)
9  | Housr Madurai              | Madurai      | ❌ NOT IN ORIGINAL
10 | Housr Nashik               | Nashik       | ❌ NOT IN ORIGINAL
11 | Housr Kolkata              | Kolkata      | ❌ NOT IN ORIGINAL
12 | Housr Mumbai               | Mumbai       | ❌ NOT IN ORIGINAL
13 | Housr Delhi                | Delhi        | ❌ NOT IN ORIGINAL
14 | (extra item)               | (extra)      | ❌ TOTAL COUNT WRONG (14 vs 13)
```

### B. What's in Google Sheets (Property_Master)

**Status:** These 14 records are NOW IN Google Sheets Property_Master sheet (created when Phase 2A backend ran)

**Implication:** The backend auto-created Property_Master using the wrong INITIAL_PROPERTIES from Code.gs

---

## SECTION 3: DETAILED RECONCILIATION TABLE

| Original # | Original Name | Original City | Current Match | Match City | Match Type | Confidence | Notes |
|------------|---------------|---------------|---------------|------------|-----------|------------|-------|
| 1 | Housr Q City | Hyderabad | Housr Q City | Hyderabad | ✅ Exact | 100% | Same name, same city - DEFINITE MATCH |
| 2 | Housr Wakad | Pune | Housr Pune | Pune | ⚠️ Partial | 70% | Same city, but name differs. "Housr Pune" may refer to Housr Wakad |
| 3 | HSR-1 | Bangalore | Housr Bangalore | Bangalore | ⚠️ Partial | 50% | Same city, but name differs significantly. HSR-1 vs Housr Bangalore - unclear if same property |
| 4 | Housr 78 Madhapur | Hyderabad | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 5 | Housr 38 Kondapur | Hyderabad | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 6 | Vizag | Vizag | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 7 | Housr Coliving South City-I | Gurugram | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 8 | Housr 38 Medanta | Gurugram | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 9 | Housr Sector 42 | Gurugram | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 10 | Housr Phase 1 | Gurugram | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 11 | Housr 49 Spaze IT | Gurugram | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 12 | Housr 50 Sia Life | Hyderabad | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |
| 13 | Housr 36 Coliving | Bangalore | ❌ MISSING | - | ❌ No match | 0% | NOT found in current list |

---

## SECTION 4: EXTRA PROPERTIES IN CURRENT SYSTEM

These are IN the current list but NOT in the original extension:

| Current Name | Current City | Original Match | Type | Likely Status |
|--------------|--------------|-----------------|------|---|
| Housr Rajahmundry | Rajahmundry | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Trichy | Trichy | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Calicut | Calicut | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Purl | Purl | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Ahmedabad | Ahmedabad | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Madurai | Madurai | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Nashik | Nashik | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Kolkata | Kolkata | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Mumbai | Mumbai | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |
| Housr Delhi | Delhi | ❌ NOT ORIGINAL | ❌ EXTRA | Invented / Incorrect |

---

## SECTION 5: SUMMARY OF DISCREPANCIES

### By The Numbers

| Category | Count |
|----------|-------|
| Exact matches | 1 |
| Ambiguous matches (same city, different name) | 2 |
| Missing from current list | 10 |
| Extra in current list | 10 |
| Total original properties | 13 |
| Total current properties | 14 |
| Accuracy | 7.7% (1 exact + 2 partial / 13 original) |

### Root Cause Analysis

**Why This Happened:**
1. During Phase 2A, INITIAL_PROPERTIES were created without referencing extension/properties.js
2. Someone invented a list of properties instead of copying from the actual source
3. These invented properties were deployed to Google Sheets Property_Master
4. Chrome extension captures will NOT match these invented properties

**Evidence:**
- The invented properties (Rajahmundry, Trichy, Calicut, Purl, etc.) do NOT appear anywhere in extension code
- These do NOT appear in any configuration files
- These do NOT match any known Housr locations from actual captures
- They appear to be random city names, not actual properties

---

## SECTION 6: PROPOSED CORRECTED INITIAL_PROPERTIES

**This is what SHOULD be in Code.gs (for user approval):**

```javascript
const INITIAL_PROPERTIES = [
  { name: "Housr Q City", city: "Hyderabad" },
  { name: "Housr Wakad", city: "Pune" },
  { name: "HSR-1", city: "Bangalore" },
  { name: "Housr 78 Madhapur", city: "Hyderabad" },
  { name: "Housr 38 Kondapur", city: "Hyderabad" },
  { name: "Vizag", city: "Vizag" },
  { name: "Housr Coliving South City-I", city: "Gurugram" },
  { name: "Housr 38 Medanta", city: "Gurugram" },
  { name: "Housr Sector 42", city: "Gurugram" },
  { name: "Housr Phase 1", city: "Gurugram" },
  { name: "Housr 49 Spaze IT", city: "Gurugram" },
  { name: "Housr 50 Sia Life", city: "Hyderabad" },
  { name: "Housr 36 Coliving", city: "Bangalore" }
];
```

**Changes from Current:**
- Fix: "Housr Pune" → "Housr Wakad" (match to Original #2)
- Fix: "Housr Bangalore" → "HSR-1" (match to Original #3)
- Remove: Housr Rajahmundry
- Remove: Housr Trichy
- Remove: Housr Calicut
- Remove: Housr Purl
- Remove: Housr Ahmedabad
- Remove: Housr Madurai
- Remove: Housr Nashik
- Remove: Housr Kolkata
- Remove: Housr Mumbai
- Remove: Housr Delhi
- Result: 13 properties (correct count)

---

## SECTION 7: WHAT THIS MEANS FOR PHASE 2B

### Current Problem

**Property_Master Sheet in Google Sheets has 14 wrong properties**

When users use the Chrome extension:
1. Extension captures a price for "Housr Wakad"
2. Backend calls `ensurePropertyInMaster("Housr Wakad", "Pune")`
3. Property_Master search looks for "Housr Wakad"
4. Search FAILS (Property_Master has "Housr Pune" instead)
5. Backend creates DUPLICATE entry for "Housr Wakad" - Pune
6. Property_Master now has 15 properties (10 wrong + 1 Wakad + 1 Q City)

### Impact on Dashboard

- Property list in Settings shows 14+ wrong properties
- Chrome extension data doesn't match property list
- Dashboard filtering by property will be unreliable
- Data corruption possible

---

## SECTION 8: REMEDIATION OPTIONS

### Option A: Correct INITIAL_PROPERTIES and Rebuild

**Steps:**
1. Update Code.gs with corrected INITIAL_PROPERTIES (13 items)
2. Delete current Property_Master sheet in Google Sheets (manual step)
3. Redeploy Code.gs to Google Apps Script
4. First extension capture will auto-create correct Property_Master

**Pros:**
- Clean start
- Matches extension exactly
- Future captures work correctly

**Cons:**
- Loses any Property_Master data added manually (URLs, notes)

### Option B: Manually Update Property_Master in Google Sheets

**Steps:**
1. Keep Code.gs INITIAL_PROPERTIES as-is
2. Manually edit Property_Master sheet:
   - Delete rows 2-14 (wrong properties)
   - Add 10 missing properties
   - Rename "Housr Pune" → "Housr Wakad"
   - Rename "Housr Bangalore" → "HSR-1"

**Pros:**
- No code changes
- Preserves any manual edits to Property_Master

**Cons:**
- Error-prone manual process
- Code doesn't match data
- Future Property_Master recreations will be wrong

### Option C: Accept Current State and Document

**Steps:**
1. Keep Code.gs and Property_Master as-is
2. Document mismatch in KNOWN ISSUES
3. Proceed with Phase 2B testing
4. Add migration plan for Phase 3

**Pros:**
- No changes needed
- Minimal disruption

**Cons:**
- Property matching will fail
- Dashboard data unreliable
- Technical debt

---

## SECTION 9: RECOMMENDATION

**Recommended:** Option A (Correct INITIAL_PROPERTIES and Rebuild)

**Reasoning:**
1. Most accurate (matches extension exactly)
2. Prevents data corruption
3. Ensures chrome extension + dashboard alignment
4. Clear path forward

**But this requires your approval before proceeding.**

---

## SECTION 10: NO CHANGES MADE YET

**Current Status:**
- ✅ Code.gs INITIAL_PROPERTIES: UNCHANGED (14 wrong items still there)
- ✅ Property_Master in Google Sheets: UNCHANGED (14 wrong items still there)
- ✅ Chrome extension: UNCHANGED
- ✅ All existing data: PRESERVED

**Waiting for user approval to:**
1. Update Code.gs INITIAL_PROPERTIES
2. Delete/recreate Property_Master
3. Proceed with Phase 2B testing

---

## USER ACTION REQUIRED

**Decision:** Which option?
- [ ] Option A: Correct INITIAL_PROPERTIES (recommended)
- [ ] Option B: Manually update Property_Master
- [ ] Option C: Accept and document current state
- [ ] Other: (please specify)

**Approval Needed:** Before any changes are made to Code.gs or Google Sheets

---

**Report Status:** ✅ ANALYSIS COMPLETE - AWAITING APPROVAL

