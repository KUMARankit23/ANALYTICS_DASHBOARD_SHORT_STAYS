# ✅ Distribution Checklist

Everything you need to share the extension.

---

## 📋 Pre-Sharing Verification

### Extension Files
- [x] `extension/manifest.json` - Updated with better metadata
- [x] `extension/popup.html` - Improved UI with better UX
- [x] `extension/popup.js` - Enhanced error messages
- [x] `extension/parse.js` - Price extraction (working)
- [x] `extension/properties.js` - Property list (needs your properties)

### Apps Script
- [x] `apps_script/Code.gs` - Main backend (working, deployed)
- [x] TOKEN configured in Script Properties
- [x] Deployment URL copied
- [x] Deployment set to "Anyone" access

### Documentation
- [x] `README.md` - Complete guide (170+ lines)
- [x] `SETUP.md` - Quick 5-minute setup
- [x] `SHARING_GUIDE.md` - Three distribution options
- [x] `TROUBLESHOOTING.md` - 15+ common issues
- [x] `DISTRIBUTION_CHECKLIST.md` - This file

---

## 🎯 Choose Your Distribution Method

### Option 1: Share Unpacked Folder (For Teams)

**Files to share:**
- `extension/` folder (all files)
- `apps_script/Code.gs` (reference)
- `README.md`
- `SETUP.md`

**Steps:**
1. Zip the folder
2. Share via GitHub/Drive/Email
3. Recipients load unpacked in Chrome
4. Each configures their own Google Sheet

**Time to share:** 5 minutes

---

### Option 2: Publish to Chrome Web Store (For Public)

**Before publishing:**
- [ ] Update `author` field in manifest.json
- [ ] Add GitHub URL to manifest.json (optional)
- [ ] Create icons:
  - [ ] `extension/icons/icon-16.png`
  - [ ] `extension/icons/icon-48.png`
  - [ ] `extension/icons/icon-128.png`
- [ ] Create screenshots (1280x800px):
  - [ ] Main popup with filled data
  - [ ] Settings section
  - [ ] Export feature

**Publishing steps:**
1. Register as Chrome Web Store developer ($5)
2. Create new item
3. Upload extension.zip
4. Add icons + screenshots
5. Fill metadata
6. Submit for review (24-48 hours)

**Time to publish:** 30 minutes + 24-48 hour review

---

### Option 3: Shared Backend (For Organizations)

**Setup:**
- [x] ONE Google Sheet created & shared
- [x] Apps Script deployed
- [x] TOKEN configured
- [x] Deployment URL copied

**Share with team:**
- Deployment URL: `https://script.google.com/macros/s/.../exec`
- TOKEN: (from Script Properties)

**Time to setup:** 10 minutes

---

## 📦 What to Include When Sharing

### For Option 1 (Unpacked):

```
housr-price-recorder/
├── extension/                 ← Share this folder
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   ├── parse.js
│   └── properties.js
├── README.md                 ← Include
├── SETUP.md                  ← Include
├── SHARING_GUIDE.md         ← Include
├── TROUBLESHOOTING.md       ← Include
└── apps_script/             ← Reference only
    └── Code.gs
```

### For Option 2 (Chrome Web Store):

Same as Option 1, but zipped as `extension-v1.0.zip`

### For Option 3 (Shared Backend):

Send this info:
```
📋 Housr Price Recorder - Team Setup

Deployment URL:
https://script.google.com/macros/s/ABC123.../exec

Token:
housr_token_2024

Install steps:
1. Download extension: [link]
2. Load unpacked in Chrome
3. Configure with URL + TOKEN above
4. All data saves to: [link to shared Sheet]
```

---

## 🔧 Customization Before Sharing

### Update properties.js

Replace example properties with YOUR properties:

```javascript
const PROPERTIES = [
  { name: "Your Hotel 1", city: "City 1" },
  { name: "Your Hotel 2", city: "City 2" },
  { name: "Your Hotel 3", city: "City 3" },
];
```

### Update README.md (Optional)

Replace placeholders:
- `yourusername` → Your GitHub username
- Author name
- Contact info
- Support links

### Add Icons (For Chrome Web Store)

Create in `extension/icons/`:
- `icon-16.png` (16x16 pixels)
- `icon-48.png` (48x48 pixels)
- `icon-128.png` (128x128 pixels)

**Quick way:** Use an online icon generator or DALL-E

---

## 🧪 Final Testing Before Sharing

- [ ] Install extension locally (Load unpacked)
- [ ] Go to Housr booking page
- [ ] Expand price breakup
- [ ] Click extension
- [ ] Verify prices auto-fill
- [ ] Click Save
- [ ] Check message: `✅ Saved to Google Sheet (added)`
- [ ] Check Google Sheet - new row appeared
- [ ] Export as CSV - file downloads
- [ ] Try MakeMyTrip - prices extract
- [ ] Try Goibibo - prices extract
- [ ] Test Settings - URL & TOKEN save
- [ ] Test offline mode - saves locally
- [ ] Clear data - try again fresh

---

## 📝 Communication Templates

### For Teammates

```
🏨 New Tool: Housr Price Recorder

I created an extension to automatically capture hotel prices.
Saves to Google Sheets or locally.

📥 Download: [GitHub link]

⚡ Quick setup (5 min):
1. Load unpacked in Chrome
2. Configure Google Sheet URL + TOKEN
3. Done!

📖 Guide: See SETUP.md in the folder

Questions? Check TROUBLESHOOTING.md or ask me!
```

### For Public (Chrome Web Store)

```
🏨 Housr Price Recorder - Now Available

Automatically capture hotel prices from Housr, MakeMyTrip, Goibibo.
Save to Google Sheets with one click.

📲 Install: [Chrome Web Store link]

✨ Features:
- Auto-detect prices
- Save to Google Sheets
- Local backup
- Export as CSV
- Price verification

📖 Setup: 2 minutes
👥 Support: [GitHub issues]
```

### For Organization (Shared Backend)

```
🏨 Team Tool: Housr Price Recorder

New extension for capturing hotel prices.
All team data saves to our shared tracking sheet.

📥 Download: [link]

🔧 Setup (3 steps):
1. Extract & Load unpacked in Chrome
2. Enter shared URL + TOKEN (see below)
3. Done! All saves tracked automatically

Deployment URL: [paste here]
Token: [paste here]
Sheet link: [paste here]

Questions? Contact: [your name]
```

---

## ✅ Sharing Methods Quick Reference

| Method | Best For | Setup Time | Cost | Reach |
|--------|----------|-----------|------|-------|
| **Unpacked Folder** | Teams, friends | 5 min | $0 | Small groups |
| **Chrome Web Store** | Public, wide use | 1 hr + 48hr review | $5 | Unlimited |
| **Shared Backend** | Organizations | 10 min | $0 | Your team |

---

## 🚀 Next Steps

**Choose ONE:**

1. **Team Share?** → Go to SHARING_GUIDE.md (Option 1)
2. **Public Share?** → Go to SHARING_GUIDE.md (Option 2)
3. **Organization?** → Go to SHARING_GUIDE.md (Option 3)

**Before sharing:**
- [ ] Customize properties.js with YOUR properties
- [ ] Test everything works
- [ ] Update README with your info
- [ ] Read SHARING_GUIDE.md for your method

---

## 📞 Support

- **Questions?** Check TROUBLESHOOTING.md
- **Setup help?** Check SETUP.md
- **Sharing options?** Check SHARING_GUIDE.md
- **Full docs?** Check README.md

---

**You're ready to share! 🎉**
