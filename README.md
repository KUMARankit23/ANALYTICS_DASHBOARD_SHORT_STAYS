# 🏨 Housr Price Recorder

Automatically capture hotel prices from **Housr**, **MakeMyTrip**, and **Goibibo**. Save to Google Sheets or export locally.

---

## ✨ Features

- **Auto-detect prices** from Housr, MakeMyTrip, and Goibibo booking pages
- **Save to Google Sheets** automatically or fallback to local storage
- **Dual-save**: Always saves locally + Google Sheet (if configured)
- **Price verification**: Checks if calculations match (Listed → After discount → Final price)
- **Export as CSV**: Download all saved data for manual Excel updates
- **Property management**: Auto-match properties with pre-configured list
- **Date parsing**: Extracts check-in/check-out dates from URLs

---

## 📋 Supported Sites

| Site | URL Pattern |
|------|---|
| **Housr** | `housrstays.com` |
| **MakeMyTrip** | `makemytrip.com` |
| **Goibibo** | `goibibo.com` |
| **IPMS247** | `ipms247.com` |
| **Letsbook** | `letsbook.me` |

---

## 🚀 Installation

### Option 1: Unpacked Extension (For Testing/Small Teams)

1. Download/clone this repository
2. Open `chrome://extensions/` in Chrome
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the `extension` folder
6. Done! 🎉

### Option 2: Chrome Web Store (For Public Use)

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Pay $5 registration fee (one-time)
3. Click **New item** → Upload this folder as ZIP
4. Fill in details and submit for review (24-48 hours)
5. Once approved, users can install from Web Store

---

## ⚙️ Setup

### Step 1: Create a Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new sheet (name it whatever you want, e.g., "Hotel Price Tracker")
3. Keep it open (or save the URL)

### Step 2: Create Google Apps Script

1. In your Google Sheet, click **Extensions > Apps Script**
2. Delete any existing code
3. Paste the code from `apps_script/Code.gs`
4. Save the project (Ctrl+S)

### Step 3: Configure Script Properties

1. Click **Project Settings** (left sidebar)
2. Scroll to **Script properties**
3. Click **Add script property**:
   - **Property**: `TOKEN`
   - **Value**: Any long random string (e.g., `xyz123abc456def789ghi`)
4. Save

### Step 4: Deploy the Script

1. Click **Deploy > New deployment** (top right)
2. Select type: **Web app**
3. Set "Execute as": Your email
4. Set "Who has access": **Anyone**
5. Click **Deploy**
6. **Copy the deployment URL** (shown in popup)

### Step 5: Configure the Extension

1. Open any hotel booking page (Housr, MakeMyTrip, or Goibibo)
2. Click the extension icon → **Settings** (expand at bottom)
3. Paste the deployment URL in **Apps Script web app URL**
4. Paste the same TOKEN in **Secret token**
5. Done! ✅

---

## 📱 How to Use

1. **Open a booking page** on Housr, MakeMyTrip, or Goibibo
2. **Expand the price breakup section** (required - so the extension can read prices)
3. **Click the extension icon** 🏨 (top right)
4. **Review the data**:
   - Green ✅ = Prices reconcile
   - Red ❌ = Price mismatch (verify manually)
5. **Click "Save to Sheet"**
   - If configured: `✅ Saved to Google Sheet (added/updated)`
   - If not configured: `⚠️ Saving locally only`

### Manual Edits

All fields can be manually edited before saving:
- Change dates, property, prices, coupon amounts
- Add coupon names
- Leave fields blank if not applicable

---

## 💾 Local Storage

The extension **always saves locally** as a backup:

1. Click **Export saved data** (expand at bottom)
2. Click **Export as CSV**
3. A file downloads: `housr-prices-2024-12-03.csv`
4. Open in Excel and add to your tracker sheet

### CSV Format

```
Date,Property,City,Housr Listed,Housr After discount,...,MakeMyTrip Listed,...,Goibibo Listed,...
2024-12-03,Resort XYZ,Goa,5000,4500,...
```

---

## 🔍 Google Sheet Structure

### Raw Tab
- **One row per capture** (complete history)
- Never overwrites
- Fields: captured_at, checkin, checkout, property, city, site, plan, listed, property_discount, after_discount, coupon_name, coupon_amount, taxes, final, computed_total, mismatch, logged_in

### Summary Tab
- **One row per date + property**
- Shows all three sites side-by-side
- Format:
  | Stay date | Property | City | Housr Listed | Housr After discount | Housr Coupon/offer | Housr Taxes | Housr Final | MakeMyTrip... | Goibibo... | Last updated |

---

## ❓ Troubleshooting

### "Saved locally. Google Sheet response invalid."

**Problem**: URL or TOKEN is incorrect, or Apps Script not deployed properly

**Solution**:
1. Verify deployment URL is correct (starts with `https://script.google.com/macros/s/`)
2. Check TOKEN in both Sheet Script Properties AND extension Settings match exactly
3. Test: Visit `YOUR_URL?test=1` in browser - should show `{"ok":true,"test":true}`
4. If not: Redeploy the Apps Script

### "Missing final price / Property / Dates"

**Problem**: Extension couldn't auto-read the page

**Solution**:
1. Make sure you **expanded the price breakup section** on the booking page
2. Check if the site layout changed (new website update)
3. Manually fill in the missing fields
4. If it keeps happening, [report the issue](https://github.com/yourusername/housr-price-recorder/issues)

### "Settings not configured"

**Problem**: URL and TOKEN are blank

**Solution**:
1. Click **Settings** (expand at bottom)
2. Fill in both fields
3. Data still saves locally - you can manually add to Excel

### "HTTP 403 / 401 error"

**Problem**: Permission issue with Google Sheet

**Solution**:
1. Make sure the Sheet is owned by the account where you deployed the Apps Script
2. Check "Who has access" is set to **Anyone** (not "Only me")
3. Try a new deployment

---

## 🛠️ For Developers

### File Structure

```
extension/
├── manifest.json        # Extension metadata & permissions
├── popup.html          # UI (settings, form, export)
├── popup.js            # Logic (save, export, error handling)
├── parse.js            # Site-specific price extraction
└── properties.js       # Property list (editable)

apps_script/
└── Code.gs             # Google Apps Script backend
```

### Modify Property List

Edit `properties.js`:

```javascript
const PROPERTIES = [
  { name: "Hotel XYZ", city: "Goa" },
  { name: "Resort ABC", city: "Bangalore" },
];
```

### Add New Sites

Edit `parse.js` and add patterns:

```javascript
case "mynewsite.com":
  return {
    listed: extractPrice(/Listed.*?₹([\d,]+)/),
    final: extractPrice(/Total.*?₹([\d,]+)/),
    // ...
  };
```

---

## 📄 Privacy & Permissions

This extension:
- ✅ Reads page content (prices only)
- ✅ Accesses `chrome.storage.local` (local backup)
- ✅ Sends data to your Google Sheet only
- ❌ Does NOT collect personal data
- ❌ Does NOT track browsing
- ❌ Does NOT require any login

### Permissions Used
- `activeTab` - Read current page
- `scripting` - Extract price from page
- `storage` - Save locally as backup
- `host_permissions` - Access booking sites + Google Sheets

---

## 📝 License

MIT - Feel free to use, modify, and share!

---

## 🤝 Contributing

Found a bug or want to add support for another site? [Open an issue or pull request](https://github.com/yourusername/housr-price-recorder)

---

## 📞 Support

**Questions or issues?**
1. Check the [Troubleshooting](#-troubleshooting) section above
2. Test URL with `?test=1` parameter
3. Check browser console (F12) for errors
4. Verify Google Sheet has Raw + Summary tabs created

---

**Happy price tracking! 🎉**
