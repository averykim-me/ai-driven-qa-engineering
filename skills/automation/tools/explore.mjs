/**
 * Exploration probe used to build the defect answer keys (input/answer-keys).
 * Drives the baseline and the defect variant through the same actions, records what is observed,
 * and prints every observation that differs from the baseline. Each difference was then judged by AI (Claude Code); a human review is still open.
 *
 * Usage: node tools/explore.mjs saucedemo|toolshop [outDir]
 * Read-only: no sign-up, no order on Toolshop, no message sent, no wrong password on the shared account.
 */
import { chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const target = process.argv[2];
const outDir = process.argv[3] || path.resolve('explore-out');
fs.mkdirSync(outDir, { recursive: true });

/** Runs one probe and stores its result (or the error) under `key`. */
async function probe(obs, key, fn) {
  try {
    obs[key] = await fn();
  } catch (e) {
    obs[key] = `ERR: ${String(e.message).split('\n')[0].slice(0, 160)}`;
  }
}
const texts = loc => loc.allInnerTexts().then(a => a.map(s => s.replace(/\s+/g, ' ').trim()));
const box = async loc => {
  const b = await loc.first().boundingBox();
  return b ? [b.x, b.y, b.width, b.height].map(Math.round).join(',') : 'none';
};

// ───────────────────────── Sauce Demo ─────────────────────────
async function sauce(browser, user) {
  const obs = {};
  const ctx = await browser.newContext({ baseURL: 'https://www.saucedemo.com', viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 120)));
  page.on('console', m => m.type() === 'error' && errors.push(`console: ${m.text().slice(0, 120)}`));
  const t = id => page.locator(`[data-test="${id}"]`);
  const login = async () => {
    await page.goto('/');
    await t('username').fill(user);
    await t('password').fill('secret_sauce');
    const start = Date.now();
    await t('login-button').click();
    await t('inventory-list').waitFor({ timeout: 15000 });
    return Date.now() - start;
  };
  const reset = async () => {
    await ctx.clearCookies();
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await login();
  };

  await probe(obs, 'login.slow(>2s)', async () => (await login()) > 2000);
  await probe(obs, 'inventory.names', () => texts(t('inventory-item-name')));
  await probe(obs, 'inventory.prices', () => texts(t('inventory-item-price')));
  await probe(obs, 'inventory.descriptions', () => texts(t('inventory-item-desc')));
  await probe(obs, 'inventory.images', () => page.locator('.inventory_item img').evaluateAll(a => a.map(i => i.getAttribute('src').replace(/-[A-Za-z0-9_]{6,}\./, '.'))));
  await probe(obs, 'layout.cart-icon', () => box(t('shopping-cart-link')));
  await probe(obs, 'layout.menu-button', () => box(page.locator('#react-burger-menu-btn')));
  await probe(obs, 'layout.first-item-name', () => box(t('inventory-item-name')));
  await probe(obs, 'layout.first-add-button', () => box(page.locator('.btn_inventory')));
  await probe(obs, 'layout.first-image-transform', () => page.locator('.inventory_item img').first().evaluate(i => getComputedStyle(i).transform));
  await probe(obs, 'layout.item-name-classes', () => t('inventory-item-name').evaluateAll(a => a.map(e => e.className)));
  await probe(obs, 'layout.add-button-classes', () => page.locator('.btn_inventory').evaluateAll(a => a.map(e => e.className)));
  await probe(obs, 'layout.text-align-first-name', () => t('inventory-item-name').first().evaluate(e => getComputedStyle(e).textAlign));

  for (const opt of ['az', 'za', 'lohi', 'hilo']) {
    await probe(obs, `sort.${opt}`, async () => {
      let dialog = '';
      page.once('dialog', d => { dialog = d.message(); d.accept(); });
      await t('product-sort-container').selectOption(opt);
      await page.waitForTimeout(300);
      return { names: await texts(t('inventory-item-name')), dialog };
    });
  }

  await reset();
  const names = await texts(t('inventory-item-name'));
  for (const name of names) {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    await probe(obs, `list.add-remove.${name}`, async () => {
      const add = page.locator(`[data-test="add-to-cart-${slug}"]`);
      const remove = page.locator(`[data-test="remove-${slug}"]`);
      await add.click({ timeout: 3000 });
      await page.waitForTimeout(200);
      const added = (await remove.count()) === 1;
      const badgeAfterAdd = (await t('shopping-cart-badge').count()) ? await t('shopping-cart-badge').innerText() : '';
      if (added) await remove.click({ timeout: 3000 });
      await page.waitForTimeout(200);
      const removed = (await add.count()) === 1;
      if (!removed) await reset();
      return { added, badgeAfterAdd, removed };
    });
  }

  await reset();
  for (let i = 0; i < names.length; i++) {
    await probe(obs, `detail.${names[i]}`, async () => {
      await page.goto('/inventory.html');
      await t('inventory-item-name').nth(i).click();
      await t('back-to-products').waitFor({ timeout: 5000 });
      const out = {
        name: await t('inventory-item-name').innerText(),
        price: await t('inventory-item-price').innerText(),
        image: (await page.locator('.inventory_details_img').getAttribute('src')).replace(/-[A-Za-z0-9_]{6,}\./, '.'),
      };
      await t('add-to-cart').click({ timeout: 3000 });
      await page.waitForTimeout(200);
      out.addedOnDetail = (await t('remove').count()) === 1;
      if (out.addedOnDetail) {
        await t('remove').click();
        await page.waitForTimeout(200);
        out.removedOnDetail = (await t('add-to-cart').count()) === 1;
      }
      return out;
    });
  }

  await reset();
  await probe(obs, 'cart.items', async () => {
    await t('add-to-cart-sauce-labs-backpack').click();
    await t('add-to-cart-sauce-labs-bike-light').click();
    await t('shopping-cart-link').click();
    return { names: await texts(t('inventory-item-name')), prices: await texts(t('inventory-item-price')), checkoutButton: await box(t('checkout')) };
  });
  await probe(obs, 'cart.remove-in-cart', async () => {
    await t('remove-sauce-labs-bike-light').click();
    const left = await texts(t('inventory-item-name'));
    await page.goto('/inventory.html');
    await t('add-to-cart-sauce-labs-bike-light').click();
    await t('shopping-cart-link').click();
    return left;
  });
  await probe(obs, 'checkout.validation.empty-all', async () => {
    await t('checkout').click();
    await t('continue').click();
    return t('error').innerText();
  });
  await probe(obs, 'checkout.validation.empty-last-name', async () => {
    await t('firstName').fill('QA');
    await t('lastName').fill('');
    await t('postalCode').fill('12345');
    await t('continue').click();
    await page.waitForTimeout(300);
    const url = new URL(page.url()).pathname;
    const error = (await t('error').count()) ? await t('error').innerText() : '';
    if (url.includes('step-two')) await page.goBack();
    return { url, error };
  });
  await probe(obs, 'checkout.field-values', async () => {
    await page.goto('/checkout-step-one.html');
    await t('firstName').fill('QA');
    await t('lastName').fill('Tester');
    await t('postalCode').fill('12345');
    return { first: await t('firstName').inputValue(), last: await t('lastName').inputValue(), zip: await t('postalCode').inputValue() };
  });
  await probe(obs, 'checkout.overview', async () => {
    await t('continue').click();
    await page.waitForTimeout(500);
    return {
      url: new URL(page.url()).pathname,
      items: await texts(t('inventory-item-name')),
      subtotal: await t('subtotal-label').innerText({ timeout: 3000 }),
      tax: await t('tax-label').innerText(),
      total: await t('total-label').innerText(),
    };
  });
  await probe(obs, 'checkout.finish', async () => {
    await t('finish').click({ timeout: 3000 });
    await page.waitForTimeout(500);
    return { url: new URL(page.url()).pathname, header: (await t('complete-header').count()) ? await t('complete-header').innerText() : '' };
  });

  await reset();
  await probe(obs, 'menu.items', async () => {
    await page.locator('#react-burger-menu-btn').click();
    await t('logout-sidebar-link').waitFor();
    return { labels: await texts(page.locator('.bm-item')), about: await t('about-sidebar-link').getAttribute('href') };
  });
  await probe(obs, 'menu.reset-app-state', async () => {
    await page.goto('/inventory.html');
    await t('add-to-cart-sauce-labs-backpack').click();
    await page.locator('#react-burger-menu-btn').click();
    await t('reset-sidebar-link').click();
    await page.waitForTimeout(300);
    return { badge: await t('shopping-cart-badge').count() };
  });
  await probe(obs, 'menu.logout', async () => {
    await t('logout-sidebar-link').click();
    return (await t('login-button').count()) === 1;
  });
  obs['errors.page-and-console'] = [...new Set(errors)].sort();
  await ctx.close();
  return obs;
}

// ───────────────────────── Toolshop ─────────────────────────
async function toolshop(browser, baseURL, hash) {
  const obs = {};
  const ctx = await browser.newContext({ baseURL, viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 120)));
  page.on('response', r => r.status() >= 400 && errors.push(`HTTP ${r.status()} ${new URL(r.url()).pathname.replace(/[0-9A-Z]{26}/g, ':id')}`));
  const t = id => page.locator(`[data-test="${id}"]`);
  const go = async p => {
    await page.goto(hash ? `/#${p}` : p);
    await page.waitForTimeout(1500);
  };
  /** Reads the product list once it has stopped changing. */
  const list = async () => {
    let prev = '';
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(700);
      const cur = JSON.stringify([await texts(t('product-name')), await texts(t('product-price'))]);
      if (cur === prev) break;
      prev = cur;
    }
    const [n, p] = JSON.parse(prev);
    return n.map((name, i) => `${name} | ${p[i]}`);
  };
  const home = async () => {
    await go('/');
    await t('product-name').first().waitFor({ timeout: 20000 });
  };

  await home();
  await probe(obs, 'home.title', () => page.title());
  await probe(obs, 'home.nav', () => texts(page.locator('nav [data-test^="nav-"]:visible')));
  await probe(obs, 'home.products', list);
  await probe(obs, 'home.sort-options', () => texts(t('sort').locator('option')));
  await probe(obs, 'home.search-buttons', async () => [await t('search-submit').innerText(), await t('search-reset').innerText()]);
  await probe(obs, 'home.search-placeholder', () => t('search-query').getAttribute('placeholder'));
  await probe(obs, 'home.filter-headings', () => texts(page.locator('#filters h4')));
  await probe(obs, 'home.filter-labels', () => texts(page.locator('#filters label')));
  await probe(obs, 'home.pagination', () => texts(page.locator('.pagination .page-link')));
  await probe(obs, 'home.footer', () => texts(page.locator('app-footer')));
  await probe(obs, 'home.images-loaded', () => page.locator('.card img').evaluateAll(a => a.map(i => i.naturalWidth > 0)));
  await probe(obs, 'home.out-of-stock-labels', () => texts(t('out-of-stock')));
  await probe(obs, 'home.categories-menu', async () => {
    await t('nav-categories').click();
    const items = await texts(page.locator('.dropdown-menu.show a'));
    await page.keyboard.press('Escape');
    return items;
  });
  await probe(obs, 'home.language-menu', async () => {
    await t('language-select').click();
    const items = await texts(page.locator('#dropdown-animated li, [aria-labelledby="language"] li'));
    await page.keyboard.press('Escape');
    return items;
  });

  for (const label of await t('sort').locator('option').allInnerTexts()) {
    if (!label.trim()) continue;
    await probe(obs, `sort.${label.trim()}`, async () => {
      await home();
      await t('sort').selectOption({ label });
      return list();
    });
  }
  for (const kw of ['Hammer', 'pliers', 'zzzz']) {
    await probe(obs, `search.${kw}`, async () => {
      await home();
      await t('search-query').fill(kw);
      await t('search-submit').click();
      await page.waitForTimeout(1500);
      const caption = (await t('search-caption').count()) ? await t('search-caption').innerText() : '';
      const noResults = (await t('no-results').count()) ? await t('no-results').innerText() : '';
      return { caption, noResults, products: await list() };
    });
  }
  await probe(obs, 'search.reset', async () => {
    await t('search-reset').click();
    return (await list()).length;
  });
  for (const label of ['Hammer', 'Pliers', 'Power Tools']) {
    await probe(obs, `filter.category.${label}`, async () => {
      await home();
      await page.locator('#filters label', { hasText: new RegExp(`^\\s*${label}\\s*$`) }).first().click();
      return list();
    });
  }
  await probe(obs, 'filter.brand.first', async () => {
    await home();
    const brand = page.locator('#filters input[name="brand_id"]').first();
    await brand.check();
    return list();
  });
  await probe(obs, 'pagination.page-2', async () => {
    await home();
    await page.locator('.pagination .page-link', { hasText: /^2$/ }).click();
    return list();
  });
  for (const p of ['/category/hand-tools', '/category/power-tools', '/rentals']) {
    await probe(obs, `page${p}`, async () => {
      await go(p);
      return { title: (await t('page-title').count()) ? await t('page-title').innerText() : '', products: (await list()).slice(0, 9) };
    });
  }

  for (const product of ['Combination Pliers', 'Long Nose Pliers', 'Thor Hammer']) {
    await probe(obs, `detail.${product}`, async () => {
      await home();
      await t('search-query').fill(product);
      await t('search-submit').click();
      await page.waitForTimeout(1500);
      await t('product-name').filter({ hasText: product }).first().click();
      await t('add-to-cart').waitFor({ timeout: 10000 });
      await page.waitForTimeout(800);
      const out = {
        name: await page.locator('h1[data-test="product-name"]').innerText(),
        price: await t('unit-price').innerText(),
        description: (await t('product-description').innerText()).slice(0, 60),
        badges: await texts(page.locator('[aria-label="category"], [aria-label="brand"]')),
        buttons: await texts(page.locator('#btn-add-to-cart, #btn-add-to-favorites')),
        addDisabled: await t('add-to-cart').isDisabled(),
        outOfStock: (await t('out-of-stock').count()) ? await t('out-of-stock').innerText() : '',
        related: (await texts(page.locator('.card-title'))).length,
      };
      if (!out.addDisabled) {
        await t('increase-quantity').click();
        await t('increase-quantity').click();
        out.qtyAfterPlusPlus = await t('quantity').inputValue();
        await t('decrease-quantity').click();
        out.qtyAfterMinus = await t('quantity').inputValue();
        await t('decrease-quantity').click();
        await t('decrease-quantity').click();
        out.qtyAfterMinusBelow1 = await t('quantity').inputValue();
        await t('quantity').fill('3');
        await t('add-to-cart').click();
        out.toast = await page.getByRole('alert').first().innerText({ timeout: 5000 }).catch(() => 'no toast');
        await page.waitForTimeout(800);
        out.badge = (await t('cart-quantity').count()) ? await t('cart-quantity').innerText() : '';
      }
      return out;
    });
  }
  await probe(obs, 'detail.favorite-logged-out', async () => {
    await page.getByRole('alert').first().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
    await t('add-to-favorites').click();
    return page.getByRole('alert').first().innerText({ timeout: 5000 });
  });

  await probe(obs, 'cart.rows', async () => {
    await t('nav-cart').click();
    await t('cart-total').waitFor({ timeout: 10000 });
    await page.waitForTimeout(800);
    return {
      titles: await texts(t('product-title')),
      qty: await t('product-quantity').evaluateAll(a => a.map(i => i.value)),
      unit: await texts(t('product-price')),
      line: await texts(t('line-price')),
      total: await t('cart-total').innerText(),
      headers: await texts(page.locator('table thead th')),
      steps: await texts(page.locator('.wizard-steps li, aw-wizard li')),
    };
  });
  await probe(obs, 'cart.change-quantity-to-5', async () => {
    const q = t('product-quantity').first();
    await q.fill('5');
    await q.press('Tab');
    await page.waitForTimeout(1500);
    return { qty: await q.inputValue(), line: await t('line-price').first().innerText(), total: await t('cart-total').innerText(), toast: await page.getByRole('alert').first().innerText({ timeout: 3000 }).catch(() => 'no toast') };
  });
  await probe(obs, 'cart.proceed-to-sign-in', async () => {
    await t('proceed-1').click();
    await page.waitForTimeout(1000);
    return { loginFormVisible: await t('login-submit').isVisible(), text: (await texts(page.locator('.login-form-1 h3, app-login h3'))).join(' / ') };
  });
  await probe(obs, 'cart.delete-row', async () => {
    await t('nav-cart').click();
    await t('cart-total').waitFor({ timeout: 10000 });
    const before = await t('product-title').count();
    await page.locator('.btn-danger').first().click();
    await page.waitForTimeout(1500);
    return { before, after: await t('product-title').count(), toast: await page.getByRole('alert').first().innerText({ timeout: 3000 }).catch(() => 'no toast') };
  });

  await probe(obs, 'contact.labels', async () => {
    await go('/contact');
    await t('contact-submit').waitFor({ timeout: 10000 });
    return { heading: await texts(page.locator('h3')), labels: await texts(page.locator('form label')), subjects: await texts(t('subject').locator('option')), submit: await t('contact-submit').inputValue().catch(() => t('contact-submit').innerText()) };
  });
  await probe(obs, 'contact.empty-submit', async () => {
    await t('contact-submit').click();
    await page.waitForTimeout(500);
    return texts(page.locator('[data-test$="-error"]'));
  });
  await probe(obs, 'contact.invalid-email-short-message', async () => {
    await t('first-name').fill('QA');
    await t('last-name').fill('Tester');
    await t('email').fill('not-an-email');
    await t('subject').selectOption({ index: 1 });
    await t('message').fill('too short');
    await t('contact-submit').click();
    await page.waitForTimeout(800);
    return { errors: await texts(page.locator('[data-test$="-error"]')), sent: await page.locator('.alert-success').count() };
  });

  await probe(obs, 'login.labels', async () => {
    await go('/auth/login');
    await t('login-submit').waitFor({ timeout: 10000 });
    return { heading: await texts(page.locator('h3')), labels: await texts(page.locator('form label')), links: await texts(page.locator('form ~ * a, .input-group ~ p a, p a')), submit: await t('login-submit').inputValue().catch(() => '') };
  });
  await probe(obs, 'login.empty-submit', async () => {
    await t('login-submit').click();
    await page.waitForTimeout(500);
    return texts(page.locator('[data-test$="-error"]'));
  });
  await probe(obs, 'login.invalid-email-format', async () => {
    await t('email').fill('not-an-email');
    await t('password').fill('x');
    await t('login-submit').click();
    await page.waitForTimeout(800);
    return texts(page.locator('[data-test$="-error"]'));
  });
  await probe(obs, 'login.unregistered', async () => {
    await t('email').fill('not-registered-qa-sample@example.com');
    await t('password').fill('Not-a-real-pass-1');
    await t('login-submit').click();
    await page.waitForTimeout(2000);
    return texts(page.locator('[data-test$="-error"]'));
  });
  await probe(obs, 'register.labels-and-empty-submit', async () => {
    await go('/auth/register');
    await t('register-submit').waitFor({ timeout: 10000 });
    const labels = await texts(page.locator('form label'));
    await t('register-submit').click();
    await page.waitForTimeout(800);
    return { heading: await texts(page.locator('h3')), labels, errors: await texts(page.locator('[data-test$="-error"]')) };
  });
  await probe(obs, 'forgot-password.empty-submit', async () => {
    await go('/auth/forgot-password');
    await t('forgot-password-submit').waitFor({ timeout: 10000 });
    const heading = await texts(page.locator('h3'));
    await t('forgot-password-submit').click();
    await page.waitForTimeout(500);
    return { heading, errors: await texts(page.locator('[data-test$="-error"]')) };
  });
  await probe(obs, 'guard.account-logged-out', async () => {
    await go('/account');
    return page.url().replace(baseURL, '').replace('/#', '');
  });
  obs['errors.page-and-http'] = [...new Set(errors)].sort();
  await ctx.close();
  return obs;
}

// ───────────────────────── run + diff ─────────────────────────
const browser = await chromium.launch();
const runs = {};
if (target === 'saucedemo') {
  for (const user of ['standard_user', 'problem_user', 'error_user', 'visual_user']) runs[user] = await sauce(browser, user);
} else if (target === 'toolshop') {
  runs['normal'] = await toolshop(browser, 'https://practicesoftwaretesting.com', false);
  runs['with-bugs'] = await toolshop(browser, 'https://with-bugs.practicesoftwaretesting.com', true);
} else {
  console.error('usage: node tools/explore.mjs saucedemo|toolshop [outDir]');
  process.exit(1);
}
await browser.close();

fs.writeFileSync(path.join(outDir, `${target}.json`), JSON.stringify(runs, null, 2));
const [baseline, ...variants] = Object.keys(runs);
const lines = [];
for (const v of variants) {
  lines.push(`\n===== ${v} vs ${baseline} =====`);
  for (const key of new Set([...Object.keys(runs[baseline]), ...Object.keys(runs[v])])) {
    const a = JSON.stringify(runs[baseline][key]);
    const b = JSON.stringify(runs[v][key]);
    if (a !== b) lines.push(`\n[${key}]\n  ${baseline}: ${a}\n  ${v}: ${b}`);
  }
}
fs.writeFileSync(path.join(outDir, `${target}.diff.txt`), lines.join('\n'));
console.log(lines.join('\n'));
