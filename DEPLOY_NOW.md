# 🚀 Deploy Now - Step by Step

Your sold out feature is ready. Follow these exact steps to activate it.

---

## ✅ Step 1: Verify Extension Files

Your extension files are updated with:
- ✅ `popup.html` - Sold out checkbox added
- ✅ `popup.js` - Sold out logic added
- ✅ `Code.gs` - Sold out column ready
- ✅ CSV export - Status column ready

**Status:** Ready to deploy ✅

---

## 🔧 Step 2: Redeploy Google Apps Script

### 2.1 Open Your Google Sheet

1. Go to: **https://docs.google.com/spreadsheets**
2. Find: "hour short stays pricing" sheet
3. Open it

### 2.2 Open Apps Script Editor

1. Click: **Extensions** (menu at top)
2. Click: **Apps Script**
3. The Apps Script editor opens in new tab

### 2.3 Verify Code is Updated

Look at the code and find this line:
```javascript
const RAW_HEAD = ["captured_at", "checkin", "checkout", "property", "city", "site", "plan", "listed",
  "property_discount", "after_discount", "coupon_name", "coupon_amount", "taxes", "final",
  "computed_total", "mismatch", "sold_out", "logged_in"];
```

**Is "sold_out" in the list?** ✅ YES → Continue to Step 2.4
**NO?** → Replace all code with Code.gs content first

### 2.4 Delete Old Deployments (Important!)

1. Click: **Deploy** (top right)
2. Click: **See deployments** (or previous deployments)
3. For each old deployment:
   - Click the trash icon 🗑️
   - Confirm delete
4. Delete ALL old deployments

**Why?** Google Apps Script sometimes caches old code. We need a fresh deployment.

### 2.5 Create New Deployment

1. Click: **Deploy** (top right)
2. Click: **+ New deployment** (button)
3. Click the gear icon ⚙️ at top
4. Select: **Web app**
5. Configure:
   - **Execute as**: Your email (the one that owns the Google Sheet)
   - **Who has access**: **Anyone** (important!)
6. Click: **Deploy** button

### 2.6 Copy New URL

The new deployment window shows:
```
Deployment ID: AKfycb...
Web app
URL: https://script.google.com/macros/s/AKfycb.../exec
```

**Copy the URL** (the full https:// link)

---

## 🔌 Step 3: Update Extension Settings

### 3.1 Go to Hotel Booking Page

1. Open **Housr.com** or **MakeMyTrip.com** or **Goibibo.com** in Chrome
2. Click the extension icon 🏨 (top right)

### 3.2 Update Settings

1. Scroll down in the popup
2. Click: **Settings** (expand)
3. In "Apps Script web app URL" field:
   - Delete old URL
   - Paste new URL (from Step 2.6)
4. Keep "Secret token" the same (don't change it)
5. Click outside the field to auto-save ✅

**Visual confirmation:** Field should update and save

---

## ✅ Step 4: Test Normal Save (Baseline)

Before testing sold out, verify normal save still works.

### 4.1 Find a Hotel with Available Rooms

1. Go to any hotel booking page (Housr/MakeMyTrip/Goibibo)
2. Expand the **price breakup section**
3. Click extension icon 🏨
4. Data should auto-fill

### 4.2 Save Without Sold Out

1. Make sure "🔴 Mark as SOLD OUT" is **NOT checked**
2. Verify data is filled (dates, property, final price)
3. Click: **"💾 Save to Sheet"**

**Expected message:**
```
✅ Saved to Google Sheet (added/updated)
```

**Check in Google Sheet:**
- Raw Tab: New row appears
- Summary Tab: New/updated row appears with **Status = ✅ Available**

---

## 🔴 Step 5: Test Sold Out Feature

This is the main new feature!

### 5.1 Mark Property as Sold Out

1. Go to any booking page showing "Sold Out" or "Not Available"
2. Click extension icon 🏨
3. Fill in:
   - Check-in date
   - Check-out date
   - Property
   - Final price (use last known price)
4. **CHECK the checkbox**: "🔴 Mark as SOLD OUT"
5. Click: **"💾 Save to Sheet"**

**Expected message:**
```
✅ Saved to Google Sheet (marked sold out)
```

### 5.2 Verify in Google Sheet

**Check Raw Tab:**
1. Find the new row
2. Look for column: **sold_out**
3. Value should be: **YES**

**Check Summary Tab:**
1. Find the row (same date + property)
2. Look for new column: **Status** (after Final price)
3. Value should be: **🔴 SOLD OUT**

**Success indicators:**
- ✅ Row saved with YES
- ✅ Status shows 🔴 SOLD OUT
- ✅ Price preserved

---

## 📥 Step 6: Test CSV Export

Verify the new Status column appears in export.

### 6.1 Export Saved Data

1. Go to any hotel page
2. Click extension 🏨
3. Scroll down
4. Click: **"Export saved data"**
5. Click: **"Export as CSV"** button
6. File downloads: `housr-prices-YYYY-MM-DD.csv`

### 6.2 Check CSV Content

Open the downloaded file in Excel or text editor.

Look for new columns:
```
...Housr Status | MakeMyTrip Status | Goibibo Status
🔴 SOLD OUT    | ✅ Available      | 🔴 SOLD OUT
```

**Success:** Status column appears for all three sites

---

## 🔄 Step 7: Test Update (Sold Out → Available)

Verify that you can change status when price changes.

### 7.1 Mark Same Property Back as Available

1. Same date + property + different price
2. **DON'T check** "🔴 Mark as SOLD OUT"
3. Enter new final price
4. Click: **"Save to Sheet"**

**Expected message:**
```
✅ Saved to Google Sheet (updated)
```

### 7.2 Verify Status Changed

**In Google Sheet Summary Tab:**
- Status should change to: **✅ Available**
- Price should update to: **new price**

**Success indicators:**
- ✅ Status updated from 🔴 to ✅
- ✅ Price updated
- ✅ Row updated (not duplicated)

---

## ✅ Complete Testing Checklist

After following all steps above, verify:

- [ ] Code.gs updated with "sold_out" column
- [ ] New deployment created
- [ ] Old deployments deleted
- [ ] Extension URL updated with new deployment URL
- [ ] Normal save works (✅ Available status)
- [ ] Sold out save works (🔴 SOLD OUT status)
- [ ] Raw Tab has "sold_out" column (YES/NO)
- [ ] Summary Tab has "Status" column (emoji)
- [ ] CSV export includes Status columns
- [ ] Can update from sold out to available
- [ ] Status changes correctly when updating

**All checked?** ✅ **Feature is live!**

---

## 🆘 If Something Goes Wrong

### Error: "Saved locally. Google Sheet response invalid."

**Problem:** Old deployment URL still in use

**Solution:**
1. Delete ALL old deployments again
2. Create brand new deployment
3. Copy the NEW URL
4. Update extension settings
5. Test again

### Error: "HTTP 403" or "Script function not found"

**Problem:** Deployment not set to "Anyone"

**Solution:**
1. Click Deploy > See deployments
2. Find your deployment
3. Click it
4. Check "Who has access" = **Anyone**
5. If not, delete and create new one

### Error: Status column not appearing in Sheet

**Problem:** Old code version still active

**Solution:**
1. Delete all deployments
2. Wait 30 seconds
3. Create completely new deployment
4. Use new URL in extension

### Extension shows no checkbox

**Problem:** Chrome cache

**Solution:**
1. Go to `chrome://extensions/`
2. Find "Housr Price Recorder"
3. Click the **reload** button
4. Reopen extension

---

## 🎯 Success Indicators

You'll know it's working when:

✅ Extension popup shows "🔴 Mark as SOLD OUT" checkbox
✅ Clicking checkbox doesn't error
✅ Saving with checkbox checked → ✅ Saved to Google Sheet (marked sold out)
✅ Google Sheet Raw tab has "sold_out" column
✅ Google Sheet Summary tab has "Status" column with 🔴 SOLD OUT
✅ CSV export includes Status columns
✅ Can update status when item comes back in stock

---

## 📞 Still Having Issues?

Read: **SOLD_OUT_FEATURE.md** or **TROUBLESHOOTING.md**

Both files have detailed solutions and FAQ.

---

## 🎉 You're Done!

Once all tests pass, the sold out feature is **fully active** and you can:

✅ Mark properties as sold out
✅ Preserve last known price
✅ Track availability across all 3 sites
✅ Export status to CSV
✅ Update status when items come back in stock

**Start using it!** 🏨
