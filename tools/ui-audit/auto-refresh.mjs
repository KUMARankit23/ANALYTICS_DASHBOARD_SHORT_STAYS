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
  const report = {
    status: 'failed',
    fixtureNote: 'API responses are stubbed as empty arrays; this verifies polling behavior only.',
    refreshIntervalMs: 60_000,
    requests: {},
    nonGetRequests: []
  };
  let browser;

  try {
    const { chromium } = loadNpxPackage('playwright');
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(() => {
      const nativeSetInterval = window.setInterval.bind(window);
      const nativeClearInterval = window.clearInterval.bind(window);
      window.__minuteRefreshCallbacks = [];
      window.setInterval = (callback, delay, ...args) => {
        if (delay === 60_000) {
          const id = nativeSetInterval(() => {}, 2_147_483_647);
          window.__minuteRefreshCallbacks.push({
            id,
            active: true,
            callback: () => callback(...args)
          });
          return id;
        }
        return nativeSetInterval(callback, delay, ...args);
      };
      window.clearInterval = id => {
        const tracked = window.__minuteRefreshCallbacks.find(entry => entry.id === id);
        if (tracked) tracked.active = false;
        nativeClearInterval(id);
      };
    });

    const counts = { pricing: 0, properties: 0 };
    await context.route('http://localhost:3001/api/**', async route => {
      const request = route.request();
      const endpoint = new URL(request.url()).pathname.split('/').pop();
      if (request.method().toUpperCase() !== 'GET') {
        report.nonGetRequests.push(`${request.method().toUpperCase()} ${new URL(request.url()).pathname}`);
      } else if (endpoint === 'pricing' || endpoint === 'properties') {
        counts[endpoint] += 1;
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });

    const page = await context.newPage();
    await page.goto(`${baseURL.replace(/\/$/, '')}/#overview`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Dashboard Overview' }).waitFor({ state: 'visible' });
    if (counts.pricing !== 1 || counts.properties !== 1) {
      throw new Error(`Expected one initial GET per endpoint; observed ${JSON.stringify(counts)}.`);
    }

    const callbackCount = await page.evaluate(() =>
      window.__minuteRefreshCallbacks.filter(entry => entry.active).length
    );
    if (callbackCount !== 2) {
      throw new Error(`Expected two one-minute polling callbacks on Overview; observed ${callbackCount}.`);
    }

    await page.evaluate(() => window.__minuteRefreshCallbacks
      .filter(entry => entry.active)
      .forEach(entry => entry.callback()));
    for (let attempt = 0; attempt < 30 && (counts.pricing < 2 || counts.properties < 2); attempt += 1) {
      await page.waitForTimeout(100);
    }
    if (counts.pricing !== 2 || counts.properties !== 2) {
      throw new Error(`Minute refresh did not issue one new GET per endpoint: ${JSON.stringify(counts)}.`);
    }
    if (report.nonGetRequests.length > 0) {
      throw new Error(`Unexpected non-GET requests: ${report.nonGetRequests.join(', ')}`);
    }

    report.requests = counts;
    report.status = 'passed';
    await context.close();
  } catch (error) {
    report.failure = error instanceof Error ? error.message : String(error);
  } finally {
    if (browser) await browser.close();
    await writeFile(join(outputDirectory, 'auto-refresh-report.json'), JSON.stringify(report, null, 2));
  }

  console.log(`Auto-refresh ${report.status}: ${JSON.stringify(report.requests)}`);
  console.log('Report: tools/ui-audit/out/auto-refresh-report.json');
  if (report.status !== 'passed') process.exitCode = 1;
}

await main();
