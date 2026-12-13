import { test, expect } from '@playwright/test';
import { ConduitPage } from '../../pages/realworld/conduit.page';

/**
 * Guest user — feed · tags · article · login failure · access restriction (RW-1 ~ 7)
 * Basis: input/specs/RealWorld_USER_STORIES.md
 * No accounts are created (read-only TCs only, to leave no data on someone else's demo server).
 */
test.describe('Guest user', () => {
  let conduit: ConduitPage;

  test.beforeEach(async ({ page }) => {
    conduit = new ConduitPage(page);
  });

  test('RW-1: Home shows the Home · Sign in · Sign up menu and the Global Feed article list', async () => {
    await conduit.gotoHome();
    for (const name of ['Home', 'Sign in', 'Sign up']) await expect.soft(conduit.navLink(name)).toBeVisible();
    await expect.soft(conduit.feedTabs.filter({ hasText: 'Global Feed' })).toBeVisible();
    expect(await conduit.previews.count()).toBeGreaterThan(0);
  });

  test('RW-2: Clicking a popular tag selects the tab for that tag and lists only articles with the tag', async () => {
    await conduit.gotoHome();
    const tag = (await conduit.popularTags.first().innerText()).trim();
    await conduit.popularTags.first().click();
    await expect(conduit.activeFeedTab).toContainText(tag);
    await expect(conduit.previews.first()).toBeVisible();
    for (const preview of await conduit.previews.all()) await expect(preview.locator('.tag-list')).toContainText(tag);
  });

  test('RW-3: Clicking an article preview opens the article with the same title', async ({ page }) => {
    await conduit.gotoHome();
    const title = (await conduit.previewTitles.first().innerText()).trim();
    await conduit.previewTitles.first().click();
    await expect(page).toHaveURL(/\/article\//);
    await expect(conduit.articleTitle).toHaveText(title);
  });

  test('RW-4: A logged-out article page shows a sign-in hint instead of the comment box', async () => {
    await conduit.gotoHome();
    await conduit.previewTitles.first().click();
    await expect(conduit.commentSignInHint).toBeVisible();
  });

  test('RW-5: The Sign in button is disabled while the login form is empty', async () => {
    await conduit.gotoLogin();
    await expect(conduit.signInButton).toBeDisabled();
  });

  test('RW-6: Logging in with an unregistered account shows an error and stays on the login page', async ({ page }) => {
    await conduit.gotoLogin();
    await conduit.email.fill('not-registered-qa-sample@example.com');
    await conduit.password.fill('Not-a-real-pass-1');
    await conduit.signInButton.click();
    await expect(conduit.errorMessages).toContainText(/invalid/i);
    await expect(page).toHaveURL(/\/login$/);
    await expect(conduit.navLink('Sign in')).toBeVisible();
  });

  test('RW-7: Opening the editor (/editor) directly while logged out does not show the editor', async ({ page }) => {
    await page.goto('/editor');
    // Implementations redirect to different places (login page or home) — the spec leaves it open, so only "not the editor" is checked.
    await expect(page).not.toHaveURL(/\/editor/);
    await expect(page.getByPlaceholder('Article Title')).toHaveCount(0);
  });
});
