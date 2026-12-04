# 🚀 Complete Deployment Guide

Deploy the sold out feature in 10 minutes.

---

## 🎯 What You're Doing

You're redeploying an updated version of Google Apps Script that includes:
- **sold_out** column in Raw tab
- **Status** column in Summary tab  
- Sold out checkbox in extension

---

## ⏱️ Timeline

| Step | Time | What |
|------|------|------|
| 1 | 2 min | Delete old deployments |
| 2 | 1 min | Create new deployment |
| 3 | 1 min | Update extension URL |
| 4 | 2 min | Test normal save |
| 5 | 2 min | Test sold out feature |
| 6 | 1 min | Verify Google Sheet |
| 7 | 1 min | Verify CSV export |
| **TOTAL** | **~10 min** | **Feature live!** |

---

## 📋 Pre-Deployment Verification

**Before you start, verify:**

- [x] Extension files updated? 
  - `popup.html` has checkbox ✅
  - `popup.js` has sold_out logic ✅
  - `Code.gs` has sold_out column ✅

- [x] You know your Google Sheet URL?
  - Should be: `https://docs.google.com/spreadsheets/d/XXXXX/`

- [x] You have the extension URL handy?
  - Current one (will be updated with new one)

- [x] You have the TOKEN?
  - Should be same as before (don't change it)

---

## 🔧 Deployment Steps

### STEP 1: Open Google Sheet

**Location:** https://docs.google.com/spreadsheets

**Action:**
1. Find your sheet: "hour short stays pricing"
2. Click to open it

**Verify:** You see the sheet with current data

---

### STEP 2: Open Apps Script Editor

**Location:** Extensions menu

**Action:**
1. Click menu: **Extensions** (top of sheet)
2. Click: **Apps Script**
3. New tab opens with the script editor

**Verify:** You see the JavaScript code

---

### STEP 3: Check if Code is Updated

**Location:** Apps Script editor

**Action:**
Look for this line in the code:
```javascript
const RAW_HEAD = ["captured_at", ..., "sold_out", "logged_in"];
```

**If you see "sold_out":** ✅ Code is updated, continue
**If NOT:** ❌ You need to replace the code first

---

### STEP 4: Delete All Old Deployments

**Location:** Deploy menu (top right)

**Action:**
1. Click: **Deploy** (top right)
2. Click: **See deployments** (or previous deployments)
3. For each deployment listed:
   - Click the trash icon 🗑️ next to it
   - Confirm deletion
4. Continue until ALL deployments are deleted

**Expected:** Empty list (no deployments shown)

**Why:** Google caches old code. Fresh start ensures new features work.

---

### STEP 5: Create New Deployment

**Location:** Deploy menu

**Action:**
1. Click: **Deploy** (top right)
2. Click: **+ New deployment** (button)

**Configure:**
1. Click the gear icon ⚙️ at top (Deployment settings)
2. Select: **Web app** (from dropdown)
3. Set "Execute as": **Your email** (the one that owns the Sheet)
4. Set "Who has access": **Anyone** (crucial for the feature)
5. Click: **Deploy** button

**Result:** New deployment created

**Wait:** 5-10 seconds for processing

---

### STEP 6: Copy New Deployment URL

**Location:** Deployment confirmation dialog

**Action:**
The dialog shows:
```
Deployment ID: AKfycbXX...
Web app
URL: https://script.google.com/macros/s/AKfycbXX.../exec
```

**Copy:** The full URL starting with `https://`

**Save:** Paste it somewhere temporarily

---

### STEP 7: Update Extension Settings

**Location:** Hotel booking page + Extension

**Action:**
1. Open any hotel booking page (Housr/MakeMyTrip/Goibibo)
2. Click extension icon 🏨 (top right of Chrome)
3. Scroll down in popup
4. Click: **Settings** (expand it)
5. Field: "Apps Script web app URL"
   - Delete old URL
   - Paste new URL (from Step 6)
6. Leave "Secret token" unchanged
7. Click outside field (auto-saves)

**Verify:** Field updates and saves ✅

---

## ✅ Testing Verification

After deployment, run these tests:

### Test 1: Normal Save (Baseline)

**Setup:**
- Go to any hotel booking page
- Expand price breakup
- Click extension

**Test:**
1. Fill: dates, property, final price
2. DON'T check "🔴 Mark as SOLD OUT"
3. Click "Save to Sheet"

**Expected:**
```
✅ Saved to Google Sheet (added/updated)
```

**Check Sheet:**
- Raw tab: New row with sold_out = NO
- Summary tab: Status = ✅ Available

**Result:** ✅ PASS or ❌ FAIL

---

### Test 2: Sold Out Feature

**Setup:**
- Go to booking page showing "Sold Out"
- Click extension

**Test:**
1. Fill: dates, property, last price
2. CHECK "🔴 Mark as SOLD OUT"
3. Click "Save to Sheet"

**Expected:**
```
✅ Saved to Google Sheet (marked sold out)
```

**Check Sheet:**
- Raw tab: New row with sold_out = YES
- Summary tab: Status = 🔴 SOLD OUT

**Result:** ✅ PASS or ❌ FAIL

---

### Test 3: CSV Export

**Setup:**
- In extension, go to Export section
- Click "Export saved data"

**Test:**
1. Click "Export as CSV"
2. File downloads
3. Open in Excel or text editor

**Check:**
- Look for Status columns (3 total - one per site)
- Should show 🔴 SOLD OUT or ✅ Available

**Result:** ✅ PASS or ❌ FAIL

---

### Test 4: Status Update

**Setup:**
- Same date + property as your sold out entry
- Item is now back in stock with new price

**Test:**
1. Fill in new price
2. DON'T check "🔴 Mark as SOLD OUT"
3. Click "Save to Sheet"

**Expected:**
```
✅ Saved to Google Sheet (updated)
```

**Check Sheet:**
- Same row (not duplicated)
- Status: ✅ Available
- Price: Updated to new price

**Result:** ✅ PASS or ❌ FAIL

---

## 📊 Expected Results

### In Extension
✅ Checkbox appears: "🔴 Mark as SOLD OUT"
✅ Checkbox works (can click it)
✅ Save with checkbox checked works

### In Google Sheet (Raw Tab)
✅ New column: "sold_out"
✅ Values: YES or NO
✅ Rows with sold_out = YES appear

### In Google Sheet (Summary Tab)
✅ New column: "Status" (after Final price)
✅ Shows: 🔴 SOLD OUT or ✅ Available
✅ Updates when you change data

### In CSV Export
✅ 3 new Status columns (Housr, MakeMyTrip, Goibibo)
✅ Shows emoji + text
✅ Matches Sheet values

---

## 🆘 Troubleshooting

### "Saved locally. Google Sheet response invalid."

**Cause:** Wrong URL or old deployment

**Fix:**
1. Check URL in extension settings
2. Verify it matches the new URL from Step 6
3. If not, copy new URL again and update

---

### "HTTP 403" or "Script function not found"

**Cause:** "Who has access" not set to Anyone

**Fix:**
1. Go to Apps Script
2. Deploy > See deployments
3. Click your deployment
4. Check "Who has access" = Anyone
5. If not, delete and create new deployment

---

### "No checkbox appears in extension"

**Cause:** Chrome cache

**Fix:**
1. Go to `chrome://extensions/`
2. Find "Housr Price Recorder"
3. Click reload button
4. Reopen extension

---

### "Status column doesn't appear in Sheet"

**Cause:** Old deployment still active

**Fix:**
1. Delete all deployments again
2. Wait 30 seconds
3. Create completely new deployment
4. Use new URL in extension

---

## ✨ Success Checklist

Before declaring success:

- [x] New deployment created
- [x] Old deployments deleted
- [x] Extension URL updated
- [x] Normal save works (✅ Available)
- [x] Sold out save works (🔴 SOLD OUT)
- [x] Raw tab has sold_out column
- [x] Summary tab has Status column
- [x] CSV export has Status columns
- [x] Can update status when item changes

**All checked?** ✅ **Feature is live!**

---

## 🎉 You're Done!

The sold out feature is now active. You can:

✅ Mark properties as sold out
✅ Preserve prices when sold out
✅ Track availability in Google Sheet
✅ Export availability to CSV
✅ Update status when items come back in stock

**Start using it!** 🏨

---

## 📞 Still Issues?

Read one of these:
- **TROUBLESHOOTING.md** - 15+ common issues
- **SOLD_OUT_FEATURE.md** - Feature details
- **DEPLOY_NOW.md** - Detailed step-by-step

---

**Deployment Complete! 🚀**
