# ✅ Sold Out Feature - Next Steps

Your sold out tracking feature is **complete and ready**. Follow these steps to activate it.

---

## 🚀 Step 1: Redeploy Google Apps Script

This is **REQUIRED** for the new feature to work.

### Open Your Google Sheet

1. Go to: https://docs.google.com/spreadsheets (your "hour short stays pricing" sheet)
2. Click: **Extensions > Apps Script**

### Deploy the Updated Code

1. Click: **Deploy > New deployment** (or see existing deployments)
2. Select:
   - **Type**: Web app
   - **Execute as**: Your email
   - **Who has access**: Anyone
3. Click: **Deploy**
4. **Copy the new deployment URL** (it will be shown)

### Update Extension Settings

1. Open any hotel booking page (Housr/MakeMyTrip/Goibibo)
2. Click the extension icon 🏨
3. Scroll to: **Settings** (expand at bottom)
4. Update the **Apps Script web app URL** field with the new URL
5. Keep the **Secret token** the same
6. Done! ✅

---

## 🧪 Step 2: Test the Feature

### Test 1: Normal Save (Available)

```
1. Open hotel booking page
2. Click extension
3. Fill: dates, property, final price
4. DON'T check "🔴 Mark as SOLD OUT"
5. Click "Save to Sheet"

Expected: ✅ Saved to Google Sheet (added/updated)
Check Sheet: Status column shows ✅ Available
```

### Test 2: Sold Out Save

```
1. Open hotel booking page
2. Click extension
3. Fill: dates, property
4. Final price: Enter last known price (or leave blank)
5. CHECK "🔴 Mark as SOLD OUT" ← THIS IS THE NEW PART
6. Click "Save to Sheet"

Expected: ✅ Saved to Google Sheet (marked sold out)
Check Sheet: Status column shows 🔴 SOLD OUT
```

### Test 3: Verify Google Sheet

**Raw Tab:**
- Look for new column: **sold_out**
- Should have: YES or NO

**Summary Tab:**
- Look for new column: **Status** (after Final price)
- Should show: 🔴 SOLD OUT or ✅ Available

**CSV Export:**
- Click "Export saved data"
- Download CSV
- Look for: "Status" columns with 🔴 SOLD OUT or ✅ Available

---

## 📋 Complete Checklist

- [ ] Redeployed Google Apps Script (new deployment)
- [ ] Copied new deployment URL
- [ ] Updated extension settings with new URL
- [ ] Tested normal save (Available)
- [ ] Tested sold out save (SOLD OUT)
- [ ] Verified Raw tab has "sold_out" column
- [ ] Verified Summary tab has "Status" column
- [ ] Verified CSV export includes Status
- [ ] Can see 🔴 SOLD OUT and ✅ Available indicators

---

## 🎯 How to Use

### When Property is Sold Out

1. **Click extension** while on booking page showing "Sold Out" or "Not Available"
2. **Fill in the data:**
   - Check-in date
   - Check-out date
   - Property name
   - Final price (optional - use last known price if available)
3. **CHECK the checkbox** "🔴 Mark as SOLD OUT"
4. **Click "Save to Sheet"**
5. **See confirmation:** "✅ Saved to Google Sheet (marked sold out)"

### When Property is Back in Stock

1. **Click extension** while on booking page showing new price
2. **Fill in:**
   - Check-in date
   - Check-out date
   - Property name
   - New final price
3. **DON'T check** "🔴 Mark as SOLD OUT"
4. **Click "Save to Sheet"**
5. **See confirmation:** "✅ Saved to Google Sheet (updated)"
6. **Google Sheet updates:** Status changes to ✅ Available, price updates

---

## 📊 What You'll See

### In Extension Popup

**Normally:**
```
Final payable: [input field]
[Save button]
```

**New - With Sold Out:**
```
Final payable: [input field]

[Checkbox] 🔴 Mark as SOLD OUT
Check if property is sold out. Last price will be recorded.

[Save button]
```

### In Google Sheet (Raw Tab)

**New Column:**
```
captured_at | checkin | checkout | property | city | site | ... | final | sold_out | logged_in
2024-12-15  | 2024-12-20 | ... | Resort XYZ | Goa | housr | ... | 2500 | YES | yes
```

### In Google Sheet (Summary Tab)

**Before:**
```
Stay date | Property | City | Housr Listed | Housr After discount | Housr Coupon | Housr Taxes | Housr Final | Last updated
```

**After (6 columns per site instead of 5):**
```
Stay date | Property | City | Housr Listed | Housr After discount | Housr Coupon | Housr Taxes | Housr Final | Housr Status | Last updated
```

**Status Values:**
- ✅ Available
- 🔴 SOLD OUT

### In CSV Export

**New Status columns** for each site:
```csv
Date,Property,City,...,Housr Status,...,MakeMyTrip Status,...,Goibibo Status
2024-12-15,Resort XYZ,Goa,...,🔴 SOLD OUT,...,✅ Available,...,🔴 SOLD OUT
```

---

## 🔧 If Something Goes Wrong

### "No new checkbox appears"
- Chrome extension cache issue
- Solution: 
  - Go to `chrome://extensions/`
  - Find "Housr Price Recorder"
  - Click reload button
  - Reopen extension

### "Saves but Status column doesn't appear in Sheet"
- Apps Script not redeployed
- Solution:
  - Go back to Step 1
  - Create NEW deployment (don't just use old one)
  - Verify new URL is in extension settings

### "Says 'HTTP 403' or 'Script function not found'"
- Old deployment URL being used
- Solution:
  - Create NEW deployment (Step 1)
  - Update URL in extension settings

### "Still using old Google Sheet structure"
- Old deployment still active
- Solution:
  - Delete old deployments
  - Create brand new deployment
  - Update extension URL

---

## 📖 Full Documentation

For complete details, see: **SOLD_OUT_FEATURE.md**

Covers:
- Detailed workflows
- Use cases and examples
- FAQ and troubleshooting
- Technical details
- Data flow diagrams

---

## ✨ You're Ready!

All changes are in place. Just:

1. ✅ Redeploy Apps Script (Step 1)
2. ✅ Test the feature (Step 2)
3. ✅ Start using it!

---

## 💡 Quick Reference

| Action | Result |
|--------|--------|
| Save with Sold Out checked | 🔴 SOLD OUT |
| Save without Sold Out checked | ✅ Available |
| Update when price changes | Automatically updates |
| Export to CSV | Includes Status column |
| View in Google Sheet | Raw + Summary tabs updated |

---

**Everything is ready. Time to track sold out properties! 🏨**
