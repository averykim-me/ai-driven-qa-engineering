import { Page, Locator } from '@playwright/test';

/** Toolshop login (/auth/login) page object */
export class LoginPage {
  constructor(private page: Page, private route: (path: string) => string) {}

  async goto() {
    await this.page.goto(this.route('/auth/login'));
    await this.submit.waitFor({ state: 'visible' });
  }
  get email(): Locator {
    return this.page.getByTestId('email');
  }
  get password(): Locator {
    return this.page.getByTestId('password');
  }
  get submit(): Locator {
    return this.page.getByTestId('login-submit');
  }
  get emailError(): Locator {
    return this.page.getByTestId('email-error');
  }
  get passwordError(): Locator {
    return this.page.getByTestId('password-error');
  }
  /** Login-failure message returned by the server */
  get loginError(): Locator {
    return this.page.getByTestId('login-error');
  }
  get pageTitle(): Locator {
    return this.page.getByTestId('page-title');
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}

/** Toolshop contact (/contact) page object */
export class ContactPage {
  constructor(private page: Page, private route: (path: string) => string) {}

  async goto() {
    await this.page.goto(this.route('/contact'));
    await this.submit.waitFor({ state: 'visible' });
  }
  get submit(): Locator {
    return this.page.getByTestId('contact-submit');
  }
  /** All required-field error messages (first-name-error · last-name-error · email-error · subject-error · message-error) */
  get errors(): Locator {
    return this.page.locator('[data-test$="-error"]');
  }
}
