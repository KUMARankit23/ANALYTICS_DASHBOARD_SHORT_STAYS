# Extension Reload Guide - V3 (Complete Fresh Load)

**Last Updated**: December 4, 2026
**Status**: ✅ Ready to Load

---

## 🔴 STEP 1: REMOVE OLD EXTENSION

1. Open Chrome browser
2. Go to: `chrome://extensions/`
3. Find "Housr Price Recorder" or "Housr Price Recorder V2"
4. Click the **REMOVE** button (red trash icon)
5. Confirm removal

---

## 🟡 STEP 2: VERIFY EXTENSION FILES

The extension files are located at:
```
c:\Users\ankit\Downloads\housr_extension\extension\
```

Required files inside this folder:
- ✅ `manifest.json` - Extension configuration
- ✅ `popup.html` - UI for the popup (UPDATED with auto-fetch)
- ✅ `popup.js` - Popup logic (UPDATED with enhanced extraction)
- ✅ `parse.js` - Price extraction patterns
- ✅ `properties.js` - Property list (13 properties)

**All 5 files must be present.**

---

## 🟢 STEP 3: LOAD UNPACKED EXTENSION

1. In Chrome, keep `chrome://extensions/` open
2. Enable **"Developer mode"** (toggle in top-right corner)
3. Click **"Load unpacked"** button
4. Navigate to: `c:\Users\ankit\Downloads\housr_extension\extension\`
5. Select the **extension folder** (the one with all 5 files)
6. Click **"Select Folder"**

**Wait 2-3 seconds for it to load...**

---

## ✅ STEP 4: VERIFY EXTENSION LOADED

After loading, you should see:
- Extension name: "Housr Price Recorder V3"
- Status: "Enabled"
- Blue extension icon in Chrome toolbar (top-right corner near search bar)

---

## 🧪 STEP 5: TEST AUTO-FETCH

1. Open Chrome and navigate to a property page:
   - **Goibibo**: https://www.goibibo.com/hotels/housr-38-kondapur-hyderabad/
   - **Housr**: https://www.housrstays.com (find any property)
   - **MakeMyTrip**: https://www.makemytrip.com/hotels/

2. Click the **blue extension icon** in toolbar
3. The popup should open and show:
   - 🔄 Status message: "Auto-fetching data from page..."
   - Then show results like:
     - ✅ "Property detected: [name]"
     - ✅ "Available - Ready to save"
     - Or 🔴 "SOLD OUT detected automatically"

4. Fields should auto-populate:
   - **Property** ✅
   - **Site** ✅
   - **Check-in/Check-out dates** ✅
   - **Listed price** ✅
   - **Taxes** ✅
   - **Discount** ✅
   - **Final price** ✅
   - **Sold Out checkbox** (if unavailable) ✅

---

## 📋 WHAT'S NEW IN V3

| Feature | Status | Details |
|---------|--------|---------|
| Auto-Fetch | ✅ ENHANCED | Scans actual DOM elements, not just text |
| Price Extraction | ✅ IMPROVED | Multiple selector patterns per site |
| Sold Out Detection | ✅ FIXED | Now shows checkbox prominently, auto-detects |
| Tax Capture | ✅ NEW | Specifically searches for tax elements |
| Discount Capture | ✅ NEW | Looks for discount patterns in HTML |
| Status Messages | ✅ IMPROVED | Shows what was detected and what's missing |
| Fallback Logic | ✅ NEW | If selectors fail, finds largest price on page |

---

## 🛠️ IF IT DOESN'T WORK

### Problem 1: Extension doesn't appear after loading
- Check all 5 files exist in `extension/` folder
- Verify folder path is exactly: `c:\Users\ankit\Downloads\housr_extension\extension\`
- Try refreshing the extension (F5 on chrome://extensions/ page)

### Problem 2: Popup doesn't open
- Click the blue extension icon again
- Check Chrome console for errors (F12 → Console tab)
- Try opening on a different property page

### Problem 3: Prices still not capturing
- Make sure you're on the **final checkout/payment page** (where you see prices)
- Not on search results page
- Wait for page to fully load before opening popup
- Check F12 Console for error messages

### Problem 4: Sold out checkbox not showing
- The checkbox should always be visible in the red section
- If not, the extension didn't load properly
- Remove and reload from scratch

---

## 📞 NEXT STEPS AFTER TESTING

1. **Test on 3 different properties** (1 from each site: Housr, Goibibo, MakeMyTrip)
2. **Record prices for each** to verify accuracy
3. **If working**: Proceed to building local automation agent
4. **If not working**: Share browser console errors (F12 → Console tab)

---

## 🎯 SUCCESS CRITERIA

✅ Extension loads without errors
✅ Auto-fetch shows status messages
✅ Prices auto-populate in fields
✅ Sold out checkbox appears and auto-detects
✅ Can click "Save to Sheet" without manual entry

**If all 5 ✅ appear, extension is ready for automation phase.**

