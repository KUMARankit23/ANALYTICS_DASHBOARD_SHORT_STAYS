/**
 * Housr Price Recorder - Apps Script Backend
 * Receives price data from Chrome extension and writes to Google Sheet
 */
const SITES = [["housr", "Housr website"], ["makemytrip", "MakeMyTrip"], ["goibibo", "Goibibo"]];
const RAW_HEAD = ["captured_at", "checkin", "checkout", "property", "city", "site", "plan", "listed",
  "property_discount", "after_discount", "coupon_name", "coupon_amount", "taxes", "final",
  "computed_total", "mismatch", "logged_in"];

function doGet(e) { 
  return sendJson({ ok: true, test: true });
}

function doPost(e) {
  try {
    let rawData = e.postData.contents;
    if (!rawData) {
      return sendJson({ ok: false, error: "No data" });
    }
    
    const d = JSON.parse(rawData);
    const tokenFromSheet = PropertiesService.getScriptProperties().getProperty("TOKEN");
    
    if (!tokenFromSheet) {
      return sendJson({ ok: false, error: "TOKEN not set" });
    }
    
    if (d.token !== tokenFromSheet) {
      return sendJson({ ok: false, error: "bad token" });
    }
    
    if (!d.property || !d.checkin || !d.site) {
      return sendJson({ ok: false, error: "missing fields" });
    }
    
    const ss = SpreadsheetApp.getActive();
    appendRaw(ss, d);
    const action = upsertSummary(ss, d);
    
    return sendJson({ ok: true, action: action });
  } catch (err) { 
    return sendJson({ ok: false, error: err.toString() });
  }
}

function sendJson(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function appendRaw(ss, d) {
  let sh = ss.getSheetByName("Raw");
  if (!sh) { 
    sh = ss.insertSheet("Raw"); 
    sh.appendRow(RAW_HEAD); 
    sh.setFrozenRows(1); 
  }
  const now = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");
  const v = (x) => (x === null || x === undefined ? "" : x);
  sh.appendRow([now, d.checkin, d.checkout, d.property, d.city, d.site, d.plan, v(d.listed),
    v(d.property_discount), v(d.after_discount), d.coupon_name, v(d.coupon_amount), v(d.taxes),
    v(d.final), v(d.computed_total), d.mismatch, d.logged_in]);
}

function upsertSummary(ss, d) {
  let sh = ss.getSheetByName("Summary");
  if (!sh) {
    sh = ss.insertSheet("Summary");
    const g = ["Stay date", "Property", "City"], h = ["", "", ""];
    SITES.forEach(([k, label]) => { g.push(label, "", "", "", ""); h.push("Listed", "After discount", "Coupon / offer", "Taxes", "Final"); });
    g.push("Last updated"); h.push("");
    sh.getRange(1, 1, 2, g.length).setValues([g, h]).setFontWeight("bold");
    sh.setFrozenRows(2); sh.setFrozenColumns(3);
  }
  const si = SITES.findIndex((s) => s[0] === d.site);
  if (si < 0) throw new Error("unknown site");
  const col = 4 + si * 5;
  const last = Math.max(sh.getLastRow(), 2);
  let row = -1;
  if (last > 2) {
    const keys = sh.getRange(3, 1, last - 2, 2).getDisplayValues();
    for (let i = 0; i < keys.length; i++) if (keys[i][0] === d.checkin && keys[i][1] === d.property) { row = i + 3; break; }
  }
  const action = row < 0 ? "added" : "updated";
  if (row < 0) { row = last + 1; sh.getRange(row, 1, 1, 3).setNumberFormat("@").setValues([[d.checkin, d.property, d.city]]); }
  const v = (x) => (x === null || x === undefined ? "" : x);
  sh.getRange(row, col, 1, 5).setValues([[v(d.listed), v(d.after_discount), v(d.coupon_amount), v(d.taxes), v(d.final)]]);
  sh.getRange(row, 4 + SITES.length * 5).setValue(Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm"));
  return action;
}
