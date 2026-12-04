const $ = (id) => document.getElementById(id);
const NUM = ["listed", "property_discount", "after_discount", "taxes", "coupon_amount", "final"];
const TXT = ["checkin", "checkout", "plan", "coupon_name"];

function read() {
  const r = { site: $("site").value, property: $("property").value };
  TXT.forEach((k) => (r[k] = $(k).value.trim()));
  NUM.forEach((k) => (r[k] = $(k).value === "" ? null : Number($(k).value)));
  return r;
}
function refreshFlags() {
  const r = read(); const flags = Parse.audit(r); const el = $("flags");
  if (r.final == null) { el.className = "warn"; el.textContent = "No final price yet. Open the price breakup / payment summary page."; return; }
  if (r.computed_total == null) { el.className = "warn"; el.textContent = "Cannot audit (after-discount or taxes missing)."; return; }
  el.className = flags.length ? "bad" : "ok";
  el.textContent = flags.length ? "Check: " + flags.join("; ") + ` (computed ${r.computed_total})` : `Reconciles: ${r.computed_total} = final`;
}

async function init() {
  PROPERTIES.forEach((p) => $("property").add(new Option(`${p.name} (${p.city})`, p.name)));
  const saved = await chrome.storage.local.get(["url", "token"]);
  $("url").value = saved.url || ""; $("token").value = saved.token || "";

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let host = ""; try { host = new URL(tab.url).hostname; } catch (e) {}
  const site = Parse.detectSite(host);
  if (!site) { $("msg").style.display = "block"; $("msg").textContent = "Open a Housr, MakeMyTrip or Goibibo page first."; return; }
  $("site").value = site;

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id, allFrames: true },
    func: () => ({ title: document.title, h1: (document.querySelector("h1") || {}).innerText || "",
                   text: document.body ? document.body.innerText : "" })
  });
  const frames = results.map((x) => x.result).filter(Boolean);
  const text = frames.map((f) => f.text).join("\n");
  const d = Parse.extract(text, site);
  const dates = Parse.parseDates(tab.url);
  const prop = Parse.matchProperty(
    [frames[0].title + " " + frames[0].h1, decodeURIComponent(tab.url), text.slice(0, 2000)], PROPERTIES);

  if (prop) $("property").value = prop.name;
  $("checkin").value = dates.checkin || ""; $("checkout").value = dates.checkout || "";
  ["listed", "property_discount", "after_discount", "taxes", "coupon_amount", "final"].forEach((k) => { if (d[k] != null) $(k).value = d[k]; });
  if (d.coupon_name) $("coupon_name").value = d.coupon_name;
  window._loggedIn = /login or create account/i.test(text) ? "no" : "yes/unknown";

  const missing = [];
  if (d.final == null) missing.push("final price");
  if (!prop) missing.push("property");
  if (!dates.checkin) missing.push("dates");
  if (missing.length) { $("msg").style.display = "block"; $("msg").textContent = "Could not read: " + missing.join(", ") + ". Fill them in by hand, or expand 'Price Breakup' on the page and reopen this popup."; }
  refreshFlags();
}

document.addEventListener("input", refreshFlags);
$("url").addEventListener("change", () => chrome.storage.local.set({ url: $("url").value.trim() }));
$("token").addEventListener("change", () => chrome.storage.local.set({ token: $("token").value.trim() }));

$("save").addEventListener("click", async () => {
  const r = read(); const st = $("status");
  const url = $("url").value.trim(), token = $("token").value.trim();
  if (!url || !token) { st.textContent = "Set the web app URL and token under Settings."; return; }
  if (!r.checkin || !r.property || r.final == null) { st.textContent = "Property, check-in and final price are required."; return; }
  const p = PROPERTIES.find((x) => x.name === r.property);
  const flags = Parse.audit(r);
  const payload = { token, ...r, city: p ? p.city : "", computed_total: r.computed_total ?? null,
                    mismatch: flags.length ? "YES" : (r.computed_total == null ? "" : "NO"),
                    logged_in: window._loggedIn || "" };
  st.textContent = "Saving...";
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
    const out = await res.json();
    st.textContent = out.ok ? `Saved ✓ (${out.action})` : "Error: " + out.error;
  } catch (e) { st.textContent = "Failed: " + e.message; }
});
init();
