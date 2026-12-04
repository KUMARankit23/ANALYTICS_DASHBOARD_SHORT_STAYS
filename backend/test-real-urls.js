import puppeteer from "puppeteer";
import axios from "axios";

/**
 * Test Real URLs for Housr Q City
 * Testing actual URLs submitted by user
 */

const PROPERTY = {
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
 * Test 1: Housr Direct HTTP (simple)
 */
async function testHousrDirectHTTP() {
  console.log("\n" + "=".repeat(70));
  console.log(
    "TEST 1: HOUSR - DIRECT HTTP (Simple, No Browser)"
  );
  console.log("=".repeat(70));
  console.log(`URL: ${PROPERTY.housr_url}\n`);

  try {
    const response = await axios.get(PROPERTY.housr_url, {
      timeout: 10000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      validateStatus: () => true, // Accept all status codes
    });

    console.log(`✅ HTTP Status: ${response.status}`);

    if (response.status === 200) {
      // Look for price in HTML
      const priceMatch = response.data.match(/₹\s*([\d,]+)/);
      const rateMatch = response.data.match(
        /rate|price|cost|amount/i
      );

      console.log(`📄 Page loaded successfully`);

      if (priceMatch) {
        console.log(`💰 Price found in HTML: ₹${priceMatch[1]}`);
      } else {
        console.log(
          `⚠️ Price not found in static HTML (probably rendered by JavaScript)`
        );
      }

      // Show page title
      const titleMatch = response.data.match(/<title>(.*?)<\/title>/i);
      if (titleMatch) {
        console.log(`📋 Page Title: ${titleMatch[1]}`);
      }

      return { success: true, method: "HTTP", status: 200 };
    } else {
      console.log(`❌ HTTP Status: ${response.status}`);
      return { success: false, method: "HTTP", status: response.status };
    }
  } catch (error) {
    console.log(
      `❌ Error: ${error.message.substring(0, 100)}`
    );
    return { success: false, method: "HTTP", error: error.message };
  }
}

/**
 * Test 2: Housr with Puppeteer Browser
 */
async function testHousrBrowser() {
  let browser;
  console.log("\n" + "=".repeat(70));
  console.log(
    "TEST 2: HOUSR - WITH PUPPETEER BROWSER (JavaScript-aware)"
  );
  console.log("=".repeat(70));
  console.log(`URL: ${PROPERTY.housr_url}\n`);

  try {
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

    console.log("⏳ Loading page in browser...");
    const response = await page.goto(PROPERTY.housr_url, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    console.log(`✅ Page loaded - Status: ${response.status()}`);

    // Wait for JS to render
    await new Promise((resolve) => setTimeout(resolve, 3000));

    // Extract page content
    const data = await page.evaluate(() => {
      const getTextContent = (selector) => {
        const el = document.querySelector(selector);
        return el ? el.textContent.trim() : null;
      };

      // Try multiple selectors for price
      const price = (() => {
        const selectors = [
          "span[class*='price']",
          "div[class*='price']",
          "span[class*='amount']",
          ".amount",
          ".price-value",
          "[data-testid*='price']",
        ];
        for (let sel of selectors) {
          const el = document.querySelector(sel);
          if (el && el.textContent.match(/₹|\d+/)) {
            return el.textContent.trim();
          }
        }
        return null;
      })();

      const title = document.title;
      const bodyText = document.body.innerText.substring(0, 500);

      // Look for all text containing rupee symbol or numbers
      const allPrices = Array.from(document.querySelectorAll("*"))
        .map((el) => el.textContent)
        .filter((text) => text.match(/₹|Rs\.|rupees/i))
        .slice(0, 5)
        .join(" | ");

      // Check availability
      const availabilityText = document.body.innerText;
      const isSoldOut =
        /sold\s*out|not\s*available|no\s*rooms|unavailable/i.test(
          availabilityText
        );
      const isAvailable =
        /available|rooms\s*available|book\s*now/i.test(
          availabilityText
        );

      return {
        title,
        price,
        bodyText,
        allPrices,
        isSoldOut,
        isAvailable,
      };
    });

    console.log(`📋 Page Title: ${data.title}`);
    console.log(`\n📄 Page Content (first 300 chars):`);
    console.log(`${data.bodyText.substring(0, 300)}...\n`);

    if (data.price) {
      console.log(`💰 Found price: ${data.price}`);
    } else if (data.allPrices) {
      console.log(`💰 Found prices on page: ${data.allPrices}`);
    } else {
      console.log(
        `⚠️ Price not found on page - may need custom selectors`
      );
    }

    console.log(`\n📊 Availability:`);
    console.log(
      `  - Sold Out: ${data.isSoldOut ? "YES" : "NO"}`
    );
    console.log(
      `  - Available: ${data.isAvailable ? "YES" : "NO"}`
    );

    return {
      success: data.price ? true : false,
      method: "Browser",
      price: data.price,
      title: data.title,
    };
  } catch (error) {
    console.log(
      `❌ Error: ${error.message.substring(0, 150)}`
    );
    return {
      success: false,
      method: "Browser",
      error: error.message,
    };
  } finally {
    if (browser) await browser.close();
  }
}

/**
 * Test 3: MakeMyTrip Direct HTTP
 */
async function testMakeMyTripDirectHTTP() {
  console.log("\n" + "=".repeat(70));
  console.log("TEST 3: MAKEMYTRIP - DIRECT HTTP");
  console.log("=".repeat(70));
  console.log(`URL: ${PROPERTY.makemytrip_url}\n`);

  try {
    const response = await axios.get(PROPERTY.makemytrip_url, {
      timeout: 10000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      validateStatus: () => true,
    });

    console.log(`✅ HTTP Status: ${response.status}`);

    if (response.status === 200) {
      const titleMatch = response.data.match(
        /<title>(.*?)<\/title>/i
      );
      if (titleMatch) {
        console.log(`📋 Page Title: ${titleMatch[1]}`);
      }

      console.log(`📄 Page loaded successfully`);
      return { success: true, method: "HTTP", status: 200 };
    } else {
      console.log(`❌ HTTP Status: ${response.status}`);
      return { success: false, method: "HTTP", status: response.status };
    }
  } catch (error) {
    console.log(
      `❌ Error: ${error.message.substring(0, 100)}`
    );
    return { success: false, method: "HTTP", error: error.message };
  }
}

/**
 * Test 4: Goibibo Direct HTTP
 */
async function testGoibiboDirectHTTP() {
  console.log("\n" + "=".repeat(70));
  console.log("TEST 4: GOIBIBO - DIRECT HTTP");
  console.log("=".repeat(70));
  console.log(`URL: ${PROPERTY.goibibo_url}\n`);

  try {
    const response = await axios.get(PROPERTY.goibibo_url, {
      timeout: 10000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      validateStatus: () => true,
    });

    console.log(`✅ HTTP Status: ${response.status}`);

    if (response.status === 200) {
      const titleMatch = response.data.match(
        /<title>(.*?)<\/title>/i
      );
      if (titleMatch) {
        console.log(`📋 Page Title: ${titleMatch[1]}`);
      }

      console.log(`📄 Page loaded successfully`);
      return { success: true, method: "HTTP", status: 200 };
    } else {
      console.log(`❌ HTTP Status: ${response.status}`);
      return { success: false, method: "HTTP", status: response.status };
    }
  } catch (error) {
    console.log(
      `❌ Error: ${error.message.substring(0, 100)}`
    );
    return { success: false, method: "HTTP", error: error.message };
  }
}

/**
 * Main test runner
 */
async function runTests() {
  console.log("\n╔════════════════════════════════════════════════════════════════╗");
  console.log(
    "║      REAL URL SCRAPER TEST - HOUSR Q CITY                   ║"
  );
  console.log(
    "║      Testing URLs submitted by user                         ║"
  );
  console.log(
    "╚════════════════════════════════════════════════════════════════╝"
  );

  const results = [];

  // Run tests
  const test1 = await testHousrDirectHTTP();
  results.push(test1);

  const test2 = await testHousrBrowser();
  results.push(test2);

  const test3 = await testMakeMyTripDirectHTTP();
  results.push(test3);

  const test4 = await testGoibiboDirectHTTP();
  results.push(test4);

  // Summary
  console.log("\n" + "=".repeat(70));
  console.log("📊 SUMMARY");
  console.log("=".repeat(70));

  const successful = results.filter(
    (r) => r.success === true
  );
  console.log(`\n✅ Successful: ${successful.length}/${results.length}`);

  results.forEach((r, i) => {
    const icon = r.success ? "✅" : "⚠️";
    console.log(
      `${icon} Test ${i + 1} (${r.method}): ${r.success ? "SUCCESS" : "NEEDS BROWSER"}`
    );
  });

  console.log("\n" + "=".repeat(70));
  console.log("💡 INTERPRETATION");
  console.log("=".repeat(70));

  if (test2.success) {
    console.log(
      "\n✅ GREAT NEWS! Browser scraping works with real URLs!"
    );
    console.log(
      "\n   What this means:"
    );
    console.log("   • We CAN extract real pricing data");
    console.log("   • We CAN automate price collection");
    console.log("   • 24/7 real-time updates are possible");

    console.log(
      "\n   Next step:"
    );
    console.log("   • Build automated scraper for all 25 properties");
    console.log(
      "   • Schedule runs every 2-4 hours"
    );
    console.log("   • Dashboard will auto-update with real prices");
  } else {
    console.log(
      "\n⚠️ Browser loads page but price selectors need tuning"
    );
    console.log(
      "\n   What to do:"
    );
    console.log("   • Inspect page HTML to find correct selectors");
    console.log(
      "   • Update scraper with property-specific selectors"
    );
    console.log("   • Or use alternative extraction method");
  }

  console.log("\n" + "=".repeat(70) + "\n");
}

// Run tests
runTests().catch(console.error);
