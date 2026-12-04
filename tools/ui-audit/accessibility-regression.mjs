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
    fixtureNote: 'API responses are stubbed as empty arrays; this checks UI accessibility only, not live data.',
    checks: [],
    nonGetRequests: []
  };
  let browser;

  try {
    const { chromium } = loadNpxPackage('playwright');
    const axe = loadNpxPackage('axe-core');
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('request', request => {
      if (request.method().toUpperCase() !== 'GET') {
        report.nonGetRequests.push(`${request.method().toUpperCase()} ${new URL(request.url()).pathname}`);
      }
    });
    await page.route('http://localhost:3001/api/**', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    );

    await page.goto(`${baseURL.replace(/\/$/, '')}/#management`, { waitUntil: 'networkidle' });
    const activeNav = page.locator('nav[aria-label="Primary navigation"] [data-page-link][data-active="true"]').first();
    const activePage = await activeNav.getAttribute('data-page');
    const activeCurrent = await activeNav.getAttribute('aria-current');
    const activeStyle = await activeNav.evaluate(element => getComputedStyle(element).backgroundColor);
    const inactiveStyle = await page.locator('nav[aria-label="Primary navigation"] [data-page-link][data-active="false"]').first()
      .evaluate(element => getComputedStyle(element).backgroundColor);
    if (activePage !== 'management' || activeCurrent !== 'page' || activeStyle === inactiveStyle) {
      throw new Error(`Active navigation state incorrect: page=${activePage}, aria-current=${activeCurrent}, style=${activeStyle}/${inactiveStyle}`);
    }

    await page.addScriptTag({ content: axe.source });
    const axeViolations = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
      });
      return result.violations.map(violation => ({
        id: violation.id,
        impact: violation.impact,
        targets: violation.nodes.map(node => node.target)
      }));
    });
    if (axeViolations.length > 0) throw new Error(`Management axe violations: ${JSON.stringify(axeViolations)}`);
    await page.screenshot({ path: join(outputDirectory, 'accessibility-management.png'), fullPage: true });
    report.checks.push({ name: 'management-contrast-and-active-nav', status: 'passed', activePage, activeStyle, axeViolations });

    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(`${baseURL.replace(/\/$/, '')}/#pricing`, { waitUntil: 'networkidle' });
    const dateInput = page.locator('input[type="date"][aria-label="Filter by check-in date"]');
    await dateInput.waitFor({ state: 'visible' });
    await page.locator('body').click({ position: { x: 1, y: 1 }, force: true });
    let visibleFocus = false;
    for (let index = 0; index < 40; index += 1) {
      await page.keyboard.press('Tab');
      const result = await dateInput.evaluate(element => ({
        focused: document.activeElement === element,
        outlineStyle: getComputedStyle(element).outlineStyle,
        outlineWidth: getComputedStyle(element).outlineWidth,
        boxShadow: getComputedStyle(element).boxShadow
      }));
      if (result.focused) {
        visibleFocus = result.outlineStyle !== 'none'
          && parseFloat(result.outlineWidth) > 0
          || result.boxShadow !== 'none';
        break;
      }
    }
    if (!visibleFocus) throw new Error('Check-in date filter did not show a visible keyboard focus indicator.');
    await page.screenshot({ path: join(outputDirectory, 'accessibility-pricing-focus.png'), fullPage: true });
    report.checks.push({ name: 'pricing-date-keyboard-focus', status: 'passed', visibleFocus });

    if (report.nonGetRequests.length > 0) {
      throw new Error(`Unexpected non-GET requests: ${report.nonGetRequests.join(', ')}`);
    }
    report.status = 'passed';
    await browser.close();
  } catch (error) {
    report.failure = error instanceof Error ? error.message : String(error);
    if (browser) await browser.close();
  } finally {
    report.nonGetRequests = [...new Set(report.nonGetRequests)];
    await writeFile(join(outputDirectory, 'accessibility-regression-report.json'), JSON.stringify(report, null, 2));
  }

  console.log(`Accessibility regression ${report.status}: ${report.checks.length}/2 checks passed`);
  console.log('Report: tools/ui-audit/out/accessibility-regression-report.json');
  if (report.status !== 'passed') process.exitCode = 1;
}

await main();
