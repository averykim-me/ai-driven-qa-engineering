import { Page, Locator, expect } from '@playwright/test';

/**
 * RealWorld (Conduit) page object — home · article · login.
 * Uses only the common markup (class names), roles and copy defined by the RealWorld spec, so it passes across implementations.
 * Implementation-specific attributes (formcontrolname, data-*, etc.) are not used.
 */
export class ConduitPage {
  constructor(private page: Page) {}

  // ── Home ──
  async gotoHome() {
    await this.page.goto('/');
    await expect(this.previews.first()).toBeVisible({ timeout: 20_000 });
  }
  navLink(name: string): Locator {
    return this.page.getByRole('navigation').getByRole('link', { name, exact: true });
  }
  get feedTabs(): Locator {
    return this.page.locator('.feed-toggle .nav-link');
  }
  get activeFeedTab(): Locator {
    return this.page.locator('.feed-toggle .nav-link.active');
  }
  get previews(): Locator {
    return this.page.locator('.article-preview');
  }
  get previewTitles(): Locator {
    return this.page.locator('.article-preview h1');
  }
  get popularTags(): Locator {
    return this.page.locator('.sidebar .tag-pill');
  }

  // ── Article ──
  get articleTitle(): Locator {
    return this.page.locator('.article-page h1').first();
  }
  /** Comment-area hint shown to logged-out users */
  get commentSignInHint(): Locator {
    return this.page.getByText(/Sign in\s+or\s+sign up\s+to add comments on this article/i);
  }

  // ── Login ──
  async gotoLogin() {
    await this.page.goto('/login');
    await expect(this.signInButton).toBeVisible();
  }
  get email(): Locator {
    return this.page.getByPlaceholder('Email');
  }
  get password(): Locator {
    return this.page.getByPlaceholder('Password');
  }
  get signInButton(): Locator {
    return this.page.getByRole('button', { name: 'Sign in' });
  }
  get errorMessages(): Locator {
    return this.page.locator('.error-messages');
  }
}
