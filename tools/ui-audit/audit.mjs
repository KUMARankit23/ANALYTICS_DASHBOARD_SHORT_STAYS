import { createRequire } from 'node:module';
import { delimiter, dirname, join, resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outputDirectory = join(root, 'tools', 'ui-audit', 'out');
const baseURL = process.env.UI_AUDIT_BASE_URL || 'http://localhost:5177';
const apiURL = process.env.UI_AUDIT_API_URL || 'http://localhost:3001';
const pages = [
  { id: 'overview', label: 'Overview' },
  { id: 'pricing', label: 'Property Pricing' },
  { id: 'management', label: 'Property Management' },
  { id: 'analytics', label: 'Historical Analytics' },
  { id: 'intelligence', label: 'Pricing Intelligence' },
  { id: 'logs', label: 'Collection Logs' },
  { id: 'settings', label: 'Settings' }
];
const widths = [390, 1440];
const themes = ['light', 'dark'];
const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

function loadNpxPackage(name) {
  const searchRoots = process.env.PATH.split(delimiter)
    .map(entry => resolve(entry, '..'))
    .filter((entry, index, entries) => entries.indexOf(entry) === index);

  for (const searchRoot of searchRoots) {
    const packagePath = join(searchRoot, ...name.split('/'));
    if (!existsSync(join(packagePath, 'package.json'))) continue;
    const requireFromNpx = createRequire(join(searchRoot, 'package.json'));
    return requireFromNpx(name);
  }

  throw new Error(`Could not resolve ${name} from the npx package path`);
}

function endpointPath(requestURL) {
  try {
    const url = new URL(requestURL);
    return `${url.origin}${url.pathname}`;
  } catch {
    return requestURL;
  }
}

async function inspectLayout(page) {
  return page.evaluate(() => {
    const documentWidth = document.documentElement.scrollWidth;
    const viewportWidth = window.innerWidth;
    const wideElements = Array.from(document.body.querySelectorAll('*'))
      .map(element => {
        const parent = element.parentElement;
        if (!parent || element.closest('svg')) return null;
        const bounds = element.getBoundingClientRect();
        const parentWidth = parent.clientWidth;
        if (parentWidth === 0 || bounds.width <= parentWidth + 1) return null;
        return {
          tag: element.tagName.toLowerCase(),
          id: element.id || null,
          className: typeof element.className === 'string'
            ? element.className.slice(0, 100)
            : null,
          elementWidth: Math.round(bounds.width),
          parentWidth: Math.round(parentWidth)
        };
      })
      .filter(Boolean)
      .slice(0, 100);

    const background = getComputedStyle(document.body).backgroundColor;
    const rgb = background.match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number) || [];
    const luminance = rgb.length === 3
      ? (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255
      : null;
    const rootTheme = document.documentElement.dataset.theme
      || (document.documentElement.classList.contains('dark') ? 'dark' : null);

    return {
      viewportWidth,
      documentWidth,
      horizontalOverflow: documentWidth > viewportWidth,
      wideElements,
      bodyBackground: background,
      rootTheme,
      themeDetected: rootTheme || (luminance === null
        ? null
        : luminance < 0.25 ? 'dark' : luminance > 0.65 ? 'light' : 'ambiguous')
    };
  });
}

async function inspectKeyboard(page) {
  const expected = await page.locator(focusableSelector).evaluateAll(elements => {
    const focusable = elements.filter(element => {
      const bounds = element.getBoundingClientRect();
      return bounds.width > 0 && bounds.height > 0
        && getComputedStyle(element).visibility !== 'hidden';
    });
    focusable.forEach((element, index) => {
      element.setAttribute('data-ui-audit-focus-index', String(index));
    });
    return focusable.length;
  });
  const limit = Math.min(expected * 2 + 5, 120);
  const seen = new Set();
  const seenIndexes = new Set();
  const noVisibleFocus = [];

  await page.locator('body').click({ position: { x: 1, y: 1 }, force: true });

  for (let index = 0; index < limit; index += 1) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;
      const style = getComputedStyle(element);
      const visibleRing = style.outlineStyle !== 'none'
        && parseFloat(style.outlineWidth) > 0;
      const hasShadow = style.boxShadow !== 'none';
      return {
        signature: element.getAttribute('data-ui-audit-focus-index') || '',
        tag: element.tagName.toLowerCase(),
        label: element.getAttribute('aria-label')
          || (element.textContent || '').trim().slice(0, 48)
          || element.getAttribute('name')
          || null,
        visibleFocus: visibleRing || hasShadow
      };
    });

    if (!focused) continue;
    seen.add(focused.signature);
    seenIndexes.add(focused.signature);
    if (!focused.visibleFocus) {
      noVisibleFocus.push({ tag: focused.tag, label: focused.label });
    }
  }

  const unfocusedElements = await page.locator(focusableSelector).evaluateAll(
    (elements, visitedIndexes) => elements.filter(element => {
      const bounds = element.getBoundingClientRect();
      return bounds.width > 0 && bounds.height > 0
        && getComputedStyle(element).visibility !== 'hidden'
        && !visitedIndexes.includes(element.getAttribute('data-ui-audit-focus-index') || '');
    }).map(element => ({
      tag: element.tagName.toLowerCase(),
      label: element.getAttribute('aria-label') || (element.textContent || '').trim().slice(0, 48)
    })).slice(0, 100),
    [...seenIndexes]
  );
  await page.locator(focusableSelector).evaluateAll(elements => {
    elements.forEach(element => element.removeAttribute('data-ui-audit-focus-index'));
  });

  let escapeCheck = 'not-applicable';
  const mobileMenuButton = page.getByRole('button', { name: 'Open navigation', exact: true }).first();
  if (await mobileMenuButton.count() && await mobileMenuButton.isVisible()) {
    await mobileMenuButton.click();
    const drawer = page.getByRole('dialog', { name: 'Primary navigation' });
    const opened = await drawer.count() > 0;
    if (opened) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(50);
      escapeCheck = await drawer.count() === 0 ? 'passed' : 'failed';
    } else {
      escapeCheck = 'failed';
    }
  } else {
    const menuButton = page.locator('[aria-haspopup="menu"]').first();
    if (await menuButton.count()) {
      await menuButton.click();
      const menu = page.getByRole('menu');
      if (await menu.count()) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(50);
        escapeCheck = await menu.count() === 0 ? 'passed' : 'failed';
      } else {
        escapeCheck = 'failed';
      }
    }
  }

  return {
    focusableCount: expected,
    distinctFocusedCount: seen.size,
    unfocusedElements,
    tabLimit: limit,
    noVisibleFocus: noVisibleFocus.slice(0, 100),
    focusTrapDetected: expected > 2 && seen.size < expected - 1,
    escapeCheck
  };
}

async function inspectAssertions(page) {
  return page.evaluate(() => {
    const bodyText = document.body.innerText;
    const expectedPage = window.location.hash.slice(1).split('?')[0];
    const nav = document.querySelector('nav[aria-label="Primary navigation"]');
    const active = nav?.querySelector('[data-page-link][data-active="true"]');
    const inactive = nav?.querySelector('[data-page-link][data-active="false"]');
    const activeBackground = active ? getComputedStyle(active).backgroundColor : null;
    const inactiveBackground = inactive ? getComputedStyle(inactive).backgroundColor : null;
    const breadcrumb = document.querySelector('[aria-label="Breadcrumb"] li[aria-current="page"]');

    return {
      zeroOrNaNVisible: /₹\s*0(?:\.0+)?\b|\bNaN\b/.test(bodyText),
      activeItemFound: Boolean(active),
      activeItemMatchesHash: active?.getAttribute('data-page') === expectedPage,
      activeItemHasCurrent: active?.getAttribute('aria-current') === 'page',
      activeStyleDiffers: Boolean(active && inactive && activeBackground !== inactiveBackground),
      breadcrumbClipped: Boolean(breadcrumb && breadcrumb.scrollWidth > breadcrumb.clientWidth + 1)
    };
  });
}

function makeBlockedCases(reason) {
  return pages.flatMap(page => widths.flatMap(width => themes.map(theme => ({
    page: page.id,
    width,
    theme,
    status: 'blocked',
    reason
  }))));
}

async function inspectLighthouse(chromePath) {
  let lighthouse;
  let chromeLauncher;
  try {
    const lighthousePackage = loadNpxPackage('lighthouse');
    lighthouse = lighthousePackage.default || lighthousePackage;
    chromeLauncher = loadNpxPackage('chrome-launcher');
  } catch (error) {
    return { status: 'blocked', reason: error.message, cases: [] };
  }

  const results = [];
  const width = 1440;
  const theme = 'light';
  let chrome;
  try {
    chrome = await chromeLauncher.launch({
      chromePath,
      chromeFlags: ['--headless=new', '--no-sandbox'],
      logLevel: 'error'
    });
    for (const pageSpec of pages) {
      try {
        const result = await lighthouse(
          `${baseURL.replace(/\/$/, '')}/#${pageSpec.id}`,
          {
            port: chrome.port,
            output: 'json',
            onlyCategories: ['performance', 'accessibility'],
            formFactor: 'desktop',
            screenEmulation: {
              mobile: false,
              width,
              height: 900,
              deviceScaleFactor: 1,
              disabled: false
            }
          }
        );
        results.push({
          page: pageSpec.id,
          width,
          theme,
          performance: Math.round(result.lhr.categories.performance.score * 100),
          accessibility: Math.round(result.lhr.categories.accessibility.score * 100)
        });
      } catch (error) {
        results.push({
          page: pageSpec.id,
          width,
          theme,
          error: error.message
        });
      }
    }
  } catch (error) {
    return { status: 'blocked', reason: error.message, cases: [] };
  } finally {
    if (chrome) chrome.kill();
  }

  return {
    status: results.length === pages.length && results.every(result => !result.error)
      ? 'complete'
      : 'incomplete',
    coverage: 'One 1440px light-mode Lighthouse run per page; other viewport/theme combinations are covered by Playwright and axe.',
    cases: results
  };
}

async function main() {
  await mkdir(outputDirectory, { recursive: true });
  let chromium;
  let axe;

  try {
    ({ chromium } = loadNpxPackage('playwright'));
    axe = loadNpxPackage('axe-core');
  } catch (error) {
    const report = {
      baseURL,
      status: 'blocked',
      reason: error.message,
      cases: makeBlockedCases(error.message)
    };
    await writeFile(join(outputDirectory, 'audit-report.json'), JSON.stringify(report, null, 2));
    console.error(`UI audit blocked: ${error.message}`);
    process.exitCode = 2;
    return;
  }

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (error) {
    const reason = `Browser launch unavailable: ${error.message}`;
    const report = {
      baseURL,
      status: 'blocked',
      reason,
      lighthouse: 'Not run: no browser runtime',
      cases: makeBlockedCases(reason)
    };
    await writeFile(join(outputDirectory, 'audit-report.json'), JSON.stringify(report, null, 2));
    console.error(`UI audit blocked: ${reason}`);
    process.exitCode = 2;
    return;
  }

  const cases = [];
  const apiResponseCache = new Map();

  try {
    for (const width of widths) {
      for (const theme of themes) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          colorScheme: theme,
          reducedMotion: 'reduce'
        });
        await context.addInitScript(selectedTheme => {
          localStorage.setItem('housr-theme', selectedTheme);
        }, theme);
        let currentResult = null;
        await context.route(`${apiURL}/api/**`, async route => {
          const request = route.request();
          if (request.method().toUpperCase() !== 'GET') {
            await route.continue();
            return;
          }

          const cacheKey = request.url();
          const cached = apiResponseCache.get(cacheKey);
          if (cached) {
            if (currentResult) currentResult.apiCacheHits += 1;
            await route.fulfill(cached);
            return;
          }

          try {
            const response = await route.fetch({ timeout: 15000 });
            const body = await response.body();
            const entry = {
              status: response.status(),
              headers: response.headers(),
              body
            };
            if (response.status() >= 200 && response.status() < 300) {
              apiResponseCache.set(cacheKey, entry);
            }
            await route.fulfill(entry);
          } catch (error) {
            if (currentResult) {
              currentResult.requestFailures.push(
                `GET ${endpointPath(cacheKey)}: ${error.message}`
              );
            }
            await route.abort().catch(() => {});
          }
        });
        const page = await context.newPage();

        page.on('console', message => {
          if (!currentResult) return;
          if (message.type() === 'error') currentResult.consoleErrors.push(message.text());
          if (message.type() === 'warning') currentResult.consoleWarnings.push(message.text());
        });
        page.on('pageerror', error => {
          if (currentResult) currentResult.pageErrors.push(error.message);
        });
        page.on('request', request => {
          if (!currentResult) return;
          const method = request.method().toUpperCase();
          const endpoint = endpointPath(request.url());
          currentResult.requests.push(`${method} ${endpoint}`);
          if (method !== 'GET') currentResult.nonGetRequests.push(`${method} ${endpoint}`);
        });
        page.on('requestfailed', request => {
          if (!currentResult) return;
          currentResult.requestFailures.push(
            `${request.method().toUpperCase()} ${endpointPath(request.url())}`
          );
        });

        try {
          for (const pageSpec of pages) {
          const result = {
            page: pageSpec.id,
            width,
            theme,
            status: 'started',
            consoleErrors: [],
            consoleWarnings: [],
            pageErrors: [],
            requestFailures: [],
            requests: [],
            nonGetRequests: [],
            axeViolations: [],
            screenshot: null
          };
          currentResult = result;
          result.apiCacheHits = 0;

          try {
            await page.goto(`${baseURL.replace(/\/$/, '')}/#${pageSpec.id}`, {
              waitUntil: 'networkidle',
              timeout: 45000
            });
            await page.locator('main').waitFor({ state: 'visible', timeout: 10000 });
            await page.waitForTimeout(300);

            result.layout = await inspectLayout(page);
            result.assertions = await inspectAssertions(page);
            result.keyboard = await inspectKeyboard(page);
            await page.addScriptTag({ content: axe.source });
            const axeResult = await page.evaluate(async () => window.axe.run(document, {
              runOnly: {
                type: 'tag',
                values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
              }
            }));
            result.axeViolations = axeResult.violations.map(violation => ({
              id: violation.id,
              impact: violation.impact,
              description: violation.description,
              help: violation.help,
              nodes: violation.nodes.map(node => ({
                target: node.target,
                summary: node.failureSummary
              }))
            }));

            await page.evaluate(() => {
              window.scrollTo(0, 0);
              document.querySelectorAll('main, [role="main"]').forEach(element => {
                element.scrollTop = 0;
              });
              document.querySelectorAll('*').forEach(element => {
                if (element.scrollLeft !== 0) element.scrollLeft = 0;
              });
              const root = document.querySelector('#root > div');
              const appColumn = root?.children[1];
              const main = document.querySelector('main');
              if (root instanceof HTMLElement) {
                root.style.height = 'auto';
                root.style.minHeight = '100vh';
              }
              if (appColumn instanceof HTMLElement) {
                appColumn.style.height = 'auto';
                appColumn.style.overflow = 'visible';
              }
              if (main instanceof HTMLElement) {
                main.style.height = 'auto';
                main.style.overflow = 'visible';
                main.style.flex = '1 0 auto';
              }
            });
            const screenshotName = `${pageSpec.id}-${width}-${theme}.png`;
            result.screenshot = `tools/ui-audit/out/${screenshotName}`;
            await page.screenshot({
              path: join(outputDirectory, screenshotName),
              fullPage: true
            });
            result.status = 'complete';
          } catch (error) {
            result.status = 'failed';
            result.failure = error.message;
          } finally {
            result.requests = [...new Set(result.requests)];
            cases.push(result);
            currentResult = null;
          }
          await page.waitForTimeout(200);
          }
        } finally {
          await context.unrouteAll({ behavior: 'wait' });
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  const lighthouse = await inspectLighthouse(chromium.executablePath());
  const failures = cases.filter(item =>
    item.status !== 'complete'
    || item.consoleErrors?.length
    || item.pageErrors?.length
    || item.requestFailures?.length
    || item.nonGetRequests?.length
    || item.layout?.horizontalOverflow
    || item.assertions?.zeroOrNaNVisible
    || !item.assertions?.activeItemFound
    || !item.assertions?.activeItemMatchesHash
    || !item.assertions?.activeItemHasCurrent
    || !item.assertions?.activeStyleDiffers
    || item.assertions?.breadcrumbClipped
    || item.axeViolations?.length
    || item.keyboard?.focusTrapDetected
    || item.keyboard?.noVisibleFocus?.length
    || item.keyboard?.unfocusedElements?.length
    || item.keyboard?.escapeCheck === 'failed'
    || item.keyboard?.noVisibleFocus?.length
    || item.keyboard?.unfocusedElements?.length
    || item.axeViolations?.length
  );
  const report = {
    baseURL,
    status: cases.every(item => item.status === 'complete') ? 'executed' : 'incomplete',
    result: failures.length === 0 && lighthouse.status === 'complete' ? 'pass' : 'fail',
    lighthouse,
    cachedApiResponses: [...apiResponseCache.keys()].map(endpointPath),
    failures: failures.map(item => ({
      page: item.page,
      width: item.width,
      theme: item.theme
    })),
    cases
  };
  await writeFile(join(outputDirectory, 'audit-report.json'), JSON.stringify(report, null, 2));

  console.log(`UI audit ${report.status}/${report.result}: ${cases.length} page/viewport/theme cases`);
  console.log(`Report: tools/ui-audit/out/audit-report.json`);
  if (report.result !== 'pass') process.exitCode = 1;
}

await main();
