import fs from 'fs';
import path from 'path';
import { test, expect } from '../fixtures/base.fixture';
import { loadTestCases } from '../utils/tc-csv';
import { SAUCEDEMO_PASSWORD, TOOLSHOP_CUSTOMER, runToolshopLogin } from '../utils/env';
import { runAgent } from './agent-runner';

/**
 * Agent execution of the manual TCs - the counterpart of the scripted specs.
 * Each row of the TC CSV becomes one test: the agent gets the TC text and drives the browser itself.
 * Projects (account · build · implementation) are the same as in the scripted run, so the two
 * result matrices can be compared cell by cell.
 *
 * Run: AGENT_SUITE=saucedemo|toolshop|realworld npx playwright test --config=playwright.config.agent.ts
 */
type Suite = { csv: string; prefix: string; common: number[]; optIn: number[] };
const SUITES: Record<string, Suite> = {
  // common: account-independent TCs, run on the baseline account only (same rule as the scripted suite).
  saucedemo: { csv: 'TC_Web_SauceDemo_M1.csv', prefix: 'SD', common: [2, 3, 4], optIn: [] },
  // optIn: needs the shared public account, runs only when TOOLSHOP_LOGIN=1.
  toolshop: { csv: 'TC_Web_Toolshop_M1.csv', prefix: 'TS', common: [], optIn: [12] },
  realworld: { csv: 'TC_Web_RealWorld_M1.csv', prefix: 'RW', common: [], optIn: [] },
};
const suiteName = process.env.AGENT_SUITE || 'saucedemo';
const suite = SUITES[suiteName];
if (!suite) throw new Error(`AGENT_SUITE must be one of ${Object.keys(SUITES).join(', ')}`);

const TRANSCRIPTS = path.resolve(__dirname, '..', '..', 'results', 'agent-transcripts', suiteName);

for (const row of loadTestCases(suite.csv)) {
  const id = `${suite.prefix}-${row.no}`;
  const title = [row.depth1, row.depth2, row.depth3].filter(Boolean).join(' > ');
  const tag = suite.common.includes(row.no) ? ' @common' : '';

  test(`${id}: ${title}${tag}`, async ({ page, baseURL, sauceUser, hashRouting }, testInfo) => {
    test.skip(suite.optIn.includes(row.no) && !runToolshopLogin, 'Runs only when TOOLSHOP_LOGIN=1 — avoids locking the shared account');
    const origin = baseURL!;
    let { precondition, steps } = row;
    const environment = [`Site under test: ${origin}`];

    if (suiteName === 'saucedemo') {
      environment.push(`Account for this run: ${sauceUser} (password ${SAUCEDEMO_PASSWORD}).`);
      if (!tag) {
        // The TC text names the baseline account; this project executes it with its own account.
        precondition = precondition.replaceAll('standard_user', sauceUser);
        steps = steps.replaceAll('standard_user', sauceUser);
      }
    }
    if (suiteName === 'toolshop') {
      if (hashRouting) environment.push('Addresses in this build have the form /#/path (e.g. /#/contact).');
      if (suite.optIn.includes(row.no)) environment.push(`Public customer account: ${TOOLSHOP_CUSTOMER.email} (password ${TOOLSHOP_CUSTOMER.password}).`);
    }

    await page.goto(hashRouting ? '/#/' : '/');
    const result = await runAgent(page, origin, { id, title, precondition, steps, expected: row.expected }, environment.join('\n'));

    const { transcript, ...summary } = result;
    testInfo.annotations.push({ type: 'agent', description: JSON.stringify(summary) });
    const dir = path.join(TRANSCRIPTS, testInfo.project.name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify({ id, title, ...summary, transcript }, null, 2));

    if (result.verdict === 'BLOCKED') throw new Error(`AGENT BLOCKED: ${result.reason}`);
    expect(result.verdict, `Agent verdict: ${result.reason}`).toBe('PASS');
  });
}
