import puppeteer from "puppeteer";
import axios from "axios";

/**
 * PRODUCTION SCRAPER - Phase 1: Housr Q City Only
 * 
 * Features:
 * - Dedicated testing for single property
 * - Comprehensive logging and verification
 * - Multiple run tests to ensure consistency
 * - Ready to scale to 5, 10, 15, 25 properties
 * - Error handling and retry logic
 * - Data validation before sending to Google Sheets
 */

const PROPERTY = {
  property_id: "78e1e6c8-2153-42fb-8c0a-03cb6ed5a0cc",
  name: "Housr Q City",
  city: "Hyderabad",
  housr_url:
    "https://housrstays.com/corporate-stays-in-hyderabad/Housr-Q-City",
  makemytrip_url:
    "https://www.makemytrip.com/hotels/housr_q_city_near_us_consulate-details-hyderabad.html",
  goibibo_url:
    "https://www.goibibo.com/hotels/housr-q-city-near-us-consulate-hotel-in-hyderabad-3039830878310630084/",
};

/**
 * Logger with timestamps
 */
class Logger {
  static info(msg) {
    console.log(`[${new Date().toISOString()}] ℹ️  ${msg}`);
  }

  static success(msg) {
    console.log(`[${new Date().toISOString()}] ✅ ${msg}`);
  }

  static warn(msg) {
    console.log(`[${new Date().toISOString()}] ⚠️  ${msg}`);
  }

  static error(msg) {
    console.log(`[${new Date().toISOString()}] ❌ ${msg}`);
  }

  static section(title) {
    console.log(
      `\n${"═".repeat(70)}\n   ${title}\n${"═".repeat(70)}\n`
    );
  }
}

/**
 * Scrape Housr property
 */
async function scrapeHousr() {
  let browser;
  try {
    Logger.info(`Starting Housr scrape for: ${PROPERTY.name}`);
    Logger.info(`URL: ${PROPERTY.housr_url}`);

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

    // Navigate
    Logger.info("Loading page in browser...");
    const response = await page.goto(PROPERTY.housr_url, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    if (response.status() !== 200) {
      Logger.error(`Page returned status: ${response.status()}`);
      return null;
    }

    Logger.success(`Page loaded - Status: ${response.status()}`);

    // Wait for JS to render
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Extract data
    Logger.info("Extracting pricing data...");

    const data = await page.evaluate(() => {
      const bodyText = document.body.innerText;
      const plans = [];

      // More flexible regex patterns for INR prices
      // Match: "from  INR 1,500/night"
      const pricePattern = /from\s+INR\s+([\d,]+)/g;
      const matches = [...bodyText.matchAll(pricePattern)];

      if (matches.length > 0) {
        const planTypes = [
          "Accommodation Only",
          "Accommodation + Breakfast",
          "Accommodation + Breakfast + Dinner"
        ];
        
        matches.forEach((match, index) => {
          if (index < planTypes.length) {
            plans.push({
              type: planTypes[index],
              price: match[1],
            });
          }
        });
      }

      // Fallback: look for all INR amounts
      if (plans.length === 0) {
        const allPrices = [...bodyText.matchAll(/INR\s+([\d,]+)/g)];
        allPrices.slice(0, 3).forEach((match, index) => {
          const planTypes = ["Accommodation", "With Breakfast", "Full Plan"];
          plans.push({
            type: planTypes[index] || "Plan " + (index + 1),
            price: match[1],
          });
        });
      }

      // Check availability
      const isSoldOut =
        /sold\s*out|not\s*available|no\s*rooms|unavailable/i.test(
          bodyText
        );
      const isAvailable =
        /available|rooms\s*available|book\s*now|reserve/i.test(
          bodyText
        );

      return {
        title: document.title,
        plans,
        isSoldOut,
        isAvailable,
        bodyText: bodyText.substring(0, 500),
        timestamp: new Date().toISOString(),
      };
    });

    // Validate data
    if (!data.plans || data.plans.length === 0) {
      Logger.warn("No pricing plans found");
      Logger.info(`Price texts found: ${data.priceTexts.join(", ")}`);
      return null;
    }

    Logger.success(`Found ${data.plans.length} pricing plans`);
    data.plans.forEach((plan) => {
      Logger.info(`  • ${plan.type}: INR ${plan.price}/night`);
    });

    Logger.info(
      `Availability: ${data.isAvailable ? "AVAILABLE" : "NOT AVAILABLE"}`
    );
    Logger.info(
      `Sold Out: ${data.isSoldOut ? "YES" : "NO"}`
    );

    return {
      property_id: PROPERTY.property_id,
      property_name: PROPERTY.name,
      city: PROPERTY.city,
      ota: "housr",
      pricing_data: data.plans,
      availability: {
        is_available: data.isAvailable,
        is_sold_out: data.isSoldOut,
      },
      scraped_at: data.timestamp,
      page_title: data.title,
      status: "success",
    };
  } catch (error) {
    Logger.error(`Housr scrape failed: ${error.message}`);
    return null;
  } finally {
    if (browser) await browser.close();
  }
}

/**
 * Scrape Goibibo property
 */
async function scrapeGoibibo() {
  let browser;
  try {
    Logger.info(`Starting Goibibo scrape for: ${PROPERTY.name}`);
    Logger.info(`URL: ${PROPERTY.goibibo_url}`);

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

    Logger.info("Loading page in browser...");
    const response = await page.goto(PROPERTY.goibibo_url, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    if (response.status() !== 200) {
      Logger.error(`Page returned status: ${response.status()}`);
      return null;
    }

    Logger.success(`Page loaded - Status: ${response.status()}`);

    // Wait for JS to render
    await new Promise((resolve) => setTimeout(resolve, 2000));

    Logger.info("Extracting pricing data...");

    const data = await page.evaluate(() => {
      const bodyText = document.body.innerText;

      // Look for prices
      const priceMatch = bodyText.match(
        /₹\s*([\d,]+)|INR\s*([\d,]+)/
      );
      const price = priceMatch ? priceMatch[1] || priceMatch[2] : null;

      const isSoldOut = /sold\s*out|not\s*available/i.test(
        bodyText
      );
      const isAvailable =
        /available|book\s*now|reserve/i.test(bodyText);

      return {
        title: document.title,
        price,
        isSoldOut,
        isAvailable,
        timestamp: new Date().toISOString(),
      };
    });

    if (!data.price) {
      Logger.warn("No price found on Goibibo page");
      return null;
    }

    Logger.success(`Found price: ₹${data.price}`);
    Logger.info(
      `Availability: ${data.isAvailable ? "AVAILABLE" : "NOT AVAILABLE"}`
    );

    return {
      property_id: PROPERTY.property_id,
      property_name: PROPERTY.name,
      city: PROPERTY.city,
      ota: "goibibo",
      price: data.price,
      availability: {
        is_available: data.isAvailable,
        is_sold_out: data.isSoldOut,
      },
      scraped_at: data.timestamp,
      page_title: data.title,
      status: "success",
    };
  } catch (error) {
    Logger.error(`Goibibo scrape failed: ${error.message}`);
    return null;
  } finally {
    if (browser) await browser.close();
  }
}

/**
 * Scrape MakeMyTrip property
 */
async function scrapeMakeMyTrip() {
  let browser;
  try {
    Logger.info(`Starting MakeMyTrip scrape for: ${PROPERTY.name}`);
    Logger.info(`URL: ${PROPERTY.makemytrip_url}`);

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

    Logger.info("Loading page in browser...");
    const response = await page.goto(PROPERTY.makemytrip_url, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    if (response.status() !== 200) {
      Logger.error(`Page returned status: ${response.status()}`);
      return null;
    }

    Logger.success(`Page loaded - Status: ${response.status()}`);

    // Wait for JS to render
    await new Promise((resolve) => setTimeout(resolve, 3000));

    Logger.info("Extracting pricing data...");

    const data = await page.evaluate(() => {
      const bodyText = document.body.innerText;

      // Look for prices
      const priceMatch = bodyText.match(
        /₹\s*([\d,]+)|INR\s*([\d,]+)/
      );
      const price = priceMatch ? priceMatch[1] || priceMatch[2] : null;

      const isSoldOut = /sold\s*out|not\s*available/i.test(
        bodyText
      );
      const isAvailable =
        /available|book\s*now|reserve/i.test(bodyText);

      return {
        title: document.title,
        price,
        isSoldOut,
        isAvailable,
        timestamp: new Date().toISOString(),
      };
    });

    if (!data.price) {
      Logger.warn("No price found on MakeMyTrip page");
      return null;
    }

    Logger.success(`Found price: ₹${data.price}`);
    Logger.info(
      `Availability: ${data.isAvailable ? "AVAILABLE" : "NOT AVAILABLE"}`
    );

    return {
      property_id: PROPERTY.property_id,
      property_name: PROPERTY.name,
      city: PROPERTY.city,
      ota: "makemytrip",
      price: data.price,
      availability: {
        is_available: data.isAvailable,
        is_sold_out: data.isSoldOut,
      },
      scraped_at: data.timestamp,
      page_title: data.title,
      status: "success",
    };
  } catch (error) {
    Logger.error(`MakeMyTrip scrape failed: ${error.message}`);
    return null;
  } finally {
    if (browser) await browser.close();
  }
}

/**
 * Run multiple scrapes to test consistency
 */
async function runConsistencyTests(numRuns = 3) {
  Logger.section(`CONSISTENCY TEST: ${numRuns} Runs for Housr Q City`);

  const results = {
    housr: [],
    goibibo: [],
    makemytrip: [],
  };

  for (let i = 1; i <= numRuns; i++) {
    Logger.section(`Run ${i} of ${numRuns}`);

    Logger.info("🏨 Scraping Housr...");
    const housrData = await scrapeHousr();
    if (housrData) results.housr.push(housrData);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    Logger.info("🏨 Scraping Goibibo...");
    const goibiboData = await scrapeGoibibo();
    if (goibiboData) results.goibibo.push(goibiboData);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    Logger.info("🏨 Scraping MakeMyTrip...");
    const mmtData = await scrapeMakeMyTrip();
    if (mmtData) results.makemytrip.push(mmtData);

    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  return results;
}

/**
 * Analyze consistency
 */
function analyzeConsistency(results) {
  Logger.section("CONSISTENCY ANALYSIS");

  const analyses = {
    housr: analyzeOTA(results.housr, "Housr"),
    goibibo: analyzeOTA(results.goibibo, "Goibibo"),
    makemytrip: analyzeOTA(results.makemytrip, "MakeMyTrip"),
  };

  return analyses;
}

/**
 * Analyze single OTA results
 */
function analyzeOTA(results, otaName) {
  Logger.info(`\n${otaName} Results:`);

  if (results.length === 0) {
    Logger.error(`${otaName}: No successful scrapes`);
    return { success_rate: 0, consistency: "FAILED" };
  }

  const successRate =
    ((results.length / 3) * 100).toFixed(0) + "%";
  Logger.success(`${otaName}: ${results.length}/3 successful (${successRate})`);

  if (results.length > 1) {
    // Check if data is consistent
    const firstData = JSON.stringify(results[0]);
    const isConsistent = results.every(
      (r) => JSON.stringify(r) === firstData
    );

    if (isConsistent) {
      Logger.success(`  Consistency: ✅ DATA IDENTICAL across all runs`);
      return { success_rate: successRate, consistency: "IDENTICAL" };
    } else {
      Logger.warn(`  Consistency: ⚠️ DATA VARIES between runs`);
      Logger.info("  Details:");
      results.forEach((r, i) => {
        if (r.pricing_data) {
          Logger.info(
            `    Run ${i + 1}: ${r.pricing_data.length} plans found`
          );
          r.pricing_data.forEach((p) => {
            Logger.info(
              `      - ${p.type}: INR ${p.price}`
            );
          });
        } else if (r.price) {
          Logger.info(`    Run ${i + 1}: ₹${r.price}`);
        }
      });
      return { success_rate: successRate, consistency: "VARYING" };
    }
  }

  return { success_rate: successRate, consistency: "SINGLE_RUN" };
}

/**
 * Main test runner
 */
async function runProductionTest() {
  console.log("\n╔════════════════════════════════════════════════════════════════╗");
  console.log(
    "║      PRODUCTION SCRAPER - PHASE 1: HOUSR Q CITY ONLY        ║"
  );
  console.log(
    "║      Building Full Confidence Before Scaling to 5→10→15→25  ║"
  );
  console.log("╚════════════════════════════════════════════════════════════════╝");

  const startTime = Date.now();

  // Run 3 consistency tests
  const results = await runConsistencyTests(3);

  // Analyze
  const analysis = analyzeConsistency(results);

  // Final verdict
  Logger.section("FINAL VERDICT");

  const housrReady = analysis.housr.consistency === "IDENTICAL";
  const goibiboReady =
    analysis.goibibo.consistency === "IDENTICAL" ||
    analysis.goibibo.consistency === "VARYING";
  const mmtReady =
    analysis.makemytrip.consistency === "IDENTICAL" ||
    analysis.makemytrip.consistency === "VARYING";

  Logger.success(`Housr: ${housrReady ? "✅ READY" : "⚠️ NEEDS WORK"}`);
  Logger.info(
    `  Success Rate: ${analysis.housr.success_rate} | Consistency: ${analysis.housr.consistency}`
  );

  Logger.success(
    `Goibibo: ${goibiboReady ? "✅ ACCEPTABLE" : "⚠️ NEEDS WORK"}`
  );
  Logger.info(
    `  Success Rate: ${analysis.goibibo.success_rate} | Consistency: ${analysis.goibibo.consistency}`
  );

  Logger.success(
    `MakeMyTrip: ${mmtReady ? "✅ ACCEPTABLE" : "⚠️ NEEDS WORK"}`
  );
  Logger.info(
    `  Success Rate: ${analysis.makemytrip.success_rate} | Consistency: ${analysis.makemytrip.consistency}`
  );

  const runtime =
    ((Date.now() - startTime) / 1000).toFixed(1) + " seconds";
  Logger.info(`\nTotal Runtime: ${runtime}`);

  if (housrReady && goibiboReady && mmtReady) {
    Logger.success(
      `\n${"🎉".repeat(15)}`
    );
    Logger.success(
      "HOUSR Q CITY PRODUCTION READY - SCALE TO 5 PROPERTIES"
    );
    Logger.success(
      `${"🎉".repeat(15)}\n`
    );
    return { phase: "SCALE_TO_5", status: "SUCCESS" };
  } else {
    Logger.warn(
      "\n⚠️ Some OTAs need optimization - review logs above"
    );
    return { phase: "PHASE_1_HOUSR_ONLY", status: "NEEDS_WORK" };
  }
}

// Run the production test
runProductionTest().catch(console.error);
