import { Page, Locator } from '@playwright/test';
import { money } from '../../fixtures/base.fixture';

/** Product list page object (/inventory.html) */
export class InventoryPage {
  constructor(private page: Page) {}

  get items(): Locator {
    return this.page.getByTestId('inventory-item');
  }
  get sort(): Locator {
    return this.page.getByTestId('product-sort-container');
  }
  get cartBadge(): Locator {
    return this.page.getByTestId('shopping-cart-badge');
  }
  get cartLink(): Locator {
    return this.page.getByTestId('shopping-cart-link');
  }

  /** Product name → data-test suffix. 'Sauce Labs Backpack' → 'sauce-labs-backpack' */
  private slug(name: string) {
    return name.toLowerCase().replace(/\s+/g, '-');
  }
  addButton(name: string): Locator {
    return this.page.getByTestId(`add-to-cart-${this.slug(name)}`);
  }
  removeButton(name: string): Locator {
    return this.page.getByTestId(`remove-${this.slug(name)}`);
  }

  async names(): Promise<string[]> {
    return this.page.getByTestId('inventory-item-name').allInnerTexts();
  }
  async prices(): Promise<number[]> {
    return (await this.page.getByTestId('inventory-item-price').allInnerTexts()).map(money);
  }
  async imageSources(): Promise<string[]> {
    return this.items.locator('img').evaluateAll(imgs => imgs.map(img => img.getAttribute('src') ?? ''));
  }

  async logout() {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByTestId('logout-sidebar-link').click();
  }
}
