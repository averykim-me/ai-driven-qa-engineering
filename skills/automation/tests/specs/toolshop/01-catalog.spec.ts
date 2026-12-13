import { test, expect } from '../../fixtures/base.fixture';
import { ShopPage } from '../../pages/toolshop/shop.page';

/**
 * Product list — menu · search · sorting (TS-1 ~ 5)
 * Basis: input/specs/Toolshop_USER_STORIES.md US-TS-1, US-TS-2
 */
test.describe('Product list', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page, route }) => {
    shop = new ShopPage(page, route);
    await shop.gotoHome();
  });

  test('TS-1: Home lists 9 products, each with a name and a price', async () => {
    await expect(shop.productNames).toHaveCount(9);
    await expect(shop.productPrices).toHaveCount(9);
    for (const price of await shop.productPrices.allInnerTexts()) expect(price).toMatch(/^\$\d+\.\d{2}$/);
  });

  test('TS-2: The top menu reads Home · Categories · Contact · Sign in', async () => {
    await expect.soft(shop.nav('home')).toHaveText('Home');
    await expect.soft(shop.nav('categories')).toHaveText('Categories');
    await expect.soft(shop.nav('contact')).toHaveText('Contact');
    await expect.soft(shop.nav('sign-in')).toHaveText('Sign in');
    await expect.soft(shop.searchSubmit).toHaveText('Search');
  });

  test('TS-3: Searching for Hammer lists only products with Hammer in the name', async () => {
    await shop.search('Hammer');
    const names = await shop.names();
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name).toContain('Hammer');
  });

  test('TS-4: Sorting by price low to high lists prices in ascending order', async () => {
    await shop.sortBy('Price (Low - High)');
    const prices = await shop.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TS-5: Sorting by name A - Z lists product names in ascending order', async () => {
    await shop.sortBy('Name (A - Z)');
    const names = await shop.names();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
