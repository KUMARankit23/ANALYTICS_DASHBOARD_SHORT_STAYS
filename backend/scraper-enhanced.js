import puppeteer from "puppeteer";

/**
 * ENHANCED SCRAPER - Extract ALL pricing details
 * Including: taxes, discounts, coupons, final prices, etc.
 */

const PROPERTY = {
  property_id: "78e1e6c8-2153-42fb-8c0a-03cb6ed5a0cc",
  name: "Housr Q City",
  city: "Hyderabad",
  housr_url:
    "https://housrstays.com/corporate-stays-in-hyderabad/Housr-Q-City",
};

/**
 * Enhanced scrape with detailed pricing breakdown
 */
async function scrapeEnhanced() {
  let browser;
  try {
    console.log("\n╔════════════════════════════════════════════════════════╗");
    console.log(
      "║   ENHANCED SCRAPER - DETAILED PRICING EXTRACTION       ║"
    );
    console.log(
      "║   Looking for: Base Price, Taxes, Discounts, Coupons   ║"
    );
    console.log("╚════════════════════════════════════════════════════════╝\n");

    console.log(`[INFO] Property: ${PROPERTY.name}`);
    console.log(`[INFO] URL: ${PROPERTY.housr_url}\n`);

    browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
      ],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    console.log("[LOAD] Loading page...");
    const response = await page.goto(PROPERTY.housr_url, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    if (response.status() !== 200) {
      console.log(`[ERROR] Page returned status: ${response.status()}`);
      return null;
    }

    console.log(`[SUCCESS] Page loaded - Status: ${response.status()}\n`);

    // Wait for JS to render
    await new Promise((resolve) => setTimeout(resolve, 3000));

    console.log("[EXTRACT] Extracting detailed pricing data...\n");

    const data = await page.evaluate(() => {
      const bodyText = document.body.innerText;
      const html = document.documentElement.innerHTML;

      // Extract all pricing information
      const pricing = {};

      // Pattern 1: Look for base prices
      const basePricePattern = /from\s+INR\s+([\d,]+)/g;
      const baseMatches = [...bodyText.matchAll(basePricePattern)];

      // Pattern 2: Look for GST/Tax information
      const taxPattern = /(?:gst|tax|GST|TAX|taxes)\s*:?\s*(?:INR\s+)?([\d,]+)|(\d+%)/gi;
      const taxMatches = [...bodyText.matchAll(taxPattern)];

      // Pattern 3: Look for discount information
      const discountPattern =
        /(?:discount|offer|savings|save|off)\s*:?\s*(?:INR\s+)?([\d,]+)|(\d+%)/gi;
      const discountMatches = [...bodyText.matchAll(discountPattern)];

      // Pattern 4: Look for coupon codes
      const couponPattern =
        /(?:coupon|code|promo|COUPON|CODE|PROMO)\s*:?\s*([A-Z0-9]+)/g;
      const couponMatches = [...bodyText.matchAll(couponPattern)];

      // Pattern 5: Look for final/total prices
      const finalPattern = /(?:final|total|payable|you pay)\s*:?\s*INR\s+([\d,]+)/gi;
      const finalMatches = [...bodyText.matchAll(finalPattern)];

      // Pattern 6: Look for extra charges
      const extraChargesPattern =
        /(?:extra|additional|charge|fee)\s*:?\s*INR\s+([\d,]+)/gi;
      const extraMatches = [...bodyText.matchAll(extraChargesPattern)];

      // Pattern 7: Look for per-night or per-day pricing
      const perNightPattern = /INR\s+([\d,]+)\s*\/\s*(?:night|day|per night|per day)/gi;
      const perNightMatches = [...bodyText.matchAll(perNightPattern)];

      // Extract pricing plans with breakdown
      const plans = [];
      const planTypes = [
        "Accommodation Only",
        "Accommodation + Breakfast",
        "Accommodation + Breakfast + Dinner",
      ];

      baseMatches.slice(0, 3).forEach((match, index) => {
        plans.push({
          plan_id: index + 1,
          plan_type: planTypes[index] || `Plan ${index + 1}`,
          base_price_inr: match[1],
          base_price: `INR ${match[1]}/night`,
        });
      });

      // Look for specific pricing breakdown sections
      const pricingBreakdown = {
        base_prices: baseMatches.slice(0, 5).map((m) => m[1]),
        taxes: taxMatches.slice(0, 5).map((m) => m[1] || m[2] || ""),
        discounts: discountMatches
          .slice(0, 5)
          .map((m) => m[1] || m[2] || ""),
        coupons: couponMatches.slice(0, 5).map((m) => m[1]),
        final_prices: finalMatches.slice(0, 5).map((m) => m[1]),
        extra_charges: extraMatches.slice(0, 5).map((m) => m[1]),
        per_night_prices: perNightMatches
          .slice(0, 10)
          .map((m) => m[1]),
      };

      // Look for structured pricing data in page content
      const allText = bodyText.toLowerCase();
      const hasGST =
        allText.includes("gst") ||
        allText.includes("tax") ||
        allText.includes("taxes");
      const hasDiscount =
        allText.includes("discount") ||
        allText.includes("offer") ||
        allText.includes("save");
      const hasCoupon =
        allText.includes("coupon") ||
        allText.includes("promo") ||
        allText.includes("code");

      return {
        plans,
        pricingBreakdown,
        indicators: {
          has_gst_info: hasGST,
          has_discount_info: hasDiscount,
          has_coupon_info: hasCoupon,
        },
        raw_text_sample: bodyText.substring(0, 1000),
      };
    });

    // Display results
    console.log("═".repeat(60));
    console.log("📊 DETAILED PRICING DATA FOUND");
    console.log("═".repeat(60));

    console.log("\n💰 PRICING PLANS:");
    data.plans.forEach((plan) => {
      console.log(
        `  ${plan.plan_id}. ${plan.plan_type}: ${plan.base_price}`
      );
    });

    console.log(
      "\n📈 PRICING BREAKDOWN INDICATORS:"
    );
    console.log(
      `  Base Prices Found: ${data.pricingBreakdown.base_prices.filter((p) => p).length} items`
    );
    if (data.pricingBreakdown.base_prices.length > 0) {
      console.log(
        `    Values: ${data.pricingBreakdown.base_prices.join(", ")}`
      );
    }

    console.log(
      `  Tax/GST Found: ${data.pricingBreakdown.taxes.filter((t) => t).length} items`
    );
    if (data.pricingBreakdown.taxes.length > 0) {
      console.log(
        `    Values: ${data.pricingBreakdown.taxes.join(", ")}`
      );
    }

    console.log(
      `  Discounts Found: ${data.pricingBreakdown.discounts.filter((d) => d).length} items`
    );
    if (data.pricingBreakdown.discounts.length > 0) {
      console.log(
        `    Values: ${data.pricingBreakdown.discounts.join(", ")}`
      );
    }

    console.log(
      `  Coupons Found: ${data.pricingBreakdown.coupons.filter((c) => c).length} items`
    );
    if (data.pricingBreakdown.coupons.length > 0) {
      console.log(
        `    Codes: ${data.pricingBreakdown.coupons.join(", ")}`
      );
    }

    console.log(
      `  Final Prices Found: ${data.pricingBreakdown.final_prices.filter((f) => f).length} items`
    );
    if (data.pricingBreakdown.final_prices.length > 0) {
      console.log(
        `    Values: ${data.pricingBreakdown.final_prices.join(", ")}`
      );
    }

    console.log(
      `  Extra Charges Found: ${data.pricingBreakdown.extra_charges.filter((e) => e).length} items`
    );
    if (data.pricingBreakdown.extra_charges.length > 0) {
      console.log(
        `    Values: ${data.pricingBreakdown.extra_charges.join(", ")}`
      );
    }

    console.log("\n🔍 AVAILABLE DATA INDICATORS:");
    console.log(
      `  GST/Tax Information: ${data.indicators.has_gst_info ? "✅ YES" : "❌ NOT FOUND"}`
    );
    console.log(
      `  Discount Information: ${data.indicators.has_discount_info ? "✅ YES" : "❌ NOT FOUND"}`
    );
    console.log(
      `  Coupon Information: ${data.indicators.has_coupon_info ? "✅ YES" : "❌ NOT FOUND"}`
    );

    console.log("\n" + "═".repeat(60));
    console.log("💡 INTERPRETATION");
    console.log("═".repeat(60));

    if (
      !data.indicators.has_gst_info &&
      !data.indicators.has_discount_info &&
      !data.indicators.has_coupon_info
    ) {
      console.log(
        "\n⚠️  FINDING: This property page does NOT display:"
      );
      console.log(
        "   • GST/Tax breakdown details"
      );
      console.log(
        "   • Discount/Offer information"
      );
      console.log(
        "   • Coupon codes"
      );
      console.log(
        "\n📝 EXPLANATION:"
      );
      console.log(
        "   The displayed prices (₹1,500-₹1,800) are likely:"
      );
      console.log(
        "   ✓ Base prices (before taxes)"
      );
      console.log(
        "   ✓ Taxes may be applied at checkout"
      );
      console.log(
        "   ✓ Discounts may be dynamic/user-specific"
      );
      console.log(
        "   ✓ Coupon codes managed separately"
      );
      console.log(
        "\n🎯 RECOMMENDATION:"
      );
      console.log(
        "   1. These details may only be visible at checkout"
      );
      console.log(
        "   2. Need to check booking flow for complete pricing"
      );
      console.log(
        "   3. Store base price + note that taxes/discounts apply at booking"
      );
    } else {
      console.log(
        "\n✅ FOUND: Pricing details are displayed on page"
      );
      console.log(
        "   Details above show all extracted values"
      );
    }

    console.log("\n" + "═".repeat(60) + "\n");

    return data;
  } catch (error) {
    console.log(
      `[ERROR] Scrape failed: ${error.message}`
    );
    return null;
  } finally {
    if (browser) await browser.close();
  }
}

// Run enhanced scraper
scrapeEnhanced().catch(console.error);
