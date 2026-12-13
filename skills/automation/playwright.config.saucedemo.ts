import { defineConfig } from '@playwright/test';
import type { Options } from './tests/fixtures/base.fixture';
import { SAUCEDEMO_URL, SAUCEDEMO_USERS } from './tests/utils/env';

/**
 * Stage 1 — Sauce Demo. Runs the same TCs as one project per account.
 * standard_user is the baseline (normal); the other accounts have defects the site planted on purpose.
 * Run: npm run test:saucedemo
 */
export default defineConfig<Options>({
  testDir: './tests/specs/saucedemo',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // One retry — a TC that passes on retry is recorded as "PASS(retry)".
  retries: 1,
  // Someone else's server (public demo), so keep concurrency low.
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }], ['./reporters/tc-result-reporter.ts', { suite: 'saucedemo' }]],
  use: {
    baseURL: SAUCEDEMO_URL,
    testIdAttribute: 'data-test',
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
  },
  projects: SAUCEDEMO_USERS.map(user => ({
    name: user,
    use: { sauceUser: user },
    // Account-independent TCs (@common: login errors etc.) run only on the baseline account.
    grepInvert: user === 'standard_user' ? undefined : /@common/,
  })),
});
