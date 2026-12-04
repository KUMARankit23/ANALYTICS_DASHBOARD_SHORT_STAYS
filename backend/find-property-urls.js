import puppeteer from "puppeteer";
import axios from "axios";

/**
 * URL Discovery Tool
 * Searches for Housr property URLs on OTA websites
 */

const PROPERTIES_TO_FIND = [
  { name: "Housr Pune", city: "Pune" },
  { name: "Housr Wakad", city: "Pune" },
  { name: "Housr Bangalore", city: "Bangalore" },
];

/**
 * Search for property on Housr.com
 */
async function findHousrUrl(propertyName, city) {
  let browser;
  try {
    console.log(`\n🔍 Searching for: ${propertyName} (${city})`);
    console.log(`   Site: housrstays.com`);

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

    // Try different search URLs for Housr
    const searchUrls = [
      `https://housrstays.com/?city=${city.toLowerCase()}`,
      `https://housrstays.com/`,
    ];

    for (const searchUrl of searchUrls) {
      console.log(`   ⏳ Loading: ${searchUrl}`);

      try {
        await page.goto(searchUrl, {
          waitUntil: "networkidle2",
          timeout: 20000,
        });

        // Wait for content to render
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Search for property links
        const links = await page.evaluate((propName) => {
          return Array.from(document.querySelectorAll("a"))
            .filter(
              (a) =>
                a.textContent.toLowerCase().includes(propName.toLowerCase()) ||
                a.href.toLowerCase().includes(propName.toLowerCase())
            )
            .map((a) => ({
              text: a.textContent.trim(),
              href: a.href,
            }))
            .slice(0, 3);
        }, propertyName);

        if (links.length > 0) {
          console.log(`   ✅ Found ${links.length} links:`);
          links.forEach((link) => {
            console.log(`      • ${link.text}`);
            console.log(`        URL: ${link.href}`);
          });
          return links[0].href;
        }
      } catch (e) {
        console.log(`   ⚠️ Search attempt failed`);
      }
    }

    console.log(`   ❌ Not found on housrstays.com`);
    return null;
  } catch (error) {
    console.log(`   ❌ Error: ${error.message.substring(0, 80)}`);
    return null;
  } finally {
    if (browser) await browser.close();
  }
}

/**
 * Search for property on MakeMyTrip
 */
async function findMakeMyTripUrl(propertyName, city) {
  try {
    console.log(`\n🔍 Searching for: ${propertyName} (${city})`);
    console.log(`   Site: makemytrip.com`);
    console.log(
      `   Note: MakeMyTrip requires direct URL format - pattern search`
    );

    // MakeMyTrip URL pattern (usually includes property name and city)
    const searchPattern = `https://www.makemytrip.com/hotels/${propertyName
      .toLowerCase()
      .replace(/\s+/g, "-")}-${city.toLowerCase().replace(/\s+/g, "-")}-details-${city
      .toLowerCase()
      .replace(/\s+/g, "-")}.html`;

    console.log(`   📋 Expected pattern: ${searchPattern}`);

    // Try fetching to see if URL exists
    try {
      const response = await axios.head(searchPattern, {
        timeout: 5000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });

      if (response.status === 200) {
        console.log(`   ✅ Found: ${searchPattern}`);
        return searchPattern;
      }
    } catch (e) {
      console.log(`   ⚠️ Pattern didn't match, may need manual entry`);
    }

    return null;
  } catch (error) {
    console.log(
      `   ❌ Error: ${error.message.substring(0, 80)}`
    );
    return null;
  }
}

/**
 * Search for property on Goibibo
 */
async function findGoibiboUrl(propertyName, city) {
  try {
    console.log(`\n🔍 Searching for: ${propertyName} (${city})`);
    console.log(`   Site: goibibo.com`);
    console.log(
      `   Note: Goibibo requires search - complex URL pattern`
    );

    // Goibibo search would require more complex scraping
    // For now, suggest manual search
    const searchUrl = `https://www.goibibo.com/hotels/?city=${city.toLowerCase()}`;
    console.log(`   💡 Manual search URL: ${searchUrl}`);

    return null;
  } catch (error) {
    console.log(
      `   ❌ Error: ${error.message.substring(0, 80)}`
    );
    return null;
  }
}

/**
 * Main discovery runner
 */
async function discoverUrls() {
  console.log("\n╔════════════════════════════════════════════════════╗");
  console.log(
    "║      PROPERTY URL DISCOVERY TOOL                   ║"
  );
  console.log(
    "║      Finding URLs for properties without them      ║"
  );
  console.log("╚════════════════════════════════════════════════════╝");

  const results = [];

  for (const property of PROPERTIES_TO_FIND) {
    console.log(
      `\n${"=".repeat(60)}`
    );
    console.log(
      `PROPERTY: ${property.name} (${property.city})`
    );
    console.log("=".repeat(60));

    const urls = {
      name: property.name,
      city: property.city,
      housr_url: await findHousrUrl(
        property.name,
        property.city
      ),
      makemytrip_url: await findMakeMyTripUrl(
        property.name,
        property.city
      ),
      goibibo_url: await findGoibiboUrl(
        property.name,
        property.city
      ),
    };

    results.push(urls);

    // Delay between searches
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📋 DISCOVERY SUMMARY");
  console.log("=".repeat(60));

  results.forEach((r) => {
    console.log(`\n${r.name} (${r.city}):`);
    console.log(
      `  Housr: ${r.housr_url ? "✅ " + r.housr_url : "❌ Not found"}`
    );
    console.log(
      `  MakeMyTrip: ${r.makemytrip_url ? "✅ " + r.makemytrip_url : "❌ Not found"}`
    );
    console.log(
      `  Goibibo: ${r.goibibo_url ? "✅ " + r.goibibo_url : "❌ Not found"}`
    );
  });

  console.log("\n" + "=".repeat(60));
  console.log("💡 NEXT STEPS");
  console.log("=".repeat(60));
  console.log("\n1. Copy URLs from above");
  console.log("2. Paste into Property Management page on dashboard");
  console.log("3. Or add to Google Sheet directly");
  console.log("4. Then run scraper tests with real data\n");
}

// Run discovery
discoverUrls().catch(console.error);
