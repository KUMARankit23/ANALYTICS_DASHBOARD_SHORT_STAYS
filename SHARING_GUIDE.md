# 🎁 Sharing Housr Price Recorder

Three ways to share this extension with your team/audience.

---

## 🔥 Option 1: Share Unpacked Folder (Easiest)

Best for: Small teams, testing, quick sharing

### What You Do:

1. **Zip the `extension` folder**:
   ```bash
   # Windows: Right-click extension folder > Send to > Compressed (zipped) folder
   # Mac/Linux: zip -r extension.zip extension/
   ```

2. **Share the ZIP** via:
   - Google Drive
   - Email
   - GitHub
   - Slack
   - Teams
   - Dropbox

### What They Do:

```
1. Download extension.zip
2. Extract the folder
3. Open chrome://extensions/
4. Enable "Developer mode" (top right)
5. Click "Load unpacked"
6. Select the extracted 'extension' folder
7. Configure their own Google Sheet URL + TOKEN
8. Done! 🎉
```

**Pros:**
- No review process
- Instant sharing
- Each person can customize

**Cons:**
- They see "Developer mode" warning
- Need to explain instructions
- Each person needs their own Google Sheet

---

## 📱 Option 2: Publish to Chrome Web Store (Professional)

Best for: Public use, reaching many users, professional distribution

### Cost: $5 (one-time developer registration)

### What You Do:

1. **Go to** https://chrome.google.com/webstore/devconsole

2. **Sign in with Google account** and pay $5

3. **Click "Create new item"**

4. **Prepare files:**
   - Zip the `extension` folder
   - Create icon images:
     ```
     extension/icons/
     ├── icon-16.png (16x16 pixels)
     ├── icon-48.png (48x48 pixels)
     └── icon-128.png (128x128 pixels)
     ```
   - Create screenshots (1280x800px recommended):
     - Main popup screenshot
     - Settings screenshot
     - Export feature screenshot

5. **Upload ZIP and assets**

6. **Fill in details:**
   - Extension name: "Housr Price Recorder"
   - Description: "Automatically capture hotel prices from Housr, MakeMyTrip, Goibibo and save to Google Sheets"
   - Category: "Productivity"
   - Privacy policy: Add link to privacy info

7. **Submit for review** (24-48 hours)

8. **Once approved**, share the Chrome Web Store link:
   ```
   https://chrome.google.com/webstore/detail/housr-price-recorder/YOUR_EXTENSION_ID
   ```

### What They Do:

```
1. Visit the Chrome Web Store link
2. Click "Add to Chrome"
3. Click "Add extension"
4. Configure Google Sheet URL + TOKEN
5. Done! 🎉
```

**Pros:**
- Professional, official distribution
- One-click installation
- Automatic updates
- Reaches anyone worldwide

**Cons:**
- Requires $5 registration
- 24-48 hour review time
- Must maintain privacy policy

---

## 🤝 Option 3: Shared Backend (For Organizations)

Best for: Teams, organizations, internal use

### Setup a Shared Google Sheet:

**What You Do:**

1. Create ONE Google Sheet (you own it)
2. Deploy Apps Script (save everyone's data here)
3. Generate deployment URL + TOKEN
4. Share those credentials with team

**What They Do:**

```
1. Install extension (Option 1 or 2)
2. Enter the same URL + TOKEN you provided
3. All their data saves to your shared Sheet
4. Done!
```

### Sharing Template:

Create a document like this for your team:

```
📋 HOUSR PRICE RECORDER - TEAM SETUP

Download extension:
→ https://github.com/yourusername/housr-price-recorder

Install:
1. Extract the ZIP
2. Open chrome://extensions/
3. Developer mode ON
4. Load unpacked → select 'extension' folder

Configure (use these for everyone):
- URL: https://script.google.com/macros/s/ABC123XYZ.../exec
- TOKEN: team_housr_2024

Test:
1. Open hotel booking page
2. Click extension
3. Click "Save to Sheet"
4. See: ✅ Saved to Google Sheet (added)

Questions?
→ Contact: [your name]
```

**Pros:**
- Centralized data collection
- Easy team management
- No per-person setup needed

**Cons:**
- You need to maintain the Sheet
- All data goes to one place
- Security: share credentials carefully

---

## 📦 Pre-Sharing Checklist

Before sharing, verify:

- [ ] `extension/manifest.json` has correct name & description
- [ ] `popup.html` looks good (no broken links)
- [ ] `popup.js` saves data correctly
- [ ] `parse.js` extracts prices for all three sites
- [ ] `properties.js` has correct property list
- [ ] `README.md` is complete
- [ ] `SETUP.md` is easy to follow
- [ ] Extension works locally first (test it!)

---

## 🎯 Recommended Distribution Path

**For teammates (5-10 people):**
→ **Option 1** (share unpacked folder) or **Option 3** (shared backend)

**For small community (50-500 people):**
→ **Option 2** (Chrome Web Store) - most professional

**For internal organization:**
→ **Option 3** (shared backend) - easier management

---

## 📧 Sample Sharing Message

### For Option 1 (Unpacked):

```
🏨 New Tool: Housr Price Recorder

I created an extension to automatically capture hotel prices 
from Housr, MakeMyTrip, and Goibibo. It saves to Google Sheets 
or locally.

Download: [Link to ZIP]

Setup (2 minutes):
1. Extract ZIP
2. chrome://extensions/ → Developer mode ON
3. Load unpacked → select folder
4. Configure your Google Sheet URL + TOKEN
5. Done!

Questions? See SETUP.md in the folder.
```

### For Option 2 (Chrome Web Store):

```
🏨 Housr Price Recorder - Now on Chrome Web Store

Install: [Link to Chrome Web Store]

Just click "Add to Chrome" - no setup needed except 
entering your Google Sheet URL + TOKEN.

Setup help: [Link to SETUP.md]
```

### For Option 3 (Shared Backend):

```
🏨 Team Tool: Housr Price Recorder

New extension for capturing hotel prices (Housr, MMT, Goibibo).
All team data saves to our shared sheet.

Install:
1. Download: [Link]
2. Extract & Load unpacked in Chrome

Configure:
- URL: [shared URL]
- TOKEN: [shared token]

Done! All saves go to: [Link to shared Google Sheet]

Questions? See SETUP.md
```

---

## 🔐 Security Notes

- **Never share script deployment URL publicly** - keep it in organization only
- **Rotate TOKEN occasionally** in Script Properties
- **Use "Anyone" access** for Chrome Web Store deployment (read-only for users)
- **File permissions**: Make sure extension folder isn't world-writable

---

## ✅ You're Ready to Share!

Pick your distribution method and start sharing. Happy tracking! 🎉
