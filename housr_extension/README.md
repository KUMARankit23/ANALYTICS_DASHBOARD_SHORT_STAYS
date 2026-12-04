# Housr Price Recorder (manual capture)

Open a Housr / MakeMyTrip / Goibibo price page, click the extension, check the numbers, press Save.
Each save goes to your Google Sheet: tab `Raw` (history) and tab `Summary` (your layout: stay date +
property, then Listed / After discount / Coupon-offer / Taxes / Final under Housr, MakeMyTrip, Goibibo).

## 1. Sheet side (5 min)
1. Open your Google Sheet > Extensions > Apps Script. Paste `apps_script/Code.gs`.
2. Project Settings > Script properties > add `TOKEN` = a long random string.
3. Deploy > New deployment > Web app. Execute as: Me. Access: Anyone. Authorize, copy the URL.

## 2. Extension side
1. Chrome > chrome://extensions > turn on Developer mode > Load unpacked > pick the `extension` folder.
2. Open the extension on any supported page > Settings > paste the web app URL and the token.

## 3. Daily use
- MMT / Goibibo: go to the review page (the one with "Price Breakup") with the price breakup expanded, click the extension.
- Housr: open the booking engine page that shows the final price.
- The popup shows what it read. A green box means after-discount + taxes - coupon = final. Red means check the numbers.
- Same property + same stay date + same site saved again overwrites that Summary cell (Raw keeps both).
- Edit `extension/properties.js` if a site names a property differently, or pick it from the dropdown.

## Known limits
- MMT parsing is verified on one real review page. Goibibo and Housr label patterns are guesses: fix values by hand
  in the popup, then send a screenshot of that page to refine the patterns.
- "Coupon / offer" in Summary holds the coupon amount (a number). The plan name is kept in Raw only.
- Prices differ when logged in; Raw records whether the page showed "Login or Create Account".
- Bank offers (e.g. MMTYESFEST) are only recorded if you applied them before saving.
- Test parser: `node tests/test_parse.js`
