import { test, expect, money } from '../../fixtures/base.fixture';
import { ShopPage } from '../../pages/toolshop/shop.page';

/**
 * Product detail · cart (TS-6 ~ 8)
 * Basis: input/specs/Toolshop_USER_STORIES.md US-TS-3, US-TS-4
 */
test.describe('Product detail · cart', () => {
  let shop: ShopPage;
  let productName: string;

  test.beforeEach(async ({ page, route }) => {
    shop = new ShopPage(page, route);
    await shop.gotoHome();
    productName = await shop.openFirstProduct();
  });

  test('TS-6: The product detail shows the name, price and description of the product picked from the list', async () => {
    await expect(shop.detailName).toHaveText(productName);
    expect(money(await shop.unitPrice.innerText())).toBeGreaterThan(0);
    await expect(shop.description).not.toBeEmpty();
  });

  test('TS-7: Adding with quantity 2 shows the added message and sets the cart badge to 2', async () => {
    await shop.increaseQuantity.click();
    await expect(shop.quantity).toHaveValue('2');
    await shop.addToCart.click();
    await expect(shop.toast).toContainText('Product added to shopping cart.');
    await expect(shop.cartBadge).toHaveText('2');
  });

  test('TS-8: The cart line price is unit price × quantity and matches the total', async () => {
    const unit = money(await shop.unitPrice.innerText());
    await shop.increaseQuantity.click();
    await shop.addToCart.click();
    await expect(shop.cartBadge).toBeVisible();
    await shop.openCart();

    await expect(shop.cartProductTitle).toContainText(productName);
    const quantity = Number(await shop.cartQuantity.inputValue());
    expect.soft(quantity, 'Quantity in cart').toBe(2);
    const line = money(await shop.cartLinePrice.innerText());
    expect.soft(line, 'Line price = unit price × quantity').toBeCloseTo(unit * quantity, 2);
    expect.soft(money(await shop.cartTotal.innerText()), 'Total = line price').toBeCloseTo(unit * quantity, 2);
  });
});
