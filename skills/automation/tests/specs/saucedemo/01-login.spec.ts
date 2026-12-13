import { test, expect } from '../../fixtures/base.fixture';
import { LoginPage } from '../../pages/saucedemo/login.page';
import { InventoryPage } from '../../pages/saucedemo/inventory.page';

/**
 * Login · logout (SD-1 ~ 4, SD-12)
 * Basis: input/specs/SauceDemo_USER_STORIES.md US-SD-1, US-SD-6
 * @common marks account-independent TCs — they run only in the baseline (standard_user) project.
 */
test.describe('Login', () => {
  test('SD-1: Logging in with a valid account opens the product list', async ({ page, sauceUser }) => {
    const login = new LoginPage(page);
    await login.login(sauceUser);
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(new InventoryPage(page).items).toHaveCount(6);
  });

  test('SD-2: A locked-out account cannot log in and sees the locked-out message @common', async ({ page }) => {
    const login = new LoginPage(page);
    await login.login('locked_out_user');
    await expect(login.error).toContainText('Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('SD-3: Logging in with an empty username shows the required-field message @common', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.submit.click();
    await expect(login.error).toContainText('Username is required');
  });

  test('SD-4: A wrong password shows the mismatch message @common', async ({ page }) => {
    const login = new LoginPage(page);
    await login.login('standard_user', 'wrong_password');
    await expect(login.error).toContainText('Username and password do not match any user in this service');
  });

  test('SD-12: Logging out returns to the login page and blocks direct access to the product list', async ({ page, sauceUser }) => {
    const login = new LoginPage(page);
    await login.login(sauceUser);
    await new InventoryPage(page).logout();
    await expect(login.submit).toBeVisible();
    await page.goto('/inventory.html');
    await expect(login.error).toContainText("You can only access '/inventory.html' when you are logged in.");
  });
});
