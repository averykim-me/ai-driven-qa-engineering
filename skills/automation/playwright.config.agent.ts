import { defineConfig } from '@playwright/test';
import type { Options } from './tests/fixtures/base.fixture';
import { REALWORLD, SAUCEDEMO_URL, SAUCEDEMO_USERS, TOOLSHOP } from './tests/utils/env';

/**
 * Agent run — an LLM agent executes the TC CSVs by driving the browser itself (tests/agent).
 * Projects are the same as in the scripted configs, so results line up cell by cell.
 * Run: npm run agent:saucedemo | agent:toolshop | agent:realworld   (needs ANTHROPIC_API_KEY)
 */
const suite = process.env.AGENT_SUITE || 'saucedemo';

const projects = {
  saucedemo: SAUCEDEMO_USERS.map(user => ({
    name: user,
    use: { baseURL: SAUCEDEMO_URL, sauceUser: user },
    grepInvert: user === 'standard_user' ? undefined : /@common/,
  })),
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
  testMatch: 'agent.spec.ts',
  // One TC is a whole agent conversation, so the limit is generous.
  timeout: 300_000,
  // No retries: the agent's first verdict is the measurement.
  retries: 0,
  workers: 2,
  reporter: [['list'], ['./reporters/tc-result-reporter.ts', { suite: `agent-${suite}` }]],
  use: {
    // RealWorld has no test ids; the agent is expected to use roles and text there.
    testIdAttribute: 'data-test',
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
  },
  projects,
});
