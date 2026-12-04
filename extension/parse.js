(function (root) {
  const P = {};
  const CUR = "(?:₹|Rs\\.?|INR)";
  const num = "([\\d,]+(?:\\.\\d+)?)";
  const R = (s) => new RegExp(s, "i");

  // Label patterns per site. MMT is verified against a real review-page screenshot (2 Dec 2026).
  // Goibibo and Housr patterns are GUESSES: the popup lets you correct values before saving.
  const MMT = {
    listed:            [R(`Base Price[\\s\\S]*?${CUR}\\s*${num}`)],
    property_discount: [R(`Discount by Property\\s*-?\\s*${CUR}\\s*${num}`)],
    after_discount:    [R(`Price after Discount\\s*${CUR}\\s*${num}`)],
    taxes:             [R(`Taxes\\s*&\\s*Fees[\\s\\S]*?${CUR}\\s*${num}`)],
    coupon:            [R(`Promotion:\\s*(\\w+)[\\s\\S]*?${CUR}\\s*${num}`)],
    final:             [R(`Total Amount to be paid\\s*${CUR}\\s*${num}`)]
  };
  P.PATTERNS = {
    makemytrip: MMT,
    goibibo: {  // Goibibo specific patterns - tested on real page
      listed:            [R(`Base Price[\\s\\S]*?${CUR}\\s*${num}`), R(`Price[\\s\\S]{0,20}${CUR}\\s*${num}`)],
      property_discount: [R(`Total Discount[\\s\\S]*?-${CUR}\\s*${num}`), R(`Discount[\\s\\S]{0,30}${CUR}\\s*${num}`)],
      after_discount:    [R(`Price after Discount[\\s\\S]*?${CUR}\\s*${num}`), R(`Subtotal[\\s\\S]*?${CUR}\\s*${num}`)],
      taxes:             [R(`Taxes?\\s*&\\s*(?:Service\\s+)?Fees?[\\s\\S]{0,30}${CUR}\\s*${num}`), R(`GST[\\s\\S]{0,20}${CUR}\\s*${num}`)],
      coupon:            [R(`(?:Coupon|Promo)[^\\n]*?(\\w{4,})[\\s\\S]*?-\\s*${CUR}\\s*${num}`)],
      final:             [R(`Total Amount to be\\s*paid[\\s\\S]*?${CUR}\\s*${num}`), R(`Amount Payable[\\s\\S]*?${CUR}\\s*${num}`)]
    },
    housr: {    // Updated for Housr booking engine format - captures first ₹ amount as listed, second as taxes, third as final
      listed:            [R(`Room[^₹]*${CUR}\\s*${num}`), R(`Children[^₹]*${CUR}\\s*${num}`), R(`${CUR}\\s*${num}.*?Room`), R(`(?:Room Charges?|Rate|Base Price|Total Room Charges?)[\\s\\S]*?${CUR}\\s*${num}`)],
      property_discount: [R(`Discount\\s*-?\\s*${CUR}\\s*${num}`), R(`Property Discount\\s*-?\\s*${CUR}\\s*${num}`)],
      after_discount:    [R(`(?:Sub ?Total|Price after Discount|Subtotal)[\\s\\S]*?${CUR}\\s*${num}`)],
      taxes:             [R(`\\+\\s*${CUR}\\s*${num}`), R(`(?:Taxes?(?: & Fees)?|Taxes\\s*&\\s*fees)\\s*:?\\s*${CUR}\\s*${num}`), R(`(?:GST|Service Tax|Taxes and Fees)[\\s\\S]*?${CUR}\\s*${num}`)],
      coupon:            [R(`(?:Promo(?:tion)?|Coupon)[^\\n]*?(\\w{4,})[\\s\\S]*?-\\s*${CUR}\\s*${num}`)],
      final:             [R(`Pay\\s+now\\s*${CUR}\\s*${num}`), R(`(?:Total|Grand Total|Total Amount|Total Payable)\\s*:?\\s*${CUR}\\s*${num}(?!.*Room)`)]
    }
  };

  P.parsePrice = (t) => {
    if (t == null) return null;
    const m = String(t).match(/\d[\d,]*(?:\.\d+)?/);
    return m ? parseFloat(m[0].replace(/,/g, "")) : null;
  };

  P.detectSite = (host) => {
    if (/makemytrip\.com$/.test(host)) return "makemytrip";
    if (/goibibo\.com$/.test(host)) return "goibibo";
    if (/housrstays\.com$|ipms247\.com$|letsbook\.me$/.test(host)) return "housr";
    return null;
  };

  P.extract = (text, site) => {
    const pats = P.PATTERNS[site] || {};
    const out = {};
    for (const [field, list] of Object.entries(pats)) {
      for (const rx of list) {
        const m = text.match(rx);
        if (!m) continue;
        if (field === "coupon") { out.coupon_name = m[1]; out.coupon_amount = P.parsePrice(m[2]); }
        else out[field] = P.parsePrice(m[1]);
        break;
      }
    }
    return out;
  };

  const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const fromEight = (s) => {            // 12022026 (MMDDYYYY) or 20261202 (YYYYMMDD)
    if (!/^\d{8}$/.test(s)) return null;
    if (+s.slice(0, 4) >= 2020 && +s.slice(0, 4) <= 2100) return iso(s.slice(0, 4), s.slice(4, 6), s.slice(6, 8));
    return iso(s.slice(4, 8), s.slice(0, 2), s.slice(2, 4));
  };
  const fromAny = (v) => {
    if (!v) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    return fromEight(v.replace(/\D/g, ""));
  };
  P.parseDates = (url) => {
    let u; try { u = new URL(url); } catch (e) { return {}; }
    const q = u.searchParams;
    const ci = fromAny(q.get("checkin") || q.get("checkIn") || q.get("check_in") || q.get("arrival"));
    const co = fromAny(q.get("checkout") || q.get("checkOut") || q.get("check_out") || q.get("departure"));
    return { checkin: ci, checkout: co };
  };

  P.matchProperty = (haystacks, props) => {
    let best = null, bestLen = 0;
    for (const h of haystacks) {
      const t = (h || "").toLowerCase();
      if (!t) continue;
      for (const p of props) for (const k of p.keywords)
        if (t.includes(k) && k.length > bestLen) { best = p; bestLen = k.length; }
      if (best) return best;           // earlier haystacks (title/url) win over body text
    }
    return null;
  };

  P.audit = (r) => {
    const flags = [];
    if (r.after_discount != null && r.taxes != null) {
      r.computed_total = r.after_discount + r.taxes - (r.coupon_amount || 0);
      if (r.final != null && Math.abs(r.computed_total - r.final) > 1) flags.push("final != after+taxes-coupon");
    }
    if (r.listed != null && r.property_discount != null && r.after_discount != null &&
        Math.abs(r.listed - r.property_discount - r.after_discount) > 1) flags.push("listed-discount != after");
    return flags;
  };

  if (typeof module !== "undefined") module.exports = P; else root.Parse = P;
})(typeof self !== "undefined" ? self : this);
