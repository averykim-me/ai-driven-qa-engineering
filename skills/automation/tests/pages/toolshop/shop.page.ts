import { Page, Locator, expect } from '@playwright/test';
import { money } from '../../fixtures/base.fixture';

/**
 * Toolshop page object — product list (home) · product detail · cart.
 * URLs come from the fixture's route() (normal '/…', buggy version '/#/…').
 */
export class ShopPage {
  constructor(private page: Page, private route: (path: string) => string) {}

  // ── List (home) ──
  async gotoHome() {
    await this.page.goto(this.route('/'));
    await expect(this.productNames.first()).toBeVisible();
  }
  get productNames(): Locator {
    return this.page.getByTestId('product-name');
  }
  get productPrices(): Locator {
    return this.page.getByTestId('product-price');
  }
  get searchInput(): Locator {
    return this.page.getByTestId('search-query');
  }
  get searchSubmit(): Locator {
    return this.page.getByTestId('search-submit');
  }
  get searchCaption(): Locator {
    return this.page.getByTestId('search-caption');
  }
  get sort(): Locator {
    return this.page.getByTestId('sort');
  }
  nav(name: 'home' | 'categories' | 'contact' | 'sign-in'): Locator {
    return this.page.getByTestId(`nav-${name}`);
  }

  /** Waits until the list has re-rendered before reading (search and sort refresh after the server responds). */
  private async settled(read: () => Promise<string[]>): Promise<string[]> {
    let previous: string[] = [];
    await expect
      .poll(async () => {
        const current = await read();
        const same = current.length > 0 && JSON.stringify(current) === JSON.stringify(previous);
        previous = current;
        return same;
      }, { intervals: [700], timeout: 10_000 })
      .toBe(true);
    return previous;
  }
  async names(): Promise<string[]> {
    return this.settled(() => this.productNames.allInnerTexts());
  }
  async prices(): Promise<number[]> {
    return (await this.settled(() => this.productPrices.allInnerTexts())).map(money);
  }

  async search(keyword: string) {
    await this.searchInput.fill(keyword);
    await this.searchSubmit.click();
    await expect(this.searchCaption).toContainText(keyword);
  }
  /** Picks a sort option by its visible label. Does not wait for the list to change (it may already be in that order). */
  async sortBy(label: string) {
    const response = this.page.waitForResponse(r => /\/products\?/.test(r.url()) && r.ok(), { timeout: 10_000 }).catch(() => null);
    await this.sort.selectOption({ label });
    await response;
  }

  // ── Detail ──
  async openFirstProduct(): Promise<string> {
    const name = (await this.productNames.first().innerText()).trim();
    await this.productNames.first().click();
    await expect(this.addToCart).toBeVisible();
    return name;
  }
  get detailName(): Locator {
    return this.page.locator('h1[data-test="product-name"]');
  }
  get unitPrice(): Locator {
    return this.page.getByTestId('unit-price');
  }
  get description(): Locator {
    return this.page.getByTestId('product-description');
  }
  get increaseQuantity(): Locator {
    return this.page.getByTestId('increase-quantity');
  }
  get quantity(): Locator {
    return this.page.getByTestId('quantity');
  }
  get addToCart(): Locator {
    return this.page.getByTestId('add-to-cart');
  }
  get toast(): Locator {
    return this.page.getByRole('alert');
  }
  get cartBadge(): Locator {
    return this.page.getByTestId('cart-quantity');
  }

  // ── Cart (/checkout step 1) ──
  async openCart() {
    await this.page.getByTestId('nav-cart').click();
    await expect(this.cartTotal).toBeVisible();
  }
  get cartProductTitle(): Locator {
    return this.page.getByTestId('product-title');
  }
  get cartQuantity(): Locator {
    return this.page.getByTestId('product-quantity');
  }
  get cartUnitPrice(): Locator {
    return this.page.getByTestId('product-price');
  }
  get cartLinePrice(): Locator {
    return this.page.getByTestId('line-price');
  }
  get cartTotal(): Locator {
    return this.page.getByTestId('cart-total');
  }
}
