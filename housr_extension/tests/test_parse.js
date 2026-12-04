const assert = require("assert");
const P = require("../extension/parse.js");
const PROPS = require("../extension/properties.js");

// Exact text of the real MMT review page screenshot (2 Dec 2026)
const page = `Price Breakup Hide Price Breakup
Base Price
1 Room x 1 Night
Travel Ka Muhurat
₹ 2,480
Discount by Property - ₹ 1,230
Price after Discount ₹ 1,250
Taxes & Fees ₹ 175
Promotion: MMTDEAL - ₹ 227
(MMT/Property Discount including GST Reversals)
Total Amount to be paid ₹ 1,198
Coupon Codes
MMTYESFEST ₹ 310 off`;
const d = P.extract(page, "makemytrip");
assert.deepStrictEqual(d, { listed: 2480, property_discount: 1230, after_discount: 1250, taxes: 175,
  coupon_name: "MMTDEAL", coupon_amount: 227, final: 1198 });
const r = { listed: d.listed, property_discount: d.property_discount, after_discount: d.after_discount,
  taxes: d.taxes, coupon_amount: d.coupon_amount, final: d.final };
assert.deepStrictEqual(P.audit(r), []); assert.strictEqual(r.computed_total, 1198);
assert.strictEqual(P.audit({ listed: 2480, property_discount: 1000, after_discount: 1250, taxes: 175, final: 1425 }).length, 1);

// Real URL from the user (review page)
const url = "https://www.makemytrip.com/hotels/hotel-review?_uCurrency=INR&cc=IN&checkin=12022026&checkout=12032026&city=CTHYDERA&hotelId=202509011342194272&searchText=Housr%20Q%20City%20Near%20US%20Consulate";
assert.deepStrictEqual(P.parseDates(url), { checkin: "2026-12-02", checkout: "2026-12-03" });
assert.deepStrictEqual(P.parseDates("https://x.com/?checkin=20261202&checkout=2026-12-03"), { checkin: "2026-12-02", checkout: "2026-12-03" });
assert.strictEqual(P.matchProperty(["", decodeURIComponent(url)], PROPS).name, "Housr Q City");
assert.strictEqual(P.matchProperty(["Housr 38 Medanta stay"], PROPS).name, "Housr 38 Medanta");
assert.strictEqual(P.detectSite("www.makemytrip.com"), "makemytrip");
assert.strictEqual(P.detectSite("live.ipms247.com"), "housr");
assert.strictEqual(P.detectSite("example.com"), null);
assert.strictEqual(P.parsePrice("₹1,844"), 1844);
console.log("all parser tests passed");
