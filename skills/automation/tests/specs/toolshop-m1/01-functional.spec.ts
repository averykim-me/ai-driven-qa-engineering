import { test, expect, money, sharedLogin } from '../../fixtures/toolshop-m1.fixture';

/**
 * Toolshop M1 release QA — functional TCs 1–32 (TC_Web_Toolshop_M1.xlsx).
 * Basis: input/specs/Toolshop_USER_STORIES.md. Steps and expected results follow the sheet.
 */

test.describe('Product list', () => {
  test.beforeEach(async ({ ts }) => ts.home());

  test('TC-1: Home lists 9 products, each with a name and a price', async ({ ts }) => {
    await expect(ts.names).toHaveCount(9);
    await expect(ts.prices).toHaveCount(9);
    for (const p of await ts.prices.allInnerTexts()) expect(p.trim()).toMatch(/^\$\d+\.\d{2}$/);
  });

  test('TC-2: Page 2 shows the next products without repeating page 1', async ({ ts }) => {
    const page1 = await ts.settled(ts.names);
    await ts.goPage(2);
    await expect.poll(async () => JSON.stringify(await ts.names.allInnerTexts()), { timeout: 10_000 }).not.toBe(JSON.stringify(page1));
    const page2 = await ts.settled(ts.names);
    expect(page2.length).toBeGreaterThan(0);
    expect(page2.length).toBeLessThanOrEqual(9);
    expect(page2.filter(n => page1.includes(n)), 'Products repeated from page 1').toEqual([]);
    for (const p of await ts.prices.allInnerTexts()) expect(p.trim()).toMatch(/^\$\d+\.\d{2}$/);
  });

  test('TC-3: The menu reads Home · Categories · Contact · Sign in and the search button reads Search', async ({ ts }) => {
    await ts.openMenu();
    await expect.soft(ts.t('nav-home')).toHaveText('Home');
    await expect.soft(ts.t('nav-categories')).toHaveText('Categories');
    await expect.soft(ts.t('nav-contact')).toHaveText('Contact');
    await expect.soft(ts.t('nav-sign-in')).toHaveText('Sign in');
    await expect.soft(ts.t('search-submit')).toHaveText('Search');
  });

  test('TC-4: Searching for Hammer lists only products with Hammer in the name', async ({ ts }) => {
    await ts.search('Hammer');
    await expect(ts.t('search-caption')).toHaveText('Searched for: Hammer');
    const names = await ts.settled(ts.names);
    for (const n of names) expect(n.toLowerCase()).toContain('hammer'); // search is case-insensitive (TC-6)
  });

  test('TC-5: A keyword that matches no product lists no product', async ({ ts }) => {
    await ts.search('zzqxv');
    await expect(ts.t('search-caption')).toHaveText('Searched for: zzqxv');
    await expect(ts.names).toHaveCount(0, { timeout: 10_000 });
  });

  test('TC-6: A lower-case keyword lists the same products as the capitalised one', async ({ ts }) => {
    await ts.search('Hammer');
    const upper = await ts.settled(ts.names);
    await ts.search('hammer');
    await expect(ts.t('search-caption')).toHaveText('Searched for: hammer');
    await expect.poll(async () => (await ts.names.allInnerTexts()).map(s => s.trim()), { timeout: 10_000 }).toEqual(upper);
  });

  test('TC-7: Sorting by price low to high lists prices in ascending order', async ({ ts }) => {
    await ts.sortBy('Price (Low - High)');
    const prices = (await ts.settled(ts.prices)).map(money);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TC-8: Sorting by name A - Z lists names in ascending order', async ({ ts }) => {
    await ts.sortBy('Name (A - Z)');
    const names = await ts.settled(ts.names);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('TC-9: Sorting after a search keeps the search result', async ({ ts }) => {
    await ts.search('Hammer');
    await ts.settled(ts.names);
    await ts.sortBy('Price (Low - High)');
    const names = await ts.settled(ts.names);
    for (const n of names) expect.soft(n.toLowerCase()).toContain('hammer'); // search is case-insensitive (TC-6)
    const prices = (await ts.prices.allInnerTexts()).map(money);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TC-10: Price order continues from page 1 to page 2', async ({ ts }) => {
    await ts.sortBy('Price (Low - High)');
    const p1 = (await ts.settled(ts.prices)).map(money);
    await ts.goPage(2);
    await expect.poll(async () => JSON.stringify((await ts.prices.allInnerTexts()).map(money)), { timeout: 10_000 }).not.toBe(JSON.stringify(p1));
    const p2 = (await ts.settled(ts.prices)).map(money);
    expect.soft(p2[0], 'First price on page 2 ≥ last price on page 1').toBeGreaterThanOrEqual(p1[p1.length - 1]);
    expect(p2).toEqual([...p2].sort((a, b) => a - b));
  });
});

test.describe('Product detail', () => {
  test.beforeEach(async ({ ts }) => ts.home());

  test('TC-11: The detail shows name, unit price and description of the picked product', async ({ ts }) => {
    const { name } = await ts.openProduct(0);
    await expect(ts.page.locator('h1[data-test="product-name"]')).toHaveText(name);
    expect(money(await ts.t('unit-price').innerText())).toBeGreaterThan(0);
    await expect(ts.t('product-description')).not.toBeEmpty();
  });

  test('TC-12: The detail matches the product picked from the list', async ({ ts }) => {
    const { name, price } = await ts.openProduct(0);
    await expect(ts.page.locator('h1[data-test="product-name"]')).toHaveText(name);
    expect.soft(money(await ts.t('unit-price').innerText()), 'Detail price = list price').toBe(price);
    await expect(ts.t('product-description')).not.toBeEmpty();
  });

  test('TC-13: Each click on + increases the quantity by 1', async ({ ts }) => {
    await ts.openProduct(0);
    await expect(ts.t('quantity')).toHaveValue('1');
    for (const v of ['2', '3', '4']) {
      await ts.t('increase-quantity').click();
      await expect(ts.t('quantity')).toHaveValue(v);
    }
  });

  test('TC-14: The quantity cannot go below 1', async ({ ts }) => {
    await ts.openProduct(0);
    if (await ts.t('decrease-quantity').count()) {
      await ts.t('decrease-quantity').click();
      await expect.soft(ts.t('quantity'), '[-] at 1 keeps 1').toHaveValue('1');
    }
    await ts.t('quantity').fill('0');
    await ts.t('quantity').blur();
    await expect.soft(ts.t('quantity'), 'Typing 0 resets to 1').toHaveValue('1');
    await ts.addToCart();
    await expect.poll(() => ts.badge(), { timeout: 10_000 }).toBe('1');
  });
});

test.describe('Cart', () => {
  test.beforeEach(async ({ ts }) => ts.home());

  test('TC-15: Adding with quantity 2 shows the message and sets the badge to 2', async ({ ts }) => {
    await ts.openProduct(0);
    await ts.t('increase-quantity').click();
    await expect(ts.t('quantity')).toHaveValue('2');
    await ts.t('add-to-cart').click();
    await expect(ts.page.getByRole('alert').first()).toContainText('Product added to shopping cart.');
    expect(await ts.badge()).toBe('2');
  });

  test('TC-16: Adding a second product to a non-empty cart increases the badge by its quantity', async ({ ts }) => {
    await ts.openProduct(0);
    await ts.addToCart();
    await expect.poll(() => ts.badge()).toBe('1');
    await ts.home();
    await ts.openProduct(1);
    await ts.t('increase-quantity').click();
    await ts.t('add-to-cart').click();
    await expect(ts.page.getByRole('alert').first()).toContainText('Product added to shopping cart.');
    await expect.poll(() => ts.badge(), { timeout: 10_000 }).toBe('3');
  });

  test('TC-17: Adding the same product twice merges into one line', async ({ ts }) => {
    const { name } = await ts.openProduct(0);
    const unit = money(await ts.t('unit-price').innerText());
    await ts.addToCart();
    await expect.poll(() => ts.badge()).toBe('1');
    await ts.t('increase-quantity').click();
    await ts.addToCart();
    await expect.poll(() => ts.badge(), { timeout: 10_000 }).toBe('3');
    await ts.openCart();
    const lines = (await ts.cartLines()).filter(l => l.title === name);
    expect(lines.length, 'One line for the product').toBe(1);
    expect.soft(lines[0].qty).toBe(3);
    expect.soft(lines[0].line, 'Line price = unit × 3').toBeCloseTo(unit * 3, 2);
  });

  test('TC-18: Line price is unit price × quantity and equals the total', async ({ ts }) => {
    const { name } = await ts.openProduct(0);
    const unit = money(await ts.t('unit-price').innerText());
    await ts.t('increase-quantity').click();
    await ts.addToCart();
    await expect.poll(() => ts.badge()).toBe('2');
    await ts.openCart();
    const [line] = await ts.cartLines();
    expect(line.title).toContain(name);
    expect.soft(line.qty, 'Quantity in cart').toBe(2);
    expect.soft(line.line, 'Line price = unit × 2').toBeCloseTo(unit * 2, 2);
    expect.soft(money(await ts.t('cart-total').innerText()), 'Total = line price').toBeCloseTo(unit * 2, 2);
  });

  test('TC-19: With two products the total is the sum of the line prices', async ({ ts }) => {
    const a = await ts.openProduct(0);
    const unitA = money(await ts.t('unit-price').innerText());
    await ts.t('increase-quantity').click();
    await ts.addToCart();
    await expect.poll(() => ts.badge()).toBe('2');
    await ts.home();
    const b = await ts.openProduct(1);
    const unitB = money(await ts.t('unit-price').innerText());
    await ts.addToCart();
    await expect.poll(() => ts.badge(), { timeout: 10_000 }).toBe('3');
    await ts.openCart();
    const lines = await ts.cartLines();
    const la = lines.find(l => l.title === a.name); // exact match: 'Pliers' is part of 'Combination Pliers'
    const lb = lines.find(l => l.title === b.name);
    expect(la && lb, 'Both products are in the cart').toBeTruthy();
    expect.soft(la!.line, 'Line A = unit A × 2').toBeCloseTo(unitA * 2, 2);
    expect.soft(lb!.line, 'Line B = unit B × 1').toBeCloseTo(unitB, 2);
    expect.soft(money(await ts.t('cart-total').innerText()), 'Total = line A + line B').toBeCloseTo(la!.line + lb!.line, 2);
  });
});

test.describe('Login', () => {
  test.beforeEach(async ({ page, url, ts }) => {
    await page.goto(url('/auth/login'));
    await expect(ts.t('login-submit')).toBeVisible();
  });

  test('TC-20: Empty email and password each show a required message', async ({ ts }) => {
    await ts.t('login-submit').click();
    await expect.soft(ts.t('email-error')).toHaveText('Email is required');
    await expect.soft(ts.t('password-error')).toHaveText('Password is required');
  });

  test('TC-21: Only email empty shows only the email message', async ({ page, ts }) => {
    await ts.t('password').fill('Test1234!');
    await ts.t('login-submit').click();
    await expect.soft(ts.t('email-error')).toHaveText('Email is required');
    await expect.soft(ts.t('password-error')).toHaveCount(0);
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('TC-22: Only password empty shows only the password message', async ({ page, ts }) => {
    await ts.t('email').fill('nobody-qa-0001@example.com');
    await ts.t('login-submit').click();
    await expect.soft(ts.t('password-error')).toHaveText('Password is required');
    await expect.soft(ts.t('email-error')).toHaveCount(0);
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('TC-23: An unregistered account shows the failure message and stays on login', async ({ page, ts }) => {
    await ts.t('email').fill('not-registered-qa-sample@example.com');
    await ts.t('password').fill('Not-a-real-pass-1');
    await ts.t('login-submit').click();
    await expect(ts.t('login-error')).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('TC-24: The public customer account opens My account', async ({ page, ts }) => {
    test.skip(sharedLogin.failedBefore(), 'N/T: an earlier environment failed this login; stopped to protect the shared account from locking');
    await ts.t('email').fill(sharedLogin.email);
    await ts.t('password').fill(sharedLogin.password);
    await ts.t('login-submit').click();
    try {
      await expect(page).toHaveURL(/\/account$/, { timeout: 15_000 });
      await expect(ts.t('page-title')).toHaveText('My account');
    } catch (e) {
      sharedLogin.markFailed(`${test.info().project.name}: ${String(e).split('\n')[0]}`);
      throw e;
    }
  });

  test('TC-25: An email without a domain shows the format message and does not log in', async ({ page, ts }) => {
    await ts.t('email').fill('nobody-qa@');
    await ts.t('password').fill('Test1234!');
    await ts.t('login-submit').click();
    await expect(ts.t('email-error')).toHaveText('Email format is invalid');
    await expect(page).toHaveURL(/auth\/login/);
  });
});

const REQUIRED = {
  'first-name': 'First name is required',
  'last-name': 'Last name is required',
  email: 'Email is required',
  subject: 'Subject is required',
  message: 'Message is required',
} as const;
type Field = keyof typeof REQUIRED;
const VALUES: Record<Field, string> = { 'first-name': 'John', 'last-name': 'Doe', email: 'qa@example.com', subject: 'customer-service', message: 'Test message for the contact form validation check, over 50 characters.' }; // LIVE requires ≥ 50 characters

test.describe('Contact', () => {
  test.beforeEach(async ({ page, url, ts }) => {
    await page.goto(url('/contact'));
    await expect(ts.t('contact-submit')).toBeVisible();
  });

  test('TC-26: Sending an empty form shows all 5 required messages', async ({ ts, blockedWrites }) => {
    await ts.t('contact-submit').click();
    await expect(ts.errors()).toHaveText(Object.values(REQUIRED));
    expect(blockedWrites, 'Form was not sent').toEqual([]);
  });

  const only: [number, Field][] = [[27, 'first-name'], [28, 'last-name'], [29, 'email'], [30, 'subject'], [31, 'message']];
  for (const [no, empty] of only) {
    test(`TC-${no}: Only ${empty} empty shows only its required message and is not sent`, async ({ page, ts, blockedWrites }) => {
      for (const f of Object.keys(REQUIRED) as Field[]) {
        if (f === empty) continue;
        if (f === 'subject') await ts.t('subject').selectOption(VALUES.subject);
        else await ts.t(f).fill(VALUES[f]);
      }
      await ts.t('contact-submit').click();
      await page.waitForTimeout(3000); // give a send attempt time to happen before checking the guard
      expect.soft(blockedWrites, 'Send guard: the form tried to send').toEqual([]);
      await expect(ts.errors()).toHaveText([REQUIRED[empty]]);
    });
  }

  test('TC-32: A filled field clears its error; the others stay', async ({ page, ts, blockedWrites }) => {
    await ts.t('contact-submit').click();
    await expect(ts.errors()).toHaveCount(5);
    await ts.t('first-name').fill('John');
    await ts.t('contact-submit').click();
    await page.waitForTimeout(1000);
    await expect(ts.errors()).toHaveText(Object.values(REQUIRED).slice(1));
    expect(blockedWrites, 'Form was not sent').toEqual([]);
  });
});
