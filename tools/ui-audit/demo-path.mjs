import { createRequire } from 'node:module';
import { delimiter, dirname, join, resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outputDirectory = join(root, 'tools', 'ui-audit', 'out');
const baseURL = process.env.UI_AUDIT_BASE_URL || 'http://localhost:5177';
const apiURL = process.env.UI_AUDIT_API_URL || 'http://localhost:3001';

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

function endpointPath(requestURL) {
  const url = new URL(requestURL);
  return `${url.origin}${url.pathname}`;
}

async function main() {
  await mkdir(outputDirectory, { recursive: true });
  const report = { baseURL, status: 'failed', steps: [], requests: [], nonGetRequests: [] };
  let browser;
  let page;
  let activeStep = null;
  const cache = new Map();

  try {
    const { chromium } = loadNpxPackage('playwright');
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      colorScheme: 'light'
    });
    await context.addInitScript(() => localStorage.setItem('housr-theme', 'light'));
    await context.route(`${apiURL}/api/**`, async route => {
      const request = route.request();
      if (request.method().toUpperCase() !== 'GET') {
        await route.continue();
        return;
      }
      const cached = cache.get(request.url());
      if (cached) {
        await route.fulfill(cached);
        return;
      }
      const response = await route.fetch({ timeout: 15000 });
      const body = await response.body();
      const entry = { status: response.status(), headers: response.headers(), body };
      if (response.status() >= 200 && response.status() < 300) cache.set(request.url(), entry);
      await route.fulfill(entry);
    });

    page = await context.newPage();
    report.consoleErrors = [];
    report.pageErrors = [];
    page.on('console', message => {
      if (message.type() === 'error') report.consoleErrors.push(message.text());
    });
    page.on('pageerror', error => report.pageErrors.push(error.message));
    page.on('request', request => {
      const method = request.method().toUpperCase();
      const endpoint = endpointPath(request.url());
      report.requests.push(`${method} ${endpoint}`);
      if (method !== 'GET') report.nonGetRequests.push(`${method} ${endpoint}`);
    });

    const recordStep = async (name, action) => {
      activeStep = name;
      const step = { name, status: 'failed' };
      report.steps.push(step);
      try {
        step.evidence = await action();
        step.status = 'passed';
        const screenshot = `tools/ui-audit/out/demo-${String(report.steps.length).padStart(2, '0')}-${name}.png`;
        await page.screenshot({ path: join(root, screenshot), fullPage: true });
        step.screenshot = screenshot;
      } catch (error) {
        step.error = error.message;
        throw error;
      }
    };

    await recordStep('overview-hero', async () => {
      await page.goto(`${baseURL.replace(/\/$/, '')}/#overview`, {
        waitUntil: 'networkidle',
        timeout: 45000
      });
      const hero = page.getByText(/Housr is priced above the lowest OTA on \d+ of \d+ comparable properties/);
      await hero.waitFor({ state: 'visible', timeout: 10000 });
      return (await hero.innerText()).trim();
    });

    await recordStep('leaderboard-drawer', async () => {
      const row = page.getByRole('button', { name: /Open .*price gap/ }).first();
      await row.waitFor({ state: 'visible', timeout: 10000 });
      const label = await row.getAttribute('aria-label');
      await row.click();
      await page.getByRole('dialog', { name: /.+/ }).waitFor({ state: 'visible', timeout: 5000 });
      return label;
    });

    await recordStep('filter-by-ota', async () => {
      await page.getByRole('button', { name: 'Close property details' }).click();
      await page.getByRole('button', { name: 'Property Pricing', exact: true }).click();
      const otaFilter = page.getByRole('combobox', { name: 'Filter by OTA' });
      await otaFilter.selectOption('makemytrip');
      await page.waitForTimeout(400);
      return {
        selectedOTA: await otaFilter.inputValue(),
        hash: await page.evaluate(() => window.location.hash)
      };
    });

    await recordStep('export-filtered-csv', async () => {
      const button = page.getByRole('button', { name: 'Export CSV' });
      if (await button.isDisabled()) throw new Error('CSV export is disabled because no rows match the OTA filter.');
      const downloadEvent = page.waitForEvent('download', { timeout: 10000 });
      await button.click();
      const download = await downloadEvent;
      const path = join(outputDirectory, 'demo-filtered.csv');
      await download.saveAs(path);
      return { file: 'tools/ui-audit/out/demo-filtered.csv', suggestedFilename: download.suggestedFilename() };
    });

    await recordStep('toggle-theme', async () => {
      const button = page.getByRole('button', { name: /Switch to .* theme/ });
      await button.click();
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
      return {
        theme: await page.evaluate(() => document.documentElement.dataset.theme),
        storedPreference: await page.evaluate(() => localStorage.getItem('housr-theme'))
      };
    });

    await recordStep('refresh-state-persistence', async () => {
      const hashBefore = await page.evaluate(() => window.location.hash);
      await page.reload({ waitUntil: 'networkidle' });
      await page.locator('main').waitFor({ state: 'visible', timeout: 10000 });
      const persisted = await page.getByRole('combobox', { name: 'Filter by OTA' }).inputValue();
      const hashAfter = await page.evaluate(() => window.location.hash);
      const themeState = await page.evaluate(() => ({
        theme: document.documentElement.dataset.theme || null,
        storedPreference: localStorage.getItem('housr-theme')
      }));
      if (themeState.theme !== 'dark') {
        throw new Error(`Theme did not persist after refresh: ${JSON.stringify(themeState)}.`);
      }
      if (persisted !== 'makemytrip') throw new Error(`OTA filter did not persist; found ${persisted}.`);
      if (!hashAfter.startsWith('#pricing')) throw new Error(`Pricing page hash did not persist; found ${hashAfter}.`);
      return {
        theme: themeState.theme,
        selectedOTA: persisted,
        hashBefore,
        hashAfter
      };
    });

    report.status = report.nonGetRequests.length === 0 ? 'passed' : 'failed';
    if (report.nonGetRequests.length) {
      report.failure = 'A non-GET request occurred during the demo path.';
    }
    await context.close();
  } catch (error) {
    report.failure = `${activeStep || 'setup'}: ${error.message}`;
    report.status = 'failed';
  } finally {
    if (browser) await browser.close();
    report.requests = [...new Set(report.requests)];
    report.nonGetRequests = [...new Set(report.nonGetRequests)];
    await writeFile(join(outputDirectory, 'demo-path-report.json'), JSON.stringify(report, null, 2));
  }

  console.log(`Demo path ${report.status}: ${report.steps.filter(step => step.status === 'passed').length}/${report.steps.length} steps passed`);
  console.log('Report: tools/ui-audit/out/demo-path-report.json');
  if (report.status !== 'passed') process.exitCode = 1;
}

await main();
