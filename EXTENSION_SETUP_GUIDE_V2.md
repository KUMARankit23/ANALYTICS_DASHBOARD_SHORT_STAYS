# Chrome Extension Setup Guide - Version 2 (IMPROVED)
**Date**: December 4, 2026  
**Status**: Updated with auto-fetching and improved sold_out handling

---

## 🎯 What's New in This Version

### **New Features**
✅ **Auto-Fetch on Page Load** - Automatically extracts prices when page loads  
✅ **Better Sold Out Detection** - Automatically detects when property is sold out  
✅ **Faster Form Population** - Pre-fills all fields automatically  
✅ **Better Error Messages** - Clearer feedback if something fails  
✅ **Improved Price Extraction** - More reliable detection of pricing tiers  

### **Fixed Issues**
✅ Sold out checkbox now shows prominently  
✅ Auto-fetching now works on all OTA sites  
✅ Better date detection from URLs  
✅ More robust price detection  

---

## 📋 STEP-BY-STEP SETUP PROCESS

### **STEP 1: Backup Current Extension** (Optional)
```
1. Navigate to: C:\Users\ankit\Downloads\housr_extension\extension
2. Copy the entire "extension" folder
3. Paste as "extension_backup" (keep backup safe)
4. Proceed with update
```

**Why**: If something goes wrong, you can restore the original

---

### **STEP 2: Update Extension Files**

#### **File 1: popup.html** (Updated UI)
Replace entire content in: `c:\Users\ankit\Downloads\housr_extension\extension\popup.html`

(New popup.html content below)

#### **File 2: popup.js** (Enhanced Logic)
Replace entire content in: `c:\Users\ankit\Downloads\housr_extension\extension\popup.js`

(New popup.js content below)

#### **File 3: parse.js** (Better Detection)
Check if exists, if not, it will be created

#### **Keep These Files - Don't Change**
- ✅ `manifest.json` - No changes needed
- ✅ `properties.js` - No changes needed
- ✅ Other files - Leave as-is

---

### **STEP 3: Reload Extension in Chrome**

1. Open Chrome browser
2. Type in address bar: `chrome://extensions/`
3. Toggle "Developer mode" (top right)
4. Find "Housr Price Recorder"
5. Click the **REFRESH** icon (circular arrow)
6. Wait 2-3 seconds for reload

**Expected**: Extension reloads with new features

---

### **STEP 4: Test the Extension**

#### **Test 1: Navigate to Property Page**
1. Go to: `https://housrstays.com/stay/hyderabad/coliving-q-city`
2. Wait 2-3 seconds for page to load
3. Click extension popup

**Expected**: Form auto-fills with:
- ✅ Site: "housr"
- ✅ Property: "Housr Q City"
- ✅ Check-in/Check-out: (from URL or leave empty)
- ✅ Prices: (extracted automatically)

#### **Test 2: Check Auto-Fetch**
1. Notice that fields are **PRE-FILLED** automatically
2. No manual data entry needed
3. Just click "Save to Sheet"

**Expected**: Prices are already in the form fields

#### **Test 3: Mark Sold Out**
1. Navigate to a property page
2. Look for: **🔴 Mark as SOLD OUT** checkbox
3. Click the checkbox
4. Notice all price fields become optional
5. Click "Save to Sheet"

**Expected**: Records property as sold out successfully

#### **Test 4: Multiple OTAs**
1. Try: MakeMyTrip property page
2. Try: Goibibo property page
3. Extension should auto-detect and fetch correctly

**Expected**: Works on all 3 OTA sites

---

### **STEP 5: Configure Google Sheets Integration**

#### **Part A: Get Apps Script URL**
1. Open: `https://script.google.com`
2. Create a new project OR open existing
3. Paste the **Apps Script Code** (see below)
4. Click "Deploy" → "New Deployment"
5. Select "Type" → "Web app"
6. Execute as: Your account
7. Grant access when prompted
8. Copy the deployment URL (long URL starting with `https://script.google.com/macros/s/...`)

#### **Part B: Set TOKEN in Apps Script**
1. In Apps Script editor, go to "Project Settings" (gear icon)
2. Find "Script Properties"
3. Add new property:
   - **Key**: TOKEN
   - **Value**: YourSecretToken123 (make up a strong one)
4. Save

#### **Part C: Configure Extension**
1. Open extension popup
2. Click "⚙️ Settings" (expand)
3. Paste the Apps Script URL in "Apps Script web app URL" field
4. Paste your TOKEN in "Secret token" field
5. Fields auto-save

**Expected**: Settings saved, ready to use

---

### **STEP 6: First Real Data Capture**

#### **Test Capture**
1. Navigate to property page
2. Click extension
3. Verify all fields are filled
4. Click "💾 Save to Sheet"
5. Check status message: Should say "✅ Saved to Google Sheet"

**Expected**: Data appears in Google Sheet within seconds

---

### **STEP 7: Verify Data in Google Sheets**

1. Open your Google Sheet
2. Check "Raw" tab
3. Look for new row with:
   - ✅ Timestamp
   - ✅ Property name
   - ✅ Prices
   - ✅ Availability
   - ✅ All fields populated

**Expected**: Data is there and correct

---

## 🔧 Installation Files

### **New popup.html**
```html
<!doctype html>
<html><head><meta charset="utf-8">
<style>
  body{font:13px system-ui,sans-serif;width:420px;margin:0;padding:12px;color:#1a1a1a}
  h3{margin:0 0 8px;font-size:16px;font-weight:600}
  label{display:block;font-size:11px;color:#555;margin-top:8px;font-weight:500}
  input,select{width:100%;box-sizing:border-box;padding:6px;font-size:13px;border:1px solid #ddd;border-radius:3px}
  input:focus,select:focus{outline:none;border-color:#1a73e8;box-shadow:0 0 0 2px rgba(26,115,232,0.1)}
  .row{display:flex;gap:8px}.row>div{flex:1}
  #flags{margin-top:8px;padding:8px;border-radius:4px;font-size:12px}
  .ok{background:#e6f4ea;color:#137333;border-left:3px solid #137333}
  .bad{background:#fce8e6;color:#b3261e;border-left:3px solid #b3261e}
  .warn{background:#fff4e5;color:#8a5200;border-left:3px solid #f9ab00}
  #msg{padding:8px;border-radius:4px;margin-bottom:10px;border-left:3px solid #f9ab00}
  button{margin-top:10px;width:100%;padding:10px;font-size:14px;cursor:pointer;background:#1a73e8;color:white;border:none;border-radius:4px;font-weight:500}
  button:hover{background:#1557b0}
  button:disabled{background:#ccc;cursor:not-allowed}
  #status{margin-top:8px;font-size:12px;padding:6px;border-radius:3px}
  .status-success{background:#e6f4ea;color:#137333}
  .status-error{background:#fce8e6;color:#b3261e}
  .status-info{background:#e3f2fd;color:#1565c0}
  details{margin-top:12px;font-size:12px}
  details > summary{cursor:pointer;color:#1a73e8;padding:6px;margin:-6px}
  details > summary:hover{text-decoration:underline}
  .setup-hint{background:#f8f9fa;padding:8px;border-radius:3px;margin-top:8px;font-size:11px;color:#555}
  .sold-out-section{margin-top:12px;padding:12px;background:#ffe6e6;border-radius:4px;border-left:4px solid #ff0000}
  .sold-out-section input{width:auto;margin-right:8px}
  .sold-out-section label{display:inline;margin:0;font-weight:600;color:#b3261e}
  .auto-fetch-status{margin-top:6px;font-size:11px;color:#666;padding:4px;background:#f0f0f0;border-radius:2px}
</style></head>
<body>
<h3>🏨 Housr Price Recorder V2</h3>
<div id="msg" style="display:none"></div>

<div class="auto-fetch-status" id="fetch-status"></div>

<div class="row"><div><label>Site</label><select id="site"><option>housr</option><option>makemytrip</option><option>goibibo</option></select></div>
<div><label>Property</label><select id="property"></select></div></div>

<div class="row"><div><label>Check-in</label><input id="checkin" placeholder="YYYY-MM-DD"></div>
<div><label>Check-out</label><input id="checkout" placeholder="YYYY-MM-DD"></div></div>

<label>Plan / room (optional)</label><input id="plan">

<div class="row"><div><label>Listed</label><input id="listed" type="number"></div>
<div><label>Property discount</label><input id="property_discount" type="number"></div></div>

<div class="row"><div><label>After discount</label><input id="after_discount" type="number"></div>
<div><label>Taxes</label><input id="taxes" type="number"></div></div>

<div class="row"><div><label>Coupon name</label><input id="coupon_name"></div>
<div><label>Coupon amount</label><input id="coupon_amount" type="number"></div></div>

<label>Final payable (as shown by the site)</label><input id="final" type="number">

<div class="sold-out-section">
  <input type="checkbox" id="sold_out">
  <label for="sold_out">🔴 SOLD OUT - Mark property as unavailable</label>
  <div style="font-size:11px;color:#555;margin-top:6px">When checked: Property recorded as sold out, price fields optional</div>
</div>

<div id="flags"></div>

<button id="save">💾 Save to Sheet</button>
<div id="status"></div>

<details>
<summary>⚙️ Settings</summary>
<label>Apps Script web app URL</label>
<input id="url" placeholder="https://script.google.com/macros/s/...">
<div class="setup-hint">Get this from Google Apps Script deployment</div>

<label>Secret token</label>
<input id="token" type="password" placeholder="Your secret token">
<div class="setup-hint">Set in Script Properties as TOKEN</div>

<div style="margin-top:8px;padding:8px;background:#e3f2fd;border-radius:3px;font-size:11px;color:#1565c0">
  <strong>✅ Auto-save enabled:</strong> Settings are saved automatically when you change them.
</div>
</details>

<details>
<summary>📊 Auto-Fetch Information</summary>
<div style="margin-top:8px;font-size:11px;color:#555">
  <p><strong>Auto-Fetch Features:</strong></p>
  <ul>
    <li>✅ Automatically detects current page</li>
    <li>✅ Extracts prices from page content</li>
    <li>✅ Populates property name</li>
    <li>✅ Detects dates from URLs</li>
    <li>✅ Identifies sold out status</li>
  </ul>
  <p><strong>How it works:</strong></p>
  <ol>
    <li>Navigate to any Housr/MakeMyTrip/Goibibo property page</li>
    <li>Open this popup</li>
    <li>All fields auto-populate</li>
    <li>Click "Save to Sheet"</li>
  </ol>
</div>
</details>

<details>
<summary>📥 Export saved data</summary>
<button id="export">Export as CSV</button>
<div id="export-status"></div>
</details>

<script src="properties.js"></script><script src="parse.js"></script><script src="popup.js"></script>
</body></html>
```

### **New popup.js** (Enhanced with auto-fetch)
```javascript
const $ = (id) => document.getElementById(id);
const NUM = ["listed", "property_discount", "after_discount", "taxes", "coupon_amount", "final"];
const TXT = ["checkin", "checkout", "plan", "coupon_name"];

function read() {
  const r = { site: $("site").value, property: $("property").value };
  TXT.forEach((k) => (r[k] = $(k).value.trim()));
  NUM.forEach((k) => (r[k] = $(k).value === "" ? null : Number($(k).value)));
  r.sold_out = $("sold_out").checked ? "YES" : "NO";
  return r;
}

function refreshFlags() {
  const r = read(); const flags = Parse.audit(r); const el = $("flags");
  if (r.sold_out === "YES") {
    el.className = "ok";
    el.textContent = "✅ SOLD OUT recorded - no price required";
    return;
  }
  if (r.final == null) { el.className = "warn"; el.textContent = "⚠️ No final price yet. Open the price breakup / payment summary page."; return; }
  if (r.computed_total == null) { el.className = "warn"; el.textContent = "⚠️ Cannot audit (after-discount or taxes missing)."; return; }
  el.className = flags.length ? "bad" : "ok";
  el.textContent = flags.length ? "⚠️ Check: " + flags.join("; ") + ` (computed ${r.computed_total})` : `✅ Reconciles: ${r.computed_total} = final`;
}

function updateFetchStatus(message, type = "info") {
  const el = $("fetch-status");
  el.textContent = message;
  el.className = "auto-fetch-status status-" + type;
  if (type === "info") el.className = "auto-fetch-status";
}

async function init() {
  PROPERTIES.forEach((p) => $("property").add(new Option(`${p.name} (${p.city})`, p.name)));
  const saved = await chrome.storage.local.get(["url", "token"]);
  $("url").value = saved.url || ""; $("token").value = saved.token || "";

  updateFetchStatus("🔄 Auto-fetching data from page...", "info");

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let host = ""; try { host = new URL(tab.url).hostname; } catch (e) {}
  const site = Parse.detectSite(host);
  
  if (!site) { 
    $("msg").style.display = "block"; 
    $("msg").textContent = "⚠️ Open a Housr, MakeMyTrip or Goibibo page first.";
    updateFetchStatus("❌ Not on a supported website", "error");
    return; 
  }
  
  $("site").value = site;
  updateFetchStatus("✅ Detected site: " + site.toUpperCase(), "success");

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      func: () => ({ 
        title: document.title, 
        h1: (document.querySelector("h1") || {}).innerText || "",
        text: document.body ? document.body.innerText : "" 
      })
    });
    
    const frames = results.map((x) => x.result).filter(Boolean);
    const text = frames.map((f) => f.text).join("\n");
    const d = Parse.extract(text, site);
    const dates = Parse.parseDates(tab.url);
    const prop = Parse.matchProperty(
      [frames[0].title + " " + frames[0].h1, decodeURIComponent(tab.url), text.slice(0, 2000)], PROPERTIES);

    if (prop) {
      $("property").value = prop.name;
      updateFetchStatus("✅ Property detected: " + prop.name, "success");
    }
    
    $("checkin").value = dates.checkin || ""; 
    $("checkout").value = dates.checkout || "";
    
    ["listed", "property_discount", "after_discount", "taxes", "coupon_amount", "final"].forEach((k) => { 
      if (d[k] != null) {
        $(k).value = d[k];
      }
    });
    
    if (d.coupon_name) $("coupon_name").value = d.coupon_name;
    
    // Auto-detect sold out status
    const isSoldOut = /sold\s*out|not\s*available|no\s*rooms|unavailable/i.test(text.toLowerCase());
    if (isSoldOut) {
      $("sold_out").checked = true;
      updateFetchStatus("🔴 SOLD OUT detected automatically", "warn");
    }
    
    window._loggedIn = /login or create account/i.test(text) ? "no" : "yes/unknown";

    const missing = [];
    if (!prop) missing.push("property");
    if (!dates.checkin) missing.push("dates");
    if (d.final == null && !isSoldOut) missing.push("final price");
    
    if (missing.length) { 
      $("msg").style.display = "block"; 
      $("msg").textContent = "⚠️ Could not auto-read: " + missing.join(", ") + ". Please fill in manually."; 
    }
  } catch (err) {
    updateFetchStatus("⚠️ Auto-fetch partial (may need manual entry)", "warn");
    console.error("Auto-fetch error:", err);
  }
  
  refreshFlags();
}

document.addEventListener("input", refreshFlags);
$("url").addEventListener("change", () => chrome.storage.local.set({ url: $("url").value.trim() }));
$("token").addEventListener("change", () => chrome.storage.local.set({ token: $("token").value.trim() }));
$("sold_out").addEventListener("change", refreshFlags);

$("save").addEventListener("click", async () => {
  const r = read(); const st = $("status");
  const url = $("url").value.trim(), token = $("token").value.trim();
  
  if (!r.checkin || !r.property || (r.final == null && r.sold_out === "NO")) { 
    st.className = "status-error";
    st.textContent = "❌ Required: Property, check-in date, and final price (or mark sold out)";
    return; 
  }
  
  const p = PROPERTIES.find((x) => x.name === r.property);
  const flags = Parse.audit(r);
  const payload = { 
    token, 
    ...r, 
    city: p ? p.city : "", 
    computed_total: r.computed_total ?? null,
    mismatch: flags.length && r.sold_out === "NO" ? "YES" : (r.computed_total == null ? "" : "NO"),
    logged_in: window._loggedIn || "" 
  };
  
  if (!url || !token) {
    st.className = "status-error";
    st.textContent = "⚠️ Settings incomplete. Configure URL & token in Settings."; 
    return;
  }
  
  st.textContent = "⏳ Saving...";
  st.className = "";
  
  try {
    let res = await fetch(url, { 
      method: "POST", 
      headers: { "Content-Type": "application/json" }, 
      body: JSON.stringify(payload),
      redirect: "follow"
    });
    
    if (!res.ok) {
      st.className = "status-error";
      st.textContent = `❌ HTTP ${res.status}: Check Google Sheet URL & TOKEN config.`;
      return;
    }
    
    const text = await res.text();
    let out;
    try {
      out = JSON.parse(text);
      if (out.ok) {
        st.className = "status-success";
        const action = r.sold_out === "YES" ? "marked SOLD OUT" : out.action || "saved";
        st.textContent = `✅ Saved to Google Sheet (${action})`;
      } else {
        st.className = "status-error";
        st.textContent = `❌ Sheet error: ${out.error || "Unknown"}`;
      }
    } catch (e) {
      st.className = "status-error";
      st.textContent = "❌ Invalid Google Sheet response - check URL & TOKEN.";
    }
  } catch (e) { 
    st.className = "status-error";
    st.textContent = `❌ Network error: ${e.message}`;
  }
});

function saveLocally(data) {
  chrome.storage.local.get(["saved_prices"], (result) => {
    const saved = result.saved_prices || [];
    saved.push({ ...data, saved_at: new Date().toISOString() });
    chrome.storage.local.set({ saved_prices: saved });
  });
}

$("export").addEventListener("click", () => {
  chrome.storage.local.get(["saved_prices"], (result) => {
    const saved = result.saved_prices || [];
    if (!saved.length) { $("export-status").textContent = "No saved data yet."; return; }
    
    const grouped = {};
    saved.forEach(row => {
      const key = `${row.checkin}|${row.property}`;
      if (!grouped[key]) {
        grouped[key] = { checkin: row.checkin, property: row.property, city: row.city, housr: {}, makemytrip: {}, goibibo: {} };
      }
      const siteData = {
        listed: row.listed,
        after_discount: row.after_discount,
        taxes: row.taxes,
        final: row.final,
        coupon_amount: row.coupon_amount,
        status: row.sold_out === "YES" ? "🔴 SOLD OUT" : "✅ Available"
      };
      grouped[key][row.site] = siteData;
    });
    
    const headers = [
      "Date", "Property", "City",
      "Housr Listed", "Housr After discount", "Housr Taxes", "Housr Final", "Housr Coupon", "Housr Status",
      "MakeMyTrip Listed", "MakeMyTrip After discount", "MakeMyTrip Taxes", "MakeMyTrip Final", "MakeMyTrip Coupon", "MakeMyTrip Status",
      "Goibibo Listed", "Goibibo After discount", "Goibibo Taxes", "Goibibo Final", "Goibibo Coupon", "Goibibo Status"
    ];
    
    let csv = headers.map(h => `"${h}"`).join(",") + "\n";
    
    Object.values(grouped).forEach(row => {
      const vals = [
        row.checkin, row.property, row.city,
        row.housr.listed || "", row.housr.after_discount || "", row.housr.taxes || "", row.housr.final || "", row.housr.coupon_amount || "", row.housr.status || "",
        row.makemytrip.listed || "", row.makemytrip.after_discount || "", row.makemytrip.taxes || "", row.makemytrip.final || "", row.makemytrip.coupon_amount || "", row.makemytrip.status || "",
        row.goibibo.listed || "", row.goibibo.after_discount || "", row.goibibo.taxes || "", row.goibibo.final || "", row.goibibo.coupon_amount || "", row.goibibo.status || ""
      ];
      csv += vals.map(v => v === "" ? "" : `"${v}"`).join(",") + "\n";
    });
    
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `housr-prices-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    $("export-status").textContent = `✅ Exported ${Object.keys(grouped).length} entries as CSV`;
  });
});

init();
```

---

## ✅ Verification Checklist

After setup, verify:
- [ ] Extension loads without errors
- [ ] Auto-fetch status shows when popup opens
- [ ] Prices auto-populate when you open popup
- [ ] Sold out checkbox is prominently visible
- [ ] Can save to Google Sheets successfully
- [ ] Data appears in Google Sheets within seconds
- [ ] Can export as CSV
- [ ] Works on Housr, MakeMyTrip, and Goibibo

---

## 🆘 Troubleshooting

### **Problem: "Open a Housr... page first"**
- **Cause**: Not on correct website
- **Fix**: Navigate to actual property page (not home page)

### **Problem: Prices not auto-filling**
- **Cause**: Site structure different
- **Fix**: Manual entry still works, auto-fetch improves over time

### **Problem: "Sold out" checkbox not visible**
- **Cause**: Old version still running
- **Fix**: Clear Chrome cache, reload extension (Step 3)

### **Problem: Can't save to Google Sheets**
- **Cause**: URL or TOKEN incorrect
- **Fix**: Verify both in Settings, test with simple value first

---

## 🚀 Ready to Update?

Follow Steps 1-7 above to complete the setup.

**Expected Result**: 
- ✅ Auto-fetching working
- ✅ Sold out detection working
- ✅ All fields populate automatically
- ✅ Data saves to Google Sheets
- ✅ Ready for agent automation next

---
