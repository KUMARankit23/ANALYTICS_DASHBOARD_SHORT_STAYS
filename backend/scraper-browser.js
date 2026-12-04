import puppeteer from "puppeteer";

/**
 * Browser-Based Web Scraper using Puppeteer
 * This scraper uses a headless browser to load pages with JavaScript
 * and extract real pricing data
 */

const PROPERTIES = [
  {
    name: "Housr Q City",
    city: "Hyderabad",
    housr_url: "https://housrstays.com/property/q-city",
  },
  {
    name: "Housr Wakad",
    city: "Pune",
    housr_url: "https://housrstays.com/property/wakad",
  },
  {
    name: "HSR-1",
    city: "Bangalore",
    housr_url: "https://housrstays.com/property/hsr-1",
  },
];

/**
 * Scrape a single property page using Puppeteer
 */
async function scrapeProperty(property) {
  let browser;
  try {
    console.log(`\n🔍 Scraping: ${property.name}`);
    console.log(`   URL: ${property.housr_url}`);

    browser = await puppeteer.launch({
      headless: "new",
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
      ],
    });

    const page = await browser.newPage();

    // Set viewport and user agent
    await page.setViewport({ width: 1280, height: 720 });
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    // Navigate to page
    console.log(`   ⏳ Loading page...`);
    await page.goto(property.housr_url, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    console.log(`   ✅ Page loaded successfully`);

    // Wait a bit for dynamic content
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Extract all text content to debug what's on the page
    const pageContent = await page.evaluate(() => {
      return {
        title: document.title,
        url: window.location.href,
        body_text: document.body.innerText.substring(0, 500),
        all_prices: Array.from(document.querySelectorAll("*"))
          .map((el) => el.textContent)
          .filter((text) => text.match(/₹|Rs\.|rupees/i))
          .slice(0, 5),
      };
    });

    console.log(`   📄 Page Title: ${pageContent.title}`);
    console.log(`   🔗 URL: ${pageContent.url}`);

    // Extract specific data
    const data = await page.evaluate(() => {
      const extractPrice = (text) => {
        const match = text.match(/₹?\s*([\d,]+)/);
        return match ? match[1] : null;
      };

      // Try multiple strategies to find price
      const priceElements = {
        byClass: Array.from(document.querySelectorAll("[class*='price']"))
          .map((el) => el.textContent.trim())
          .filter((t) => t)
          .slice(0, 3),
        byDataAttr: Array.from(document.querySelectorAll("[data-price]"))
          .map((el) => el.getAttribute("data-price"))
          .filter((t) => t),
        byId: Array.from(document.querySelectorAll("[id*='price']"))
          .map((el) => el.textContent.trim())
          .filter((t) => t)
          .slice(0, 3),
      };

      // Extract availability
      const availability = {
        soldOut: document.body.innerText.match(
          /sold\s*out|not\s*available|no\s*rooms/i
        )
          ? true
          : false,
        available: document.body.innerText.match(/available|rooms\s*available/i)
          ? true
          : false,
      };

      return {
        prices_found: priceElements,
        availability: availability,
        full_text_sample: document.body.innerText.substring(0, 1000),
      };
    });

    console.log(`   💰 Prices found:`, data.prices_found);
    console.log(`   📊 Availability:`, data.availability);

    if (
      data.prices_found.byClass.length > 0 ||
      data.prices_found.byDataAttr.length > 0
    ) {
      console.log(`   ✅ SUCCESS: Real pricing data found!`);
      return {
        success: true,
        property: property.name,
        prices: data.prices_found,
        availability: data.availability,
      };
    } else {
      console.log(`   ⚠️ PARTIAL: Page loaded but price extraction needs tuning`);
      return {
        success: false,
        property: property.name,
        reason: "Price selectors need adjustment",
        data_sample: data,
      };
    }
  } catch (error) {
    console.log(`   ❌ ERROR: ${error.message}`);
    return {
      success: false,
      property: property.name,
      error: error.message,
    };
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Run scraper on all properties
 */
async function runScraper() {
  console.log("╔════════════════════════════════════════════════════════╗");
  console.log("║   HOUSR BROWSER SCRAPER - REAL-TIME DATA TEST         ║");
  console.log("║   Using Puppeteer (Headless Chrome)                  ║");
  console.log("║   Testing if we can extract pricing from              ║");
  console.log("║   Housr property pages                                ║");
  console.log("╚════════════════════════════════════════════════════════╝\n");

  const results = [];

  for (const property of PROPERTIES) {
    const result = await scrapeProperty(property);
    results.push(result);

    // Delay between requests
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  // Print summary
  console.log("\n" + "=".repeat(60));
  console.log("📊 SUMMARY");
  console.log("=".repeat(60));

  const successful = results.filter((r) => r.success);
  const failed = results.filter((r) => !r.success);

  console.log(`\n✅ Successful: ${successful.length}/${results.length}`);
  successful.forEach((r) => {
    console.log(`   ✅ ${r.property}`);
  });

  if (failed.length > 0) {
    console.log(`\n❌ Failed: ${failed.length}/${results.length}`);
    failed.forEach((r) => {
      console.log(`   ❌ ${r.property}: ${r.reason || r.error}`);
    });
  }

  console.log("\n" + "=".repeat(60));
  console.log("💡 NEXT STEPS");
  console.log("=".repeat(60));

  if (successful.length > 0) {
    console.log(
      "\n✅ YES - Browser automation can extract pricing data!"
    );
    console.log(
      "\n   What this means:"
    );
    console.log("   • We CAN build an automated scraper");
    console.log("   • No manual website visits needed");
    console.log("   • Real-time pricing updates possible");

    console.log(
      "\n   What to do:"
    );
    console.log("   1. Build a scheduled scraper (runs every 1-2 hours)");
    console.log(
      "   2. Save pricing to Google Sheets via Apps Script API"
    );
    console.log("   3. Dashboard auto-updates with real prices");

    console.log(
      "\n   Timeline: 2-4 hours to implement full automation"
    );
  } else {
    console.log("\n⚠️ PARTIAL - Pages load but selectors need tuning");
    console.log("   Need to:");
    console.log("   • Inspect page HTML structure");
    console.log("   • Find correct CSS selectors for prices");
    console.log("   • Handle dynamic content loading");
  }

  console.log("\n" + "=".repeat(60) + "\n");
}

// Run the scraper
runScraper().catch(console.error);
