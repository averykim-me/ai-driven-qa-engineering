import { test, expect } from '../../fixtures/base.fixture';
import { LoginPage, ContactPage } from '../../pages/toolshop/forms.page';
import { TOOLSHOP_CUSTOMER, runToolshopLogin } from '../../utils/env';

/**
 * Login · contact forms (TS-9 ~ 12)
 * Basis: input/specs/Toolshop_USER_STORIES.md US-TS-5, US-TS-6
 *
 * Caution: the hosted demo's public account locks after repeated wrong passwords (it is shared by everyone).
 *  - The login-failure TC (TS-10) uses an unregistered address. Never send a wrong password to the public account.
 *  - The login-success TC (TS-12) runs only when TOOLSHOP_LOGIN=1 (a self-hosted Docker environment is recommended).
 */
test.describe('Login', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page, route }) => {
    login = new LoginPage(page, route);
    await login.goto();
  });

  test('TS-9: Logging in with empty email and password shows a required-field message for each', async () => {
    await login.submit.click();
    await expect.soft(login.emailError).toHaveText('Email is required');
    await expect.soft(login.passwordError).toHaveText('Password is required');
  });

  test('TS-10: Logging in with an unregistered account shows the failure message and does not log in', async ({ page }) => {
    await login.login('not-registered-qa-sample@example.com', 'Not-a-real-pass-1');
    await expect(login.loginError).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('TS-12: Logging in with the public customer account opens My account', async ({ page }) => {
    test.skip(!runToolshopLogin, 'Runs only when TOOLSHOP_LOGIN=1 — avoids locking the shared account');
    await login.login(TOOLSHOP_CUSTOMER.email, TOOLSHOP_CUSTOMER.password);
    await expect(page).toHaveURL(/\/account$/);
    await expect(login.pageTitle).toHaveText('My account');
  });
});

test.describe('Contact', () => {
  test('TS-11: Sending an empty contact form shows all 5 required-field messages', async ({ page, route }) => {
    const contact = new ContactPage(page, route);
    await contact.goto();
    await contact.submit.click();
    await expect(contact.errors).toHaveText([
      'First name is required',
      'Last name is required',
      'Email is required',
      'Subject is required',
      'Message is required',
    ]);
  });
});
