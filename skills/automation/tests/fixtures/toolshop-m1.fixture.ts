import fs from 'fs';
import path from 'path';
import { test as base, expect, type Page, type Locator } from '@playwright/test';
import { test as pwTest } from '@playwright/test';
import { TOOLSHOP, TOOLSHOP_CUSTOMER } from '../utils/env';

/**
 * Toolshop M1 release QA (campaign: skills/results/toolshop-m1-release).
 * Test titles are `TC-<n>: …` = TC-No of TC_Web_Toolshop_M1.xlsx.
 * Projects: rc-* = with-bugs build (the release candidate), live-chrome = normal build (baseline).
 */
export type M1Options = { build: 'rc' | 'live' };

export const BUILDS = {
  rc: { baseURL: TOOLSHOP.withBugs.baseURL, hash: TOOLSHOP.withBugs.hashRouting },
  live: { baseURL: TOOLSHOP.normal.baseURL, hash: TOOLSHOP.normal.hashRouting },
} as const;

export const urlOf = (build: 'rc' | 'live', p: string) =>
  BUILDS[build].baseURL + (BUILDS[build].hash ? `/#${p}` : p);

type Fixtures = {
  url: (p: string) => string;
  ts: Toolshop;
  /** POST/PUT/PATCH/DELETE requests to the Toolshop API that the send guard stopped (contact TCs). */
  blockedWrites: string[];
};

export const test = base.extend<M1Options & Fixtures>({
  build: ['rc', { option: true }],
  url: async ({ build }, use) => use((p: string) => urlOf(build, p)),
  ts: async ({ page, url }, use) => use(new Toolshop(page, url)),
  blockedWrites: async ({ page }, use) => {
    const blocked: string[] = [];
    // Send guard: no write request leaves the browser for the hosted API. A blocked write means the
    // client-side validation let the form through, so the TC fails without leaving data on the server.
    await page.route(/practicesoftwaretesting\.com\//, async route => {
      const req = route.request();
      if (req.method() !== 'GET' && req.method() !== 'OPTIONS' && /\/messages/.test(req.url())) {
        blocked.push(`${req.method()} ${req.url()}`);
        return route.abort();
      }
      return route.fallback();
    });
    await use(blocked);
  },
});
export { expect };

export function money(text: string): number {
  const m = text.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  if (!m) throw new Error(`Cannot read amount: "${text}"`);
  return Number(m[0]);
}

export const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

/** Page helpers. Locators use data-test (testIdAttribute in the config). */
export class Toolshop {
  constructor(public page: Page, public url: (p: string) => string) {}

  t(id: string): Locator {
    return this.page.getByTestId(id);
  }
  get names() { return this.t('product-name'); }
  get prices() { return this.t('product-price'); }

  async home() {
    await this.page.goto(this.url('/'));
    await expect(this.names.first()).toBeVisible({ timeout: 20_000 });
  }
  /** On narrow (mobile) layouts search and sort sit behind the "Filters" button. */
  async openFilters() {
    if (await this.t('search-query').isVisible()) return;
    const btn = this.page.getByRole('button', { name: /filters/i });
    if (await btn.count()) {
      await btn.first().click();
      await expect(this.t('search-query')).toBeVisible();
    }
  }
  /** On narrow (mobile) layouts the menu is collapsed behind the toggle button. */
  async openMenu() {
    const toggler = this.page.locator('.navbar-toggler');
    if ((await toggler.count()) && (await toggler.first().isVisible())) {
      if (!(await this.t('nav-home').isVisible())) {
        await toggler.first().click();
        await expect(this.t('nav-home')).toBeVisible();
      }
    }
  }
  /** Reads a list after it stops changing (search, sort and paging refresh after the server answers). */
  async settled(loc: Locator): Promise<string[]> {
    let prev = '';
    let cur: string[] = [];
    await expect
      .poll(async () => {
        cur = (await loc.allInnerTexts()).map(s => s.trim());
        const same = cur.length > 0 && JSON.stringify(cur) === prev;
        prev = JSON.stringify(cur);
        return same;
      }, { intervals: [700], timeout: 10_000 })
      .toBe(true);
    return cur;
  }
  async search(keyword: string) {
    await this.openFilters();
    await this.t('search-query').fill(keyword);
    await this.t('search-submit').click();
    await expect(this.t('search-caption')).toBeVisible();
  }
  async sortBy(label: string) {
    await this.openFilters();
    const resp = this.page.waitForResponse(r => /\/products\?/.test(r.url()), { timeout: 10_000 }).catch(() => null);
    await this.t('sort').selectOption({ label });
    await resp;
  }
  async goPage(n: number) {
    // LIVE: <button aria-label="Page-2">; RC: <a><span>page </span><span>2</span></a> (different pagination markup).
    // RC on small screens hides the page numbers and shows only Previous / Next: then Next is used (n - 1 times).
    const byLabel = this.page.getByRole('button', { name: `Page-${n}` });
    if ((await byLabel.count()) && (await byLabel.first().isVisible())) return byLabel.first().click();
    const links = this.page.locator('[class*="pagination"] a, [class*="pagination"] button');
    const num = links.filter({ hasText: new RegExp(`^\\s*(page\\s*)?${n}\\s*$`) }).first();
    if ((await num.count()) && (await num.isVisible())) return num.click();
    pwTest.info().annotations.push({ type: 'observation', description: `Page number ${n} not visible; used Next` });
    for (let i = 1; i < n; i++) await links.filter({ hasText: /next|»/i }).first().click();
  }
  /**
   * Opens the n-th product on Home that is in stock (0 = "the first product" / product A, 1 = product B).
   * The hosted stock changes during the day as other visitors buy, so out-of-stock cards are skipped.
   */
  async openProduct(n = 0): Promise<{ name: string; price: number }> {
    const cards = this.page.locator('a.card');
    await expect(cards.first()).toBeVisible();
    const texts = await cards.allInnerTexts();
    const inStock = texts.map((t, i) => (/out of stock/i.test(t) ? -1 : i)).filter(i => i >= 0);
    if (inStock.length <= n) throw new Error(`Only ${inStock.length} in-stock products on page 1; needed ${n + 1}`);
    const card = cards.nth(inStock[n]);
    const name = (await card.getByTestId('product-name').innerText()).trim();
    const price = money(await card.getByTestId('product-price').innerText());
    await card.getByTestId('product-name').click();
    await expect(this.t('add-to-cart')).toBeVisible();
    // The quantity controls stay disabled until the product data has loaded.
    await expect(this.t('increase-quantity')).toBeEnabled();
    return { name, price };
  }
  async addToCart() {
    await this.t('add-to-cart').click();
    await expect(this.page.getByRole('alert').first()).toBeVisible();
  }
  async badge(): Promise<string> {
    await this.openMenu();
    return (await this.t('cart-quantity').innerText()).trim();
  }
  async openCart() {
    await this.openMenu();
    await this.t('nav-cart').click();
    await expect(this.t('cart-total')).toBeVisible();
  }
  async cartLines(): Promise<{ title: string; qty: number; unit: number; line: number }[]> {
    const titles = await this.t('product-title').allInnerTexts();
    const out = [];
    for (let i = 0; i < titles.length; i++) {
      out.push({
        title: titles[i].trim(),
        qty: Number(await this.t('product-quantity').nth(i).inputValue()),
        unit: money(await this.t('product-price').nth(i).innerText()),
        line: money(await this.t('line-price').nth(i).innerText()),
      });
    }
    return out;
  }
  errors(): Locator {
    return this.page.locator('[data-test$="-error"]');
  }
}

/** One attempt per environment with the published password. After the first failure the other environments are N/T. */
const LOGIN_FLAG = path.resolve(__dirname, '../../test-results/.toolshop-m1-login-failed');
export const sharedLogin = {
  email: TOOLSHOP_CUSTOMER.email,
  password: TOOLSHOP_CUSTOMER.password,
  failedBefore: () => fs.existsSync(LOGIN_FLAG),
  markFailed: (why: string) => {
    fs.mkdirSync(path.dirname(LOGIN_FLAG), { recursive: true });
    fs.writeFileSync(LOGIN_FLAG, why);
  },
};
