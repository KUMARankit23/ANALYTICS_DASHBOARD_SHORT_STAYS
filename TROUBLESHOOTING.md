# 🔧 Troubleshooting Guide

Common issues and solutions.

---

## 🔴 "Saved locally. Google Sheet response invalid."

**What it means:** Extension saved data locally but Google Sheet didn't respond correctly.

### Checklist:

- [ ] **Is the URL correct?**
  - Should look like: `https://script.google.com/macros/s/ABC123XYZ.../exec`
  - Should NOT have extra `/a/macros/` in the middle
  - Copy-paste exact URL from deployment

- [ ] **Is the TOKEN correct?**
  - Must match exactly in both:
    - Google Apps Script: Project Settings > Script properties
    - Extension: Settings > Secret token
  - Case-sensitive!

- [ ] **Is the Apps Script deployed?**
  - Go to your Google Sheet
  - Click Extensions > Apps Script
  - Look for a blue "Deploy" button
  - If not there, create new deployment

- [ ] **Is the deployment public?**
  - In Apps Script, click Deploy > See deployments (or New deployment)
  - Find your deployment
  - Check "Who has access" = **Anyone** (not "Only me")
  - If wrong, delete deployment and create new one

### Test the URL:

Open this in your browser (replace with your URL):
```
https://script.google.com/macros/s/ABC123XYZ.../exec?test=1
```

**Should show:**
```json
{"ok":true,"test":true}
```

**If you see error page or HTML**, then:
1. Delete the deployment
2. Create a NEW deployment
3. Make sure to set "Who has access" = **Anyone**

---

## ⚠️ "Settings not configured. Saving locally only..."

**What it means:** You haven't filled in the Google Sheet settings yet.

### Solution:

1. Click extension icon 🏨
2. Scroll to bottom → Click **Settings**
3. Fill in both fields:
   - **Apps Script web app URL**: Your deployment URL
   - **Secret token**: Your TOKEN
4. Click outside the input fields (they auto-save)
5. Try saving again

**Saving locally is a backup** - your data is safe even without Google Sheet.

---

## 🔴 "HTTP 403" or "HTTP 401" error

**What it means:** Permission denied. Apps Script deployment has access issues.

### Solution:

1. **Is the Sheet owned by you?**
   - Go to your Google Sheet
   - If it says "Owner" under your name, then yes
   - If you're just a viewer/editor, that's the problem

2. **Check deployment permissions:**
   - Open Apps Script (Extensions > Apps Script in your Sheet)
   - Click Deploy > See deployments
   - Click the deployment
   - Look for "Who has access"
   - If it says "Only me", delete and create new one:
     - Deploy > New deployment > Web app
     - "Execute as": Your email
     - "Who has access": **Anyone**
     - Deploy

3. **Verify TOKEN is set:**
   - Project Settings > Script properties
   - Find TOKEN property
   - If missing, add it:
     - Property: `TOKEN`
     - Value: `any_long_string`

---

## 🔴 "Missing final price / Property / Dates"

**What it means:** Extension couldn't auto-read these fields from the page.

### Solution:

1. **Important:** Did you **expand the price breakup section?**
   - Look for "Price Breakup", "Payment Summary", or similar on booking page
   - Click to expand it
   - Then reopen extension popup

2. **If still missing:**
   - Manually type them in:
     - Dates: Use format YYYY-MM-DD (e.g., 2024-12-15)
     - Property: Select from dropdown
     - Final: Amount you need to pay
   - Then save

3. **If dates still won't parse:**
   - Go to Extension Details (chrome://extensions)
   - Click the extension name
   - Find "Start URL" section
   - If dates aren't in URL, extension can't auto-read them

### Why it happens:
- Site layout changed recently
- JavaScript blocked on page
- Price section not expanded
- Different page URL format

**Report the issue:** If a specific site keeps failing, [open an issue](https://github.com) with the booking page URL.

---

## 🔴 "Check: Listed does not equal..." (Red flag)

**What it means:** Math doesn't add up. Listed price ≠ After discount + Taxes.

### Why it happens:
- Site has different pricing logic
- Coupon/offer applied
- Rounding differences
- Taxes calculated differently

### Is this bad?
**No!** It's just a warning. Common on some sites. Save anyway - flag will be recorded in Google Sheet so you can investigate later.

---

## 🔴 Extension not showing up

**What if:**

| Issue | Solution |
|-------|----------|
| Icon not visible in toolbar | Click ⋮ menu > Extensions > Housr Price Recorder > Pin to toolbar |
| Extension disappeared | Chrome reset? Go to `chrome://extensions` and reload |
| "Failed to load extension" | Check manifest.json syntax, make sure all files are in `extension` folder |
| Says "Errors" badge | Click to see error. Usually missing file reference |

---

## 🔴 "Cannot read property 'x' of undefined"

**What it means:** Code error - something crashed.

### Solution:

1. Open Chrome DevTools (F12)
2. Click **Console** tab
3. Look for the error message
4. Check:
   - Is `properties.js` loaded? (Should see property list)
   - Is `parse.js` loaded? (Should parse prices)
   - Are all files in `extension` folder?

### Common causes:
- File missing or misnamed
- properties.js syntax error
- parse.js syntax error

---

## 🔴 Saved locally but nothing appears in Google Sheet

**What it means:** Extension saved to Sheet, but rows aren't appearing.

### Check:

1. **Did you get the success message?**
   - Should say: `✅ Saved to Google Sheet (added)`
   - If not, see troubleshooting above

2. **Is the Sheet open/saved?**
   - Go to your Google Sheet
   - Refresh the page (F5)
   - Look for "Raw" and "Summary" tabs at bottom
   - Should have new rows

3. **Check Raw tab:**
   - Click "Raw" tab
   - Should show all captures with timestamps
   - If empty, something is wrong with token/URL

4. **Did you use the right property name?**
   - In Extension: Property dropdown
   - Must match exactly with properties.js list
   - If property doesn't exist, it won't save to Sheet properly

### Test manually:

Open this URL (replace with your deployment URL):
```
https://script.google.com/macros/s/ABC123.../exec?test=1
```

Should return: `{"ok":true,"test":true}`

If not, redeploy the Apps Script.

---

## 🔴 "Export as CSV" button does nothing

**What it means:** No local data saved yet, or export failed.

### Solution:

1. **Have you saved any data locally?**
   - Click "Save to Sheet" at least once
   - Even if Google Sheet isn't configured, it saves locally

2. **Try again:**
   - Click "Export as CSV" button
   - File should download: `housr-prices-2024-12-15.csv`

3. **If still doesn't work:**
   - Check browser download folder
   - Try another browser (Firefox, Edge)
   - Open DevTools (F12) > Console > look for errors

---

## 🟡 "Could not read: final price, property, dates"

**What it means:** One or more fields couldn't be auto-extracted.

### This is normal when:
- You're on a site that's not fully supported yet
- Price breakup section isn't expanded
- Page is loading/has JavaScript errors
- Different booking layout

### Solution:

1. Manually fill in the fields
2. Click "Save"
3. Data still saves correctly
4. Help improve detection: [report the page URL](https://github.com)

---

## 🟡 Data saved twice or duplicated

**What it means:** Same entry appears twice in Google Sheet.

### Why it happens:
- You clicked Save twice by accident
- Same date + property + site = updates existing row (not duplicates)
- If truly duplicated, check Raw tab vs Summary tab

### Is it a problem?
**Raw tab:** Each row is a capture. Duplicates OK - it's history.
**Summary tab:** Duplicates shouldn't happen. If they do, delete extra row manually.

---

## 💡 Tips for Success

✅ **Before saving:**
- Expand price breakup on booking page
- Wait for page to fully load
- Check all fields are filled

✅ **Google Sheet setup:**
- Use ONE Google Sheet for all data
- Keep Apps Script project & Sheet in same account
- Don't delete Raw or Summary tabs

✅ **Properties list:**
- Keep property names consistent
- Reuse exact names (copy-paste)
- Add new properties as needed to `properties.js`

✅ **Regular maintenance:**
- Review Google Sheet monthly
- Check for price discrepancies (marked as mismatch)
- Archive old data periodically

---

## 🆘 Still Stuck?

1. **Check console (F12)** for specific error messages
2. **Re-read SETUP.md** - might be a missed step
3. **Test deployment URL** with `?test=1` parameter
4. **Verify TOKEN** in both Script Properties & Settings
5. **Try fresh deployment** - delete old one and create new

---

**Still not working?** [Open an issue](https://github.com) with:
- Error message
- Screenshots
- What you've already tried
- Browser + OS info
