import { test, expect } from '../../fixtures/base.fixture';
import { LoginPage } from '../../pages/saucedemo/login.page';
import { InventoryPage } from '../../pages/saucedemo/inventory.page';
import { CheckoutPage } from '../../pages/saucedemo/checkout.page';

/**
 * Checkout — customer info validation · amounts · completion (SD-10, SD-11)
 * Basis: input/specs/SauceDemo_USER_STORIES.md US-SD-4, US-SD-5
 */
const PRODUCTS = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];

test.describe('Checkout', () => {
  let checkout: CheckoutPage;

  test.beforeEach(async ({ page, sauceUser }) => {
    await new LoginPage(page).login(sauceUser);
    const inventory = new InventoryPage(page);
    for (const name of PRODUCTS) await inventory.addButton(name).click();
    await inventory.cartLink.click();
    checkout = new CheckoutPage(page);
    await expect(checkout.cartItems).toHaveCount(PRODUCTS.length);
    await checkout.checkoutButton.click();
  });

  test('SD-10: Continuing with an empty First Name shows the required-field message', async ({ page }) => {
    await checkout.fillInfo('', 'Tester', '12345');
    await checkout.continueButton.click();
    await expect(checkout.error).toContainText('First Name is required');
    await expect(page).toHaveURL(/checkout-step-one/);
  });

  test('SD-11: The order overview amounts are correct and the order completes', async ({ page }) => {
    await checkout.fillInfo('QA', 'Tester', '12345');
    // Entered values must stay as typed — surfaces input-field defects before the amount checks.
    await expect(checkout.firstName).toHaveValue('QA');
    await expect(checkout.lastName).toHaveValue('Tester');
    await checkout.continueButton.click();
    await expect(page).toHaveURL(/checkout-step-two/);

    const prices = await checkout.itemPrices();
    const { subtotal, tax, total } = await checkout.totals();
    expect(subtotal, 'Item total = sum of item prices').toBeCloseTo(prices.reduce((a, b) => a + b, 0), 2);
    expect(total, 'Total = Item total + Tax').toBeCloseTo(subtotal + tax, 2);

    await checkout.finishButton.click();
    await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
  });
});
