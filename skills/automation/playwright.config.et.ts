import { defineConfig } from '@playwright/test';
import type { Options } from './tests/fixtures/base.fixture';
import { REALWORLD, SAUCEDEMO_URL, SAUCEDEMO_USERS, TOOLSHOP } from './tests/utils/env';

/**
 * Agent exploratory sessions (tests/agent/et.spec.ts) — one test per charter x variant (project).
 * Run: npm run et:saucedemo -- --project=problem_user -g "ET-SD-01"   (needs Anthropic credentials)
 * Results: results/et-<app>.json, results/et-transcripts/<app>/, ../results/et-<app>_result.md
 */
const suite = process.env.AGENT_SUITE || 'saucedemo';

const projects = {
  // Baseline first: with one worker, a variant session usually finds the baseline notes already saved.
  saucedemo: SAUCEDEMO_USERS.map(user => ({ name: user, use: { baseURL: SAUCEDEMO_URL, sauceUser: user } })),
  toolshop: [
    { name: 'normal', use: { baseURL: TOOLSHOP.normal.baseURL, hashRouting: TOOLSHOP.normal.hashRouting } },
    { name: 'with-bugs', use: { baseURL: TOOLSHOP.withBugs.baseURL, hashRouting: TOOLSHOP.withBugs.hashRouting } },
  ],
  realworld: [
    { name: 'angular-demo', use: { baseURL: REALWORLD.angularDemo } },
    { name: 'bondar-academy', use: { baseURL: REALWORLD.bondar } },
  ],
}[suite];
if (!projects) throw new Error('AGENT_SUITE must be saucedemo, toolshop or realworld');

export default defineConfig<Options>({
  testDir: './tests/agent',
  testMatch: 'et.spec.ts',
  // Each test sets its own timeout from the charter time-box.
  timeout: 60 * 60_000,
  retries: 0,
  // Guide §4.1: one browser session per site at a time. Also keeps baseline-before-variant order and the result file consistent.
  workers: 1,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    testIdAttribute: 'data-test',
    viewport: { width: 1280, height: 720 },
    screenshot: 'off',
  },
  projects,
});
