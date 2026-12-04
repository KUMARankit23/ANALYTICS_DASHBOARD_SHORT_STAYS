# Phase 2B Raw Sheet Data Quality Audit Plan

**Status:** Analysis Plan - Requires User Data Input  
**Date:** December 3, 2026  
**Constraint:** No data will be modified or deleted

---

## SECTION 1: RAW SHEET ANALYSIS REQUEST

To complete the data quality audit, I need you to provide information about the Raw sheet in your Google Sheets.

### What to Check in Google Sheets

**Step 1: Open Google Sheet**
1. Go to your Google Sheet
2. Find the "Raw" tab (sheet)
3. Examine the data

### What to Report

Please provide:

```
1. RECORD COUNT
   Question: How many rows are in the Raw sheet?
   (Excluding header - just data rows)
   Your answer: _____ records

2. DATE RANGE
   Question: What dates do the records cover?
   Example: "December 1-3, 2026" or "Only December 3, 2026"
   Your answer: _____________________

3. CAPTURED DATA
   Question: Look at a few records. For each, verify:
   - captured_at: Has timestamp? (YES/NO)
   - checkin: Has date? (YES/NO)
   - property: Has property name? (YES/NO)
   - site: Has OTA (housr/makemytrip/goibibo)? (YES/NO)
   - final: Has final price? (YES/NO)
   - sold_out: Has status (YES/NO)? (YES/NO)

4. PRICING FIELD COMPLETENESS
   Question: Looking at the records:
   - How many have BOTH listed AND final prices?
   - How many have ONLY final (no listed)?
   - How many have NEITHER (blank prices)?
   - How many show sold_out = "YES"?

5. TAX & DISCOUNT FIELDS
   Question:
   - Most records have taxes? (YES/NO)
   - Most records have coupon amounts? (YES/NO)
   - Any records with blank/zero taxes?
   - Any records with blank/zero coupon?

6. COMPLETENESS CHECK
   Question: Any records where:
   - Final price exists but captured_at is blank?
   - Captured_at exists but final price is blank?
   - Sold_out = "YES" but price is non-zero?
   - Other unusual combinations?

7. DUPLICATE ANALYSIS
   Question: Looking for exact duplicates:
   - Same property + checkin + site + final_price appearing multiple times?
   - Same captured_at timestamp appearing multiple times?
   - Any records that look like exact copies?
```

---

## SECTION 2: WHAT I'LL DO ONCE I HAVE THE DATA

### A. Duplicate Detection

**Check for:**
- Exact duplicate rows (all fields identical)
- Same property + checkin + site on same day
- Same captured timestamp (indicates same capture session)

**Report:**
- Number of potential duplicates
- Which records are duplicated
- Likely causes (manual recapture, error, etc.)

### B. Availability Status Validation

**Check for:**
- sold_out field values: should be "YES" or "NO" only
- Any records with other values (blank, 0, false, etc.)
- Records where sold_out = "YES" but price is populated

**Report:**
- Records with invalid sold_out values
- Records with conflicting status/price data

### C. Pricing Completeness

**Check for:**
- final price: NULL vs populated
- taxes: NULL vs populated
- coupon_amount: NULL vs populated
- Blank prices (should stay blank, not 0)
- Prices that don't add up (listed - discount + coupon + tax ≠ final)

**Report:**
- Summary of complete vs incomplete records
- Records with mathematical errors
- Null price counts (expected)

### D. Data Integrity Checks

**Will preserve:**
- ✅ All original timestamps (unchanged)
- ✅ All original prices (unchanged)
- ✅ All original fields (unchanged)
- ✅ All records (no deletions)

**Will identify but NOT modify:**
- Potential duplicates
- Incomplete records
- Invalid values
- Mathematical inconsistencies

### E. Statistics Report

Will provide:
- Total records: ____
- By site:
  - Housr: ____ records
  - MakeMyTrip: ____ records
  - Goibibo: ____ records
- By property: ____ unique properties
- By status:
  - Available: ____ records
  - Sold-out: ____ records
  - Unknown: ____ records
- Pricing distribution:
  - Complete pricing: ____ %
  - Missing prices: ____ %
  - Missing taxes: ____ %

---

## SECTION 3: DASHBOARD DISPLAY PREPARATION

Once data quality is known, I'll prepare dashboard to show:

**For Available Records:**
- Full pricing breakdown (listed, discount, coupon, tax, final)
- Chart with price trends

**For Sold-Out Records:**
- Status badge: "🔴 SOLD OUT"
- Timestamp when marked sold-out
- No price display

**For Incomplete Records:**
- Status badge: "⚠️ INCOMPLETE"
- Show available fields
- Note which fields are missing

**For Unknown/Invalid Records:**
- Status badge: "❓ UNKNOWN"
- Show raw data
- Flag for manual review

---

## SECTION 4: TESTING APPROACH

**Once I have the data, I will:**

1. **Manually Review** (5-10 sample records)
   - Check each field value
   - Look for patterns
   - Identify any anomalies

2. **Statistical Analysis** (all records)
   - Count completeness %
   - Count duplicates
   - Count by category

3. **Data Quality Report** (findings only)
   - No changes made
   - No deletions
   - No modifications

4. **Dashboard Rendering Test** (after audit)
   - Verify dashboard shows all records
   - Verify correct status displayed
   - Verify calculations correct

---

## SECTION 5: EXPECTED OUTCOMES

### Best Case Scenario
- All records: Complete
- No duplicates found
- All prices populated correctly
- All taxes populated
- Dashboard renders correctly

### Likely Scenario
- Some records: Complete
- Some records: Missing taxes or coupon
- Some records: Sold-out status
- Few/no duplicates
- Dashboard handles mixed data

### Worst Case Scenario
- Many incomplete records
- Many duplicates
- Invalid status values
- Pricing inconsistencies
- Dashboard needs special handling

---

## SECTION 6: NO ACTION YET

**Current Status:**
- ✅ Audit plan created
- ✅ Ready to analyze once you provide data
- ✅ No records examined yet
- ✅ No changes possible without data

**Waiting for:**
Your report on the Raw sheet (answers to questions in SECTION 1)

---

## USER ACTION REQUIRED

**Please examine your Google Sheet Raw tab and answer:**

1. How many total records?
2. What date range do they cover?
3. Do most records have:
   - Timestamps? YES / NO
   - Final prices? YES / NO
   - Taxes? YES / NO
4. Any records with sold_out = "YES"?
5. Any obvious duplicates you've noticed?
6. Any other unusual data patterns?

**Once you provide this information, I'll:**
- Complete the full data quality audit
- Generate statistics
- Prepare dashboard test plan
- Report findings

---

**Status:** ⏳ AWAITING YOUR DATA INPUT

**Next Step:** Examine Raw sheet and provide answers above

