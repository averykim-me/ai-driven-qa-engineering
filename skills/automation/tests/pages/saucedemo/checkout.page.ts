import { Page, Locator } from '@playwright/test';
import { money } from '../../fixtures/base.fixture';

/** Page object: cart (/cart.html) → customer info (step-one) → order overview (step-two) → complete */
export class CheckoutPage {
  constructor(private page: Page) {}

  get cartItems(): Locator {
    return this.page.getByTestId('inventory-item');
  }
  get checkoutButton(): Locator {
    return this.page.getByTestId('checkout');
  }
  get firstName(): Locator {
    return this.page.getByTestId('firstName');
  }
  get lastName(): Locator {
    return this.page.getByTestId('lastName');
  }
  get postalCode(): Locator {
    return this.page.getByTestId('postalCode');
  }
  get continueButton(): Locator {
    return this.page.getByTestId('continue');
  }
  get finishButton(): Locator {
    return this.page.getByTestId('finish');
  }
  get error(): Locator {
    return this.page.getByTestId('error');
  }
  get completeHeader(): Locator {
    return this.page.getByTestId('complete-header');
  }

  async fillInfo(first: string, last: string, zip: string) {
    await this.firstName.fill(first);
    await this.lastName.fill(last);
    await this.postalCode.fill(zip);
  }

  /** The three amounts on the order overview */
  async totals(): Promise<{ subtotal: number; tax: number; total: number }> {
    return {
      subtotal: money(await this.page.getByTestId('subtotal-label').innerText()),
      tax: money(await this.page.getByTestId('tax-label').innerText()),
      total: money(await this.page.getByTestId('total-label').innerText()),
    };
  }
  async itemPrices(): Promise<number[]> {
    return (await this.page.getByTestId('inventory-item-price').allInnerTexts()).map(money);
  }
}
