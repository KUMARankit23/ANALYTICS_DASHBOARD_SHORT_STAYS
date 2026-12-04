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

async function main() {
  await mkdir(outputDirectory, { recursive: true });
  const report = { status: 'failed', checks: [], requests: [], nonGetRequests: [], consoleErrors: [] };
  let browser;

  try {
    const { chromium } = loadNpxPackage('playwright');
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('request', request => {
      report.requests.push(`${request.method().toUpperCase()} ${new URL(request.url()).pathname}`);
      if (request.method().toUpperCase() !== 'GET') {
        report.nonGetRequests.push(`${request.method().toUpperCase()} ${new URL(request.url()).pathname}`);
      }
    });
    page.on('console', message => {
      if (message.type() === 'error') report.consoleErrors.push(message.text());
    });
    page.on('pageerror', error => report.consoleErrors.push(error.message));

    await page.goto(`${baseURL.replace(/\/$/, '')}/#overview`, {
      waitUntil: 'networkidle',
      timeout: 45000
    });
    await page.getByRole('heading', { name: 'Dashboard Overview' }).waitFor({ state: 'visible' });

    const checkDrawer = async (name, trigger, dialogName, requireRows = true) => {
      await trigger.click();
      const dialog = page.getByRole('dialog', { name: dialogName });
      await dialog.waitFor({ state: 'visible', timeout: 10000 });
      const rowCount = await dialog.locator('tbody tr').count();
      if (requireRows && rowCount === 0) throw new Error(`${name} drawer contains no data rows.`);
      const screenshot = `tools/ui-audit/out/overview-details-${name}.png`;
      await page.screenshot({ path: join(root, screenshot), fullPage: true });
      report.checks.push({ name, status: 'passed', rowCount, screenshot });
      await dialog.getByRole('button', { name: /Close .*details/ }).click();
    };

    await checkDrawer(
      'properties-kpi',
      page.getByRole('button', { name: /Total properties:/ }),
      'Properties in Property_Master'
    );
    await checkDrawer(
      'availability-kpi',
      page.getByRole('button', { name: /Available OTA pairs:/ }),
      'Available OTA pairs'
    );
    await checkDrawer(
      'comparison-panel',
      page.locator('section[aria-labelledby="ota-comparison-heading"]').getByRole('button', { name: 'View data' }),
      'OTA price comparison data'
    );
    await checkDrawer(
      'leaderboard-panel',
      page.locator('section[aria-labelledby="price-gap-heading"]').getByRole('button', { name: 'View data' }),
      'Price-gap comparisons',
      false
    );
    await checkDrawer(
      'activity-panel',
      page.locator('section[aria-labelledby="activity-heading"]').getByRole('button', { name: 'View activity data' }),
      'Recent collection activity'
    );

    if (report.nonGetRequests.length > 0) {
      throw new Error(`Unexpected non-GET requests: ${report.nonGetRequests.join(', ')}`);
    }
    if (report.consoleErrors.length > 0) {
      throw new Error(`Browser console errors: ${report.consoleErrors.join(' | ')}`);
    }
    report.status = 'passed';
    await browser.close();
  } catch (error) {
    report.failure = error instanceof Error ? error.message : String(error);
    if (browser) await browser.close();
  } finally {
    report.requests = [...new Set(report.requests)];
    await writeFile(join(outputDirectory, 'overview-details-report.json'), JSON.stringify(report, null, 2));
  }

  console.log(`Overview details ${report.status}: ${report.checks.length}/${5} checks passed`);
  console.log('Report: tools/ui-audit/out/overview-details-report.json');
  if (report.status !== 'passed') process.exitCode = 1;
}

await main();
