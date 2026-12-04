# ⚡ Quick Setup Guide

Get Housr Price Recorder running in **5 minutes**.

---

## 📥 Step 1: Install Extension

### Fast Track (Developers/Testers):

```bash
# 1. Clone or download this repository
git clone https://github.com/yourusername/housr-price-recorder.git
cd housr-price-recorder

# 2. Open Chrome Extensions
# Type this in address bar: chrome://extensions/

# 3. Enable Developer mode (top right toggle)

# 4. Click "Load unpacked"

# 5. Select the 'extension' folder

# Done! You should see the extension icon in top right
```

---

## 🔧 Step 2: Setup Google Sheets Backend (5 mins)

### 2A. Create a Google Sheet

1. Open https://sheets.google.com
2. Create new sheet (name: "Hotel Prices" or anything)
3. Keep the tab open

### 2B. Add Apps Script

1. In that Sheet, go: **Extensions > Apps Script**
2. Delete existing code (if any)
3. Open `apps_script/Code.gs` file → Copy ALL code
4. Paste into Apps Script editor
5. Press **Ctrl+S** to save

### 2C. Set TOKEN

1. Click **Project Settings** (left panel)
2. Find **Script properties** section
3. Click **Add script property**:
   - Property: `TOKEN`
   - Value: `housr_token_2024` (or any secret string)

### 2D. Deploy

1. Click **Deploy > New deployment** (top right)
2. Select: **Web app**
3. "Execute as": Your email
4. "Who has access": **Anyone**
5. Click **Deploy**
6. **Copy the URL shown** (looks like: `https://script.google.com/macros/s/ABC123.../exec`)

---

## 🎯 Step 3: Configure Extension

1. Open any hotel booking page (Housr, MakeMyTrip, or Goibibo)
2. Click extension icon 🏨 (top right)
3. Scroll down → **Settings** (click to expand)
4. Paste in:
   - **Apps Script web app URL**: `https://script.google.com/macros/s/ABC123.../exec`
   - **Secret token**: `housr_token_2024`
5. Click outside to save

---

## ✅ Step 4: Test It

1. Open a Housr/MakeMyTrip/Goibibo booking page
2. **Expand the price breakup section** (important!)
3. Click extension icon
4. Data should auto-fill
5. Click **Save to Sheet**
6. Should show: `✅ Saved to Google Sheet (added)`

---

## 🎉 You're Done!

### What Happens Now:

- Every time you save → Data goes to Google Sheet
- Two tabs created:
  - **Raw**: Complete history
  - **Summary**: One row per date + property
- Local backup always created (can export as CSV)

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| Extension not loading | Check `chrome://extensions` - Developer mode on? |
| "Invalid Sheet response" | Re-check TOKEN matches in both Script Properties & Settings |
| "HTTP 403" error | Make sure Sheet is owned by you, check deployment "Who has access" = Anyone |
| Empty fields | Expand price breakup on page, then reopen extension |
| Cannot find extension icon | Try reloading Chrome tab (Ctrl+R) or restart Chrome |

---

## 🚀 Distribute to Team

### Option A: Share the Folder
```bash
# Share 'extension' folder via:
# - GitHub repo
# - Google Drive ZIP
# - Email ZIP file

# Each person:
# 1. Download extension folder
# 2. Load unpacked in Chrome
# 3. Configure their own Google Sheet URL + TOKEN
# 4. Done!
```

### Option B: Publish to Chrome Web Store ($5)
1. Register as developer (one-time $5)
2. Upload this folder as ZIP
3. Fill metadata + get approved (24-48 hrs)
4. Users can install with one click

### Option C: Use Shared Backend
1. You create ONE Google Sheet
2. Share the deployment URL + TOKEN with team
3. Everyone uses SAME URL + TOKEN
4. All data goes to your Sheet
5. All prices saved to Sheet automatically

---

## 📋 Sharing Instructions for Others

**For teammates:**

> "Install the Housr Price Recorder extension:
>
> 1. Download from [link]
> 2. Open `chrome://extensions` → Developer mode ON
> 3. Click Load unpacked → select 'extension' folder
> 4. Configure settings with shared URL + TOKEN: [URL] and [TOKEN]
> 5. Done! Click extension, expand price section, save."

---

**All set! Happy tracking 🏨**
