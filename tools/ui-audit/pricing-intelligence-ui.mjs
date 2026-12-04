import { createRequire } from 'node:module';
import { delimiter, dirname, join, resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outputDirectory = join(root, 'tools', 'ui-audit', 'out');
const baseURL = process.env.UI_AUDIT_BASE_URL || 'http://localhost:5177';

function loadNpxPackage(name) {
  const searchRoots = process.env.PATH.split(delimiter)
    .map(entry => resolve(entry, '..'))
    .filter((entry, index, entries) => entries.indexOf(entry) === index);
  for (const searchRoot of searchRoots) {
    const packagePath = join(searchRoot, ...name.split('/'));
    if (!existsSync(join(packagePath, 'package.json'))) continue;
    return createRequire(join(searchRoot, 'package.json'))(name);
  }
  throw new Error(`Could not resolve ${name} from the npx package path`);
}

const sampleRecords = [
  {
    captured_at: '2026-12-01T10:00:00.000Z',
    checkin: '2026-12-01',
    checkout: '2026-12-02',
    property: 'Housr Q City',
    city: 'Hyderabad',
    site: 'housr',
    listed: 2000,
    after_discount: 2000,
    taxes: 50,
    final: 2050,
    sold_out: 'NO'
  },
  {
    captured_at: '2026-12-01T10:01:00.000Z',
    checkin: '2026-12-01',
    checkout: '2026-12-02',
    property: 'Housr Q City',
    city: 'Hyderabad',
    site: 'makemytrip',
    listed: 2880,
    after_discount: 1452,
    coupon_name: 'MMTTRIPBONUS',
    coupon_amount: 263,
    taxes: 204,
    final: 1393,
    sold_out: 'NO'
  },
  {
    captured_at: '2026-12-01T10:02:00.000Z',
    checkin: '2026-12-01',
    checkout: '2026-12-02',
    property: 'Housr Q City',
    city: 'Hyderabad',
    site: 'goibibo',
    listed: 3040,
    after_discount: 1298,
    taxes: 100,
    final: 1398,
    sold_out: 'NO'
  },
  {
    captured_at: '2026-12-01T11:00:00.000Z',
    checkin: '2026-12-01',
    checkout: '2026-12-02',
    property: 'Housr Phase 1',
    city: 'Gurugram',
    site: 'housr',
    listed: 2389,
    sold_out: 'UNKNOWN'
  },
  {
    captured_at: '2026-12-01T11:01:00.000Z',
    checkin: '2026-12-01',
    checkout: '2026-12-02',
    property: 'Housr Phase 1',
    city: 'Gurugram',
    site: 'makemytrip',
    listed: 2780,
    after_discount: 2780,
    taxes: 162,
    final: 2942,
    sold_out: 'NO'
  },
  {
    captured_at: '2026-12-01T11:02:00.000Z',
    checkin: '2026-12-01',
    checkout: '2026-12-02',
    property: 'Housr 49 Spaze IT',
    city: 'Gurugram',
    site: 'housr',
    listed: 1995,
    sold_out: 'YES'
  }
];

async function main() {
  await mkdir(outputDirectory, { recursive: true });
  const report = {
    status: 'failed',
    fixtureNote: 'Uses user-provided sample values locally and labels the response INCOMPLETE; does not write or deploy data.',
    nonGetRequests: [],
    pageErrors: [],
    consoleErrors: []
  };
  let browser;
  let page;

  try {
    const { chromium } = loadNpxPackage('playwright');
    browser = await chromium.launch({ headless: true });
    page = await browser.newPage({ viewport: { width: 1440, height: 520 } });
    page.on('request', request => {
      if (request.method().toUpperCase() !== 'GET') {
        report.nonGetRequests.push(`${request.method().toUpperCase()} ${new URL(request.url()).pathname}`);
      }
    });
    page.on('pageerror', error => report.pageErrors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') report.consoleErrors.push(message.text());
    });
    await page.route('http://localhost:3001/api/pricing**', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(sampleRecords)
      })
    );

    await page.goto(`${baseURL.replace(/\/$/, '')}/#intelligence`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Website pricing against OTA rates' }).waitFor({ state: 'visible' });
    const table = page.locator('section[aria-label="Pricing intelligence comparison table"] table');
    const rowCount = await table.locator('tbody tr').count();
    const headerCount = await table.locator('thead tr').nth(1).locator('th').count();
    if (rowCount !== 3) throw new Error(`Expected three grouped property comparisons; received ${rowCount}.`);
    if (headerCount !== 23) throw new Error(`Expected 23 reference-format columns; received ${headerCount}.`);

    await page.locator('[aria-label="Scrollable pricing intelligence table"]').hover();
    await page.mouse.wheel(0, 400);
    await page.waitForFunction(() => document.querySelector('main')?.scrollTop > 0);
    report.verticalScrollTop = await page.locator('main').evaluate(element => element.scrollTop);

    const cityRow = table.locator('tbody tr').filter({ hasText: 'Housr Q City' });
    const cells = await cityRow.locator('td').allInnerTexts();
    const expected = [
      ['Listed', '₹2,000'],
      ['Final', '₹2,050'],
      ['Lowest OTA', '₹1,393'],
      ['Website target', '₹1,254'],
      ['Price cut', '₹796'],
      ['Cheaper by', '-47.2%'],
      ['Status', 'Website too high']
    ];
    const positions = [3, 6, 17, 18, 19, 20, 21];
    expected.forEach(([, value], index) => {
      if (!cells[positions[index]].includes(value)) {
        throw new Error(`Expected ${expected[index][0]} cell to include ${value}; received ${cells[positions[index]]}.`);
      }
    });

    await page.getByRole('button', { name: 'Scroll table right' }).click();
    await page.waitForFunction(() =>
      document.querySelector('[aria-label="Scrollable pricing intelligence table"]')?.scrollLeft > 0
    );
    report.horizontalScroll = await page.locator('[aria-label="Scrollable pricing intelligence table"]').evaluate(element => element.scrollLeft);
    await page.getByRole('button', { name: 'Scroll table left' }).click();
    await page.waitForFunction(() =>
      document.querySelector('[aria-label="Scrollable pricing intelligence table"]')?.scrollLeft === 0
    );

    const phaseOne = table.locator('tbody tr').filter({ hasText: 'Housr Phase 1' });
    const phaseCells = await phaseOne.locator('td').allInnerTexts();
    if (!phaseCells[21].includes('No website rate')) {
      throw new Error(`Expected sold-out/unknown website status, received ${phaseCells[21]}.`);
    }

    const soldOutRow = table.locator('tbody tr').filter({ hasText: 'Housr 49 Spaze IT' });
    const soldOutCells = await soldOutRow.locator('td').allInnerTexts();
    if (!soldOutCells[6].includes('Sold out')) {
      throw new Error(`Expected sold-out status in the Housr final cell, received ${soldOutCells[6]}.`);
    }

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) throw new Error('The wide comparison table caused document-level horizontal overflow.');
    if (report.nonGetRequests.length) throw new Error(`Unexpected non-GET requests: ${report.nonGetRequests.join(', ')}`);

    await page.screenshot({ path: join(outputDirectory, 'pricing-intelligence-fixture.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileLayout = await page.evaluate(() => {
      const scroller = document.querySelector('[aria-label="Scrollable pricing intelligence table"]');
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        tableContainerWidth: scroller?.clientWidth ?? 0,
        tableContentWidth: scroller?.scrollWidth ?? 0
      };
    });
    if (mobileLayout.documentWidth > mobileLayout.viewportWidth) {
      throw new Error(`Mobile layout overflowed the document: ${JSON.stringify(mobileLayout)}.`);
    }
    if (mobileLayout.tableContentWidth <= mobileLayout.tableContainerWidth) {
      throw new Error('Mobile table should scroll horizontally inside its focusable container.');
    }

    report.status = 'passed';
    report.rows = rowCount;
    report.columns = headerCount;
    report.ruleExample = cells;
    await page.screenshot({ path: join(outputDirectory, 'pricing-intelligence-fixture-390.png'), fullPage: true });
    report.mobileLayout = mobileLayout;
    await browser.close();
  } catch (error) {
    report.failure = error instanceof Error ? error.message : String(error);
    if (page) {
      report.pageState = await page.evaluate(() => ({
        hasPricingHeading: Boolean(document.querySelector('#pricing-intelligence-heading')),
        loading: Boolean(document.querySelector('[aria-busy="true"]')),
        errorAlertCount: document.querySelectorAll('[role="alert"]').length
      })).catch(() => null);
    }
    if (browser) await browser.close();
  } finally {
    report.nonGetRequests = [...new Set(report.nonGetRequests)];
    await writeFile(join(outputDirectory, 'pricing-intelligence-ui-report.json'), JSON.stringify(report, null, 2));
  }

  console.log(`Pricing intelligence UI ${report.status}: ${report.rows ?? 0} rows, ${report.columns ?? 0} columns`);
  console.log('Report: tools/ui-audit/out/pricing-intelligence-ui-report.json');
  if (report.status !== 'passed') process.exitCode = 1;
}

await main();
