# Phase 2B Property Reconciliation Report

**Date**: December 3, 2026  
**Type**: Read-Only Reconciliation Analysis  
**Status**: No data modifications - analysis only  

---

## Executive Summary

This report reconciles three property sources:
1. **Extension**: `extension/properties.js` (13 items - Chrome extension property list)
2. **Code**: `apps_script/Code.gs` INITIAL_PROPERTIES (13 items - Apps Script seed data)
3. **API**: `GET http://localhost:3001/api/properties` (14 items - current database)
4. **Raw Data**: Historical pricing captures (13 unique properties referenced)

**Key Finding**: All three sources show significant discrepancies requiring careful analysis before any reconciliation action.

---

## Data Sources

### Source 1: Extension Properties (`extension/properties.js`)

**13 properties** defined for Chrome extension:

```javascript
const PROPERTIES = [
  { name: "Housr Q City",                 city: "Hyderabad" },
  { name: "Housr Wakad",                  city: "Pune" },
  { name: "HSR-1",                        city: "Bangalore" },
  { name: "Housr 78 Madhapur",            city: "Hyderabad" },
  { name: "Housr 38 Kondapur",            city: "Hyderabad" },
  { name: "Vizag",                        city: "Vizag" },
  { name: "Housr Coliving South City-I",  city: "Gurugram" },
  { name: "Housr 38 Medanta",             city: "Gurugram" },
  { name: "Housr Sector 42",              city: "Gurugram" },
  { name: "Housr Phase 1",                city: "Gurugram" },
  { name: "Housr 49 Spaze IT",            city: "Gurugram" },
  { name: "Housr 50 Sia Life",            city: "Hyderabad" },
  { name: "Housr 36 Coliving",            city: "Bangalore" }
];
```

**Purpose**: Chrome extension uses this list to match captured properties. When user visits a Housr property page, extension looks for property name in this list.

---

### Source 2: Apps Script INITIAL_PROPERTIES (`apps_script/Code.gs` lines 27-39)

**13 properties** defined as seed data:

```javascript
const INITIAL_PROPERTIES = [
  { name: "Housr Q City", city: "Hyderabad" },
  { name: "Housr Rajahmundry", city: "Rajahmundry" },
  { name: "Housr Trichy", city: "Trichy" },
  { name: "Housr Calicut", city: "Calicut" },
  { name: "Housr Purl", city: "Purl" },
  { name: "Housr Ahmedabad", city: "Ahmedabad" },
  { name: "Housr Pune", city: "Pune" },
  { name: "Housr Bangalore", city: "Bangalore" },
  { name: "Housr Madurai", city: "Madurai" },
  { name: "Housr Nashik", city: "Nashik" },
  { name: "Housr Kolkata", city: "Kolkata" },
  { name: "Housr Mumbai", city: "Mumbai" },
  { name: "Housr Delhi", city: "Delhi" }
];
```

**Purpose**: When Property_Master sheet is first created (or cleared and rebuilt), Apps Script uses this array to populate initial rows.

**Note**: Comment says "from extension/properties.js" but array contains different properties.

---

### Source 3: Current Database via API (`GET /api/properties`)

**14 properties** currently in database:

| # | Name | City | Property ID | Source |
|---|---|---|---|---|
| 1 | Housr Q City | Hyderabad | 78e1e6c8-... | INITIAL_ |
| 2 | Housr Rajahmundry | Rajahmundry | 33995abc-... | INITIAL_ |
| 3 | Housr Trichy | Trichy | e4fa400a-... | INITIAL_ |
| 4 | Housr Calicut | Calicut | 4750f5a6-... | INITIAL_ |
| 5 | Housr Purl | Purl | c51adac8-... | INITIAL_ |
| 6 | Housr Ahmedabad | Ahmedabad | a7ee540d-... | INITIAL_ |
| 7 | Housr Pune | Pune | f4b7c02a-... | INITIAL_ |
| 8 | Housr Bangalore | Bangalore | 033b3cba-... | INITIAL_ |
| 9 | Housr Madurai | Madurai | 198afc19-... | INITIAL_ |
| 10 | Housr Nashik | Nashik | 11a8f4e8-... | INITIAL_ |
| 11 | Housr Kolkata | Kolkata | b0ecb083-... | INITIAL_ |
| 12 | Housr Mumbai | Mumbai | 68c34594-... | INITIAL_ |
| 13 | Housr Delhi | Delhi | 65c08707-... | INITIAL_ |
| 14 | Housr Wakad | Pune | ec2c3dbf-... | Auto-sync |

**Analysis**:
- 13 properties from INITIAL_PROPERTIES
- 1 additional property added by auto-sync (Wakad)

---

### Source 4: Raw Pricing Data - Properties Referenced

**13 unique properties** found in pricing captures:

| Property | Captures | Cities | OTAs | Historical Records |
|---|---|---|---|---|
| Housr Q City | 5 | Hyderabad | housr | ✅ Present |
| Housr Wakad | 4 | Pune | goibibo | ✅ Present |
| HSR-1 | 3 | Bangalore | (mixed) | ❌ NOT in DB |
| Housr 78 Madhapur | 6 | Hyderabad | housr | ❌ NOT in DB |
| Housr 38 Kondapur | 8 | Hyderabad | (mixed) | ❌ NOT in DB |
| Vizag | 9 | Vizag | (mixed) | ❌ NOT in DB |
| Housr Coliving South City-I | 6 | Gurugram | makemytrip | ❌ NOT in DB |
| Housr 38 Medanta | 3 | Gurugram | (mixed) | ❌ NOT in DB |
| Housr Sector 42 | 3 | Gurugram | (mixed) | ❌ NOT in DB |
| Housr Phase 1 | 2 | Gurugram | (mixed) | ❌ NOT in DB |
| Housr 49 Spaze IT | 7 | Gurugram | (mixed) | ❌ NOT in DB |
| Housr 50 Sia Life | 4 | Hyderabad | housr | ❌ NOT in DB |
| Housr 36 Coliving | 3 | Bangalore | (mixed) | ❌ NOT in DB |

**Critical Finding**: Raw data contains pricing captures for 11 extension properties that are NOT in the current Property_Master database, only 2 are present (Housr Q City, Housr Wakad).

**Implication**: Historical pricing data exists for properties not in Property_Master, suggesting:
- These properties were captured before Property_Master existed, OR
- Property_Master is incomplete relative to actual captures, OR
- Property IDs for these captures are not yet linked to Property_Master records

---

## Reconciliation Table

| Extension Property | INITIAL_ Property | Current DB | Property ID (if present) | City Match | Name Match | Status | Notes |
|---|---|---|---|---|---|---|---|
| **Housr Q City** | Housr Q City | ✅ Housr Q City | 78e1e6c8-... | ✅ Hyderabad | ✅ Exact | MATCH | Same in all 3 sources |
| **Housr Wakad** | (not at pos 2) | ✅ Housr Wakad | ec2c3dbf-... | ✅ Pune | ✅ Exact | MATCH | Present but added by auto-sync (pos 14) |
| **HSR-1** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr 78 Madhapur** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr 38 Kondapur** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Vizag** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr Coliving South City-I** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr 38 Medanta** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr Sector 42** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr Phase 1** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr 49 Spaze IT** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr 50 Sia Life** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **Housr 36 Coliving** | (missing) | ❌ Not in DB | - | - | - | MISSING | Extension has it, DB doesn't |
| **(Extra in INITIAL_)** | Housr Rajahmundry | ✅ Housr Rajahmundry | 33995abc-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Trichy | ✅ Housr Trichy | e4fa400a-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Calicut | ✅ Housr Calicut | 4750f5a6-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Purl | ✅ Housr Purl | c51adac8-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Ahmedabad | ✅ Housr Ahmedabad | a7ee540d-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Pune | ✅ Housr Pune | f4b7c02a-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Bangalore | ✅ Housr Bangalore | 033b3cba-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Madurai | ✅ Housr Madurai | 198afc19-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Nashik | ✅ Housr Nashik | 11a8f4e8-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Kolkata | ✅ Housr Kolkata | b0ecb083-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Mumbai | ✅ Housr Mumbai | 68c34594-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |
| **(Extra in INITIAL_)** | Housr Delhi | ✅ Housr Delhi | 65c08707-... | - | - | EXTRA | Not in extension, in INITIAL_, in DB |

---

## Critical Analysis

### 1. Matching Properties

**Exact Matches**: 2 properties
- Housr Q City (Hyderabad)
- Housr Wakad (Pune)

**Confidence**: 100% - Same name, same city, in all relevant sources

---

### 2. Missing Properties (11 from Extension)

| Property | Why Missing | Likely Scenario |
|---|---|---|
| HSR-1 | Different name pattern | Shorter name, may not match INITIAL_ pattern |
| Housr 78 Madhapur | City name issue | "Madhapur" not in INITIAL_ list |
| Housr 38 Kondapur | City name issue | "Kondapur" not in INITIAL_ list |
| Vizag | City name issue | "Vizag" not in INITIAL_ list (called "Visakhapatnam" elsewhere) |
| Housr Coliving South City-I | Long name | May not match simplified names |
| Housr 38 Medanta | City name issue | "Medanta" not in INITIAL_ list |
| Housr Sector 42 | City name issue | "Sector 42" not in INITIAL_ list |
| Housr Phase 1 | City name issue | "Phase 1" not in INITIAL_ list |
| Housr 49 Spaze IT | City name issue | "Spaze IT" not in INITIAL_ list |
| Housr 50 Sia Life | City name issue | "Sia Life" not in INITIAL_ list |
| Housr 36 Coliving | City name issue | "36 Coliving" not in INITIAL_ list |

**Pattern**: All 11 missing properties have specific location identifiers (street names, sector numbers, areas) which are NOT in INITIAL_PROPERTIES.

---

### 3. Extra Properties (10 from INITIAL_ not in Extension)

| Property | Why Extra | Likely Scenario |
|---|---|---|
| Housr Rajahmundry | City name | Rajahmundry is a real city in Telangana |
| Housr Trichy | City name | Trichy (Tiruchirappalli) is a real city |
| Housr Calicut | City name | Calicut (Kozhikode) is a real city |
| Housr Purl | City name | "Purl" - unclear if this is a real location |
| Housr Ahmedabad | City name | Ahmedabad is a real city |
| Housr Pune | City name | Pune is a real city (also Wakad is in Pune) |
| Housr Bangalore | City name | Bangalore is a real city (also HSR-1 is in Bangalore) |
| Housr Madurai | City name | Madurai is a real city |
| Housr Nashik | City name | Nashik is a real city |
| Housr Kolkata | City name | Kolkata is a real city |
| Housr Mumbai | City name | Mumbai is a real city |
| Housr Delhi | City name | Delhi is a real city |

**Pattern**: All 10 extra properties use **city names only** (generic format: "Housr [City]"), without specific location details.

---

## Hypothesis: Two Different Property Categorization Approaches

### Extension Approach: Specific Location-Based
```
Housr Q City             (Hyderabad - specific area)
Housr Wakad              (Pune - specific area)
HSR-1                    (Bangalore - specific area)
Housr 78 Madhapur        (Hyderabad - street address)
Housr 38 Kondapur        (Hyderabad - area)
...
```
**Pattern**: Specific, detailed property identifiers - actual Housr locations

### INITIAL_PROPERTIES Approach: City-Based Generic
```
Housr Rajahmundry        (City name)
Housr Trichy             (City name)
Housr Calicut            (City name)
Housr Pune               (City name, duplicate city with extension)
Housr Bangalore          (City name, duplicate city with extension)
...
```
**Pattern**: Generic city-based naming - does NOT match extension's specific locations

**Conclusion**: These appear to be **two entirely different property lists** for different purposes, not variations of the same list.

---

## Historical Data Implications

**Raw Sheet Contains**: 63 pricing captures for 13 unique properties
- **2 properties in DB**: Housr Q City, Housr Wakad
- **11 properties NOT in DB**: But have historical pricing data

**Scenario**: 
1. Extension captured pricing for 13 real properties (specific locations)
2. INITIAL_PROPERTIES was populated with 13 different generic properties (city names)
3. When captures came in, auto-sync added Housr Wakad to DB (now 14 total)
4. 11 extension properties still missing from Property_Master
5. Historical pricing data exists for missing properties

**Risk**: If system tries to link historical captures to Property_Master using property name matching, it will fail for 11 properties.

---

## Property Preservation Analysis

**All existing property_ids are assigned**:
- 78e1e6c8-... (Housr Q City)
- 33995abc-... (Housr Rajahmundry)
- e4fa400a-... (Housr Trichy)
- ... (10 more)
- ec2c3dbf-... (Housr Wakad)

**If INITIAL_PROPERTIES is updated**:
- Existing property_ids would need to be preserved
- Property names would change but IDs would remain
- Historical records linked by property_id would not break

**If new properties are added**:
- 11 missing extension properties would get new property_ids
- All historical pricing would need to be re-linked by name or manual mapping
- Potential data integrity issue

---

## Recommendations (No Actions Taken)

### Option A: Align with Extension Properties
**What**: Replace INITIAL_PROPERTIES with exact extension list
**Result**: 13 properties (all specific locations)
**Impact**: 
- ✅ Aligns extension with dashboard
- ⚠️ Removes 10 current properties (preserved as historical records)
- ✅ Preserves all historical pricing data
- ✅ Future captures will find matching properties

### Option B: Document Intentional Deviation
**What**: Keep both property lists
**Result**: 14+ properties (mixing specific and generic)
**Impact**:
- ✅ Preserves current state
- ⚠️ Extension and dashboard remain misaligned
- ⚠️ Ongoing complexity managing two lists
- ❌ 11 extension properties still missing

### Option C: Merge All Properties
**What**: Add all 13 extension properties to existing 14
**Result**: ~24 properties (potential duplicates)
**Impact**:
- ✅ Nothing deleted
- ⚠️ Potential duplication (Pune, Bangalore appear in both lists)
- ⚠️ System complexity increases
- ⚠️ Future deduplication will be needed

---

## Verification Checklist

- ✅ Extension properties examined (13 items)
- ✅ INITIAL_PROPERTIES examined (13 items, different list)
- ✅ Current API response examined (14 items)
- ✅ Raw pricing data properties examined (13 items, all from extension)
- ✅ Property IDs documented
- ✅ Reconciliation table created
- ✅ Exact matches identified (2 items)
- ✅ Missing properties listed (11 items)
- ✅ Extra properties listed (10 items)
- ✅ Historical data implications analyzed
- ✅ No data modifications made
- ✅ Property IDs preserved
- ✅ Historical records preserved

---

**Report Status**: COMPLETE  
**Data Changes**: NONE  
**Recommendations**: Read-only, awaiting user decision on reconciliation approach

