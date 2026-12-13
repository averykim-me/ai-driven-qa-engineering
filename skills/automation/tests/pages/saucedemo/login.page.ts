import { Page, Locator } from '@playwright/test';
import { SAUCEDEMO_PASSWORD } from '../../utils/env';

/** Login page object (/) */
export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/');
  }

  get username(): Locator {
    return this.page.getByTestId('username');
  }
  get password(): Locator {
    return this.page.getByTestId('password');
  }
  get submit(): Locator {
    return this.page.getByTestId('login-button');
  }
  /** Validation / login-failure message */
  get error(): Locator {
    return this.page.getByTestId('error');
  }

  async login(username: string, password: string = SAUCEDEMO_PASSWORD) {
    await this.goto();
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}
