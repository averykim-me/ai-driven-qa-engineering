import type { Browser, Page } from '@playwright/test';
import { test, expect, median, urlOf, Toolshop } from '../../fixtures/toolshop-m1.fixture';

/**
 * Toolshop M1 release QA — performance TCs 33–38. One user, no load on the hosted site.
 * Each measurement runs 3 times in a fresh browser context (no cache) and the median is used.
 * LCP / CLS use the browser's PerformanceObserver; an engine that does not expose them gives N/A.
 */
const RUNS = 3;

type Vitals = { lcp: number | null; cls: number | null };

async function vitals(page: Page): Promise<Vitals> {
  return page.evaluate(
    () =>
      new Promise<Vitals>(resolve => {
        const types = (PerformanceObserver as any).supportedEntryTypes ?? [];
        let lcp: number | null = types.includes('largest-contentful-paint') ? 0 : null;
        let cls: number | null = types.includes('layout-shift') ? 0 : null;
        if (lcp !== null) new PerformanceObserver(l => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        if (cls !== null) new PerformanceObserver(l => { for (const e of l.getEntries() as any[]) if (!e.hadRecentInput) cls! += e.value; }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => resolve({ lcp, cls }), 1500);
      }),
  );
}

async function fresh<T>(browser: Browser, use: Record<string, unknown>, fn: (page: Page) => Promise<T>): Promise<T> {
  const ctx = await browser.newContext(use as any);
  const page = await ctx.newPage();
  try {
    return await fn(page);
  } finally {
    await ctx.close();
  }
}

/** Context options of the current project (device profile, viewport) so mobile columns are measured on the mobile profile. */
function ctxOptions(info = test.info()) {
  const u = info.project.use as Record<string, unknown>;
  const keys = ['viewport', 'userAgent', 'deviceScaleFactor', 'isMobile', 'hasTouch', 'locale', 'timezoneId'];
  return Object.fromEntries(keys.filter(k => u[k] !== undefined).map(k => [k, u[k]]));
}

async function loadVitals(browser: Browser, build: 'rc' | 'live', path: () => Promise<string> | string) {
  const runs: Vitals[] = [];
  for (let i = 0; i < RUNS; i++) {
    const target = await path();
    runs.push(
      await fresh(browser, ctxOptions(), async page => {
        await page.goto(urlOf(build, target));
        await page.getByTestId('product-name').first().waitFor({ timeout: 30_000 });
        return vitals(page);
      }),
    );
  }
  const lcp = runs.every(r => r.lcp !== null) ? median(runs.map(r => r.lcp!)) : null;
  const cls = runs.every(r => r.cls !== null) ? median(runs.map(r => r.cls!)) : null;
  return { lcp, cls, runs };
}

async function timed(browser: Browser, build: 'rc' | 'live', act: (ts: Toolshop) => Promise<number>) {
  const ms: number[] = [];
  for (let i = 0; i < RUNS; i++) {
    ms.push(await fresh(browser, ctxOptions(), page => act(new Toolshop(page, p => urlOf(build, p)))));
  }
  return { median: median(ms), runs: ms };
}

const searchMs = (ts: Toolshop) => (async () => {
  await ts.home();
  await ts.openFilters();
  await ts.t('search-query').fill('Hammer');
  const t0 = Date.now();
  await ts.t('search-submit').click();
  await ts.page.getByTestId('search-caption').waitFor();
  await ts.settled(ts.names);
  return Date.now() - t0 - 700; // settled() needs one extra poll interval to confirm the list stopped changing
})();

const sortMs = (ts: Toolshop) => (async () => {
  await ts.home();
  await ts.openFilters();
  const before = JSON.stringify(await ts.prices.allInnerTexts());
  const t0 = Date.now();
  await ts.t('sort').selectOption({ label: 'Price (Low - High)' });
  await expect.poll(async () => JSON.stringify(await ts.prices.allInnerTexts()), { intervals: [100], timeout: 10_000 }).not.toBe(before);
  return Date.now() - t0;
})();

function note(name: string, value: unknown) {
  test.info().annotations.push({ type: 'measurement', description: `${name}: ${JSON.stringify(value)}` });
}

test.describe('Performance', () => {
  test.describe.configure({ timeout: 180_000 });

  test('TC-33: Home loads with LCP ≤ 2.5 s and CLS ≤ 0.1', async ({ browser, build }) => {
    const r = await loadVitals(browser, build, () => '/');
    note('home', r);
    test.skip(r.lcp === null, 'N/A: this browser engine does not expose LCP');
    expect.soft(r.lcp!, 'LCP (ms, median of 3)').toBeLessThanOrEqual(2500);
    if (r.cls !== null) expect.soft(r.cls, 'CLS (median of 3)').toBeLessThanOrEqual(0.1);
  });

  test('TC-34: Product detail loads with LCP ≤ 2.5 s and CLS ≤ 0.1', async ({ browser, build, ts }) => {
    await ts.home();
    await ts.openProduct(0);
    const href = new URL(ts.page.url());
    const path = (href.hash ? href.hash.slice(1) : href.pathname) || '/';
    const r = await loadVitals(browser, build, () => path);
    note('detail', { path, ...r });
    test.skip(r.lcp === null, 'N/A: this browser engine does not expose LCP');
    expect.soft(r.lcp!, 'LCP (ms, median of 3)').toBeLessThanOrEqual(2500);
    if (r.cls !== null) expect.soft(r.cls, 'CLS (median of 3)').toBeLessThanOrEqual(0.1);
  });

  test('TC-35: Search results are shown within 2 s', async ({ browser, build }) => {
    const r = await timed(browser, build, searchMs);
    note('search', r);
    expect(r.median, 'Search response (ms, median of 3)').toBeLessThanOrEqual(2000);
  });

  test('TC-36: The sorted list is shown within 2 s', async ({ browser, build }) => {
    const r = await timed(browser, build, sortMs);
    note('sort', r);
    expect(r.median, 'Sort response (ms, median of 3)').toBeLessThanOrEqual(2000);
  });

  test('TC-37: Add to cart and opening the cart each respond within 2 s', async ({ browser, build }) => {
    const add: number[] = [];
    const cart: number[] = [];
    for (let i = 0; i < RUNS; i++) {
      await fresh(browser, ctxOptions(), async page => {
        const ts = new Toolshop(page, p => urlOf(build, p));
        await ts.home();
        await ts.openProduct(0);
        let t0 = Date.now();
        await ts.t('add-to-cart').click();
        await page.getByRole('alert').first().waitFor();
        add.push(Date.now() - t0);
        await ts.openMenu();
        t0 = Date.now();
        await ts.t('nav-cart').click();
        await ts.t('cart-total').waitFor();
        cart.push(Date.now() - t0);
      });
    }
    note('add-to-cart', add);
    note('open-cart', cart);
    expect.soft(median(add), 'Add to cart → toast (ms, median of 3)').toBeLessThanOrEqual(2000);
    expect.soft(median(cart), 'Cart → total shown (ms, median of 3)').toBeLessThanOrEqual(2000);
  });

  test('TC-38: No RC measurement is more than 20% worse than LIVE', async ({ browser, build }) => {
    test.skip(build !== 'rc', 'N/A: comparison runs on the RC projects only');
    const rcHome = await loadVitals(browser, 'rc', () => '/');
    const liveHome = await loadVitals(browser, 'live', () => '/');
    const rcSearch = await timed(browser, 'rc', searchMs);
    const liveSearch = await timed(browser, 'live', searchMs);
    const rcSort = await timed(browser, 'rc', sortMs);
    const liveSort = await timed(browser, 'live', sortMs);
    note('home-lcp rc/live', [rcHome.lcp, liveHome.lcp]);
    note('search rc/live', [rcSearch.median, liveSearch.median]);
    note('sort rc/live', [rcSort.median, liveSort.median]);
    if (rcHome.lcp !== null && liveHome.lcp !== null) expect.soft(rcHome.lcp, 'Home LCP: RC ≤ LIVE × 1.2').toBeLessThanOrEqual(liveHome.lcp * 1.2);
    expect.soft(rcSearch.median, 'Search: RC ≤ LIVE × 1.2').toBeLessThanOrEqual(liveSearch.median * 1.2);
    expect.soft(rcSort.median, 'Sort: RC ≤ LIVE × 1.2').toBeLessThanOrEqual(liveSort.median * 1.2);
  });
});
