// Evidence screenshots for the TSBUG tickets: the RC state and the LIVE state of the same step.
// Run from skills/automation:  NODE_PATH=./node_modules node ../results/toolshop-m1-release/_build/capture_evidence.cjs
// Read-only on the hosted sites except a guest cart; contact POSTs are aborted (send guard); no login.
const path = require('path');
const fs = require('fs');
const { chromium, devices } = require('playwright');

const OUT = path.resolve(__dirname, '../defects/evidence');
const BASE = { rc: 'https://with-bugs.practicesoftwaretesting.com/#', live: 'https://practicesoftwaretesting.com' };
const T = id => `[data-test="${id}"]`;
const MOBILE = devices['Pixel 7'];
const DESKTOP = { viewport: { width: 1280, height: 720 } };
const LONG_MSG = 'Test message for the contact form validation check, over 50 characters.';

fs.mkdirSync(OUT, { recursive: true });

async function mark(page, selector) {
  await page.locator(selector).first().scrollIntoViewIfNeeded().catch(() => {});
  await page.evaluate(sel => {
    for (const el of document.querySelectorAll(sel)) {
      el.style.outline = '4px solid #e00';
      el.style.outlineOffset = '2px';
    }
  }, selector);
}
async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file });
  console.log('saved', name);
}
async function guard(page) {
  await page.route(/practicesoftwaretesting\.com\/.*messages/, r => (r.request().method() === 'POST' ? r.abort() : r.fallback()));
}
async function home(page, build) {
  await page.goto(BASE[build] + '/');
  await page.locator(T('product-name')).first().waitFor({ timeout: 30000 });
}
async function firstInStock(page) {
  const cards = page.locator('a.card');
  const texts = await cards.allInnerTexts();
  return texts.map((t, i) => (/out of stock/i.test(t) ? -1 : i)).filter(i => i >= 0);
}
async function openProduct(page, n = 0) {
  const idx = await firstInStock(page);
  await page.locator('a.card').nth(idx[n]).locator(T('product-name')).click();
  await page.locator(T('add-to-cart')).waitFor();
  await page.waitForTimeout(1500);
}

const CASES = {
  async '01'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext(MOBILE); const p = await c.newPage();
      await home(p, build);
      const btn = p.getByRole('button', { name: /filters/i }).first();
      await btn.click(); await p.waitForTimeout(1500);
      await mark(p, build === 'rc' ? 'button.btn-secondary, [aria-controls="collapseExample"]' : T('search-query'));
      await shot(p, `TSBUG-01_${build}_mobile-after-tapping-filters.png`);
      await c.close();
    }
  },
  async '02'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext(DESKTOP); const p = await c.newPage();
      await home(p, build); await openProduct(p);
      await p.click(T('increase-quantity')); await p.waitForTimeout(800);
      await mark(p, T('quantity'));
      await shot(p, `TSBUG-02_${build}_quantity-after-one-plus-click.png`);
      await c.close();
    }
  },
  async '03'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext(DESKTOP); const p = await c.newPage();
      for (const n of [0, 1]) {
        await home(p, build); await openProduct(p, n);
        await p.click(T('add-to-cart')); await p.waitForTimeout(2000);
      }
      await p.click(T('nav-cart')); await p.locator(T('cart-total')).waitFor(); await p.waitForTimeout(1500);
      await mark(p, `${T('line-price')}, ${T('cart-total')}`);
      await shot(p, `TSBUG-03_${build}_cart-line-prices.png`);
      await c.close();
    }
  },
  async '04'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext(DESKTOP); const p = await c.newPage();
      await home(p, build); await openProduct(p);
      await p.click(T('add-to-cart'));
      await p.getByRole('alert').first().waitFor(); await p.waitForTimeout(300);
      await mark(p, `[role="alert"], ${T('cart-quantity')}`);
      await shot(p, `TSBUG-04_${build}_toast-after-add-to-cart.png`);
      await c.close();
    }
  },
  async '05'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext(DESKTOP); const p = await c.newPage();
      await p.goto(BASE[build] + '/auth/login'); await p.locator(T('login-submit')).waitFor();
      await p.click(T('login-submit')); await p.waitForTimeout(2000);
      await mark(p, `[data-test$="-error"], .alert`);
      await shot(p, `TSBUG-05_${build}_login-empty-fields.png`);
      await p.fill(T('email'), 'nobody-qa@'); await p.fill(T('password'), 'Test1234!');
      await p.click(T('login-submit')); await p.waitForTimeout(2500);
      await mark(p, `[data-test$="-error"], .alert`);
      await shot(p, `TSBUG-05_${build}_login-malformed-email.png`);
      await c.close();
    }
  },
  async '06'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext(DESKTOP); const p = await c.newPage();
      await home(p, build);
      await p.fill(T('search-query'), "' OR '1'='1"); await p.click(T('search-submit'));
      await p.locator(T('search-caption')).waitFor(); await p.waitForTimeout(2500);
      await mark(p, `${T('search-caption')}, ${T('product-name')}`);
      await p.locator(T('search-caption')).scrollIntoViewIfNeeded();
      await shot(p, `TSBUG-06_${build}_search-sql-meta-characters.png`);
      await c.close();
    }
  },
  async '07'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext({ viewport: { width: 1280, height: 1100 } }); const p = await c.newPage();
      await home(p, build);
      await p.selectOption(T('sort'), { label: 'Price (Low - High)' }); await p.waitForTimeout(2500);
      await mark(p, `${T('sort')}, ${T('product-price')}`);
      await p.locator(T('sort')).scrollIntoViewIfNeeded();
      await shot(p, `TSBUG-07_${build}_sort-price-low-high.png`);
      await c.close();
    }
  },
  async '08'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext({ viewport: { width: 1280, height: 1000 } }); const p = await c.newPage();
      await guard(p);
      await p.goto(BASE[build] + '/contact'); await p.locator(T('contact-submit')).waitFor();
      await p.fill(T('first-name'), 'John'); await p.fill(T('last-name'), 'Doe'); await p.fill(T('email'), 'qa@example.com');
      await p.selectOption(T('subject'), 'customer-service'); await p.fill(T('message'), LONG_MSG);
      if (build === 'live') { await mark(p, T('subject')); await shot(p, `TSBUG-08_live_subject-selected-before-send.png`); await c.close(); continue; }
      await p.click(T('contact-submit')); await p.waitForTimeout(2000);
      await mark(p, `${T('subject')}, [data-test$="-error"]`);
      await shot(p, `TSBUG-08_rc_subject-selected-but-required.png`);
      await c.close();
    }
  },
  async '11'(b) {
    for (const build of ['rc', 'live']) {
      const c = await b.newContext(DESKTOP); const p = await c.newPage();
      await home(p, build); await mark(p, T('nav-contact'));
      await shot(p, `TSBUG-11_${build}_menu.png`);
      await c.close();
    }
  },
  async '12'(b) {
    const c = await b.newContext({ viewport: { width: 1280, height: 1000 } }); const p = await c.newPage();
    await p.goto(BASE.rc + '/contact'); await p.locator(T('contact-submit')).waitFor();
    const opts = await p.$$eval(T('subject') + ' option', es => es.map(e => e.textContent.trim()));
    fs.writeFileSync(path.join(OUT, 'TSBUG-12_rc_subject-options.txt'), opts.join('\n') + '\n');
    await p.selectOption(T('subject'), 'not-found'); await mark(p, T('subject'));
    await shot(p, 'TSBUG-12_rc_subject-error-option-selected.png');
    await c.close();
  },
  async '14'(b) {
    const out = {};
    for (const build of ['rc', 'live']) {
      const c = await b.newContext(DESKTOP); const p = await c.newPage();
      let api = null;
      p.on('response', r => { if (!api && /api[\w-]*\.practicesoftwaretesting\.com/.test(r.url())) api = { url: r.url(), headers: r.headers() }; });
      const doc = await p.goto(BASE[build].replace(/#$/, '') + '/');
      await p.locator(T('product-name')).first().waitFor({ timeout: 30000 });
      out[build] = { page: { url: doc.url(), headers: doc.headers() }, api };
      await c.close();
    }
    fs.writeFileSync(path.join(OUT, 'TSBUG-14_response-headers.json'), JSON.stringify(out, null, 2));
    console.log('saved TSBUG-14_response-headers.json');
  },
};

(async () => {
  const only = process.argv.slice(2);
  const b = await chromium.launch();
  for (const [id, fn] of Object.entries(CASES)) {
    if (only.length && !only.includes(id)) continue;
    try { await fn(b); } catch (e) { console.log('FAILED', id, String(e).split('\n')[0]); }
  }
  await b.close();
})();
