import { test, expect } from '../../fixtures/base.fixture';
import { LoginPage } from '../../pages/saucedemo/login.page';
import { InventoryPage } from '../../pages/saucedemo/inventory.page';

/**
 * Product list — sorting · images · add to cart (SD-5 ~ 9)
 * Basis: input/specs/SauceDemo_USER_STORIES.md US-SD-2, US-SD-3
 */
const PRODUCT = 'Sauce Labs Backpack';

test.describe('Product list', () => {
  let inventory: InventoryPage;

  test.beforeEach(async ({ page, sauceUser }) => {
    await new LoginPage(page).login(sauceUser);
    inventory = new InventoryPage(page);
    await expect(inventory.items).toHaveCount(6);
  });

  test('SD-5: Sorting by price low to high lists prices in ascending order', async () => {
    await inventory.sort.selectOption('lohi');
    const prices = await inventory.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('SD-6: Sorting by name Z to A lists product names in descending order', async () => {
    await inventory.sort.selectOption('za');
    const names = await inventory.names();
    expect(names).toEqual([...names].sort().reverse());
  });

  test('SD-7: Adding a product sets the cart badge to 1 and changes the button to Remove', async () => {
    await inventory.addButton(PRODUCT).click();
    await expect(inventory.cartBadge).toHaveText('1');
    await expect(inventory.removeButton(PRODUCT)).toBeVisible();
  });

  test('SD-8: Removing the added product clears the badge and restores the Add to cart button', async () => {
    await inventory.addButton(PRODUCT).click();
    await inventory.removeButton(PRODUCT).click();
    await expect(inventory.cartBadge).toHaveCount(0);
    await expect(inventory.addButton(PRODUCT)).toBeVisible();
  });

  test('SD-9: The 6 products have 6 different images', async () => {
    const sources = await inventory.imageSources();
    expect(sources).toHaveLength(6);
    expect(new Set(sources).size, `Image sources: ${sources.join(', ')}`).toBe(6);
  });
});
