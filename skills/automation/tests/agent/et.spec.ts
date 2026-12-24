import { test } from '../fixtures/base.fixture';
import type { Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { REALWORLD, SAUCEDEMO_PASSWORD, TOOLSHOP, TOOLSHOP_CUSTOMER } from '../utils/env';
import { APP_INFO, loadCharters, loadGuideSummary, loadStories, type Charter, type EtApp } from './et-charters';
import { ET_TRANSCRIPTS, findingIds, latest, loadStore, nextRun, referenceNotes, saveSession, type StoredSession } from './et-report';
import { runSession as runSessionSdk } from './et-runner';
import { runSessionCli } from './et-runner-cli';

/**
 * Agent exploratory sessions — one test per charter x variant (project).
 * Before a variant session, the latest baseline session of the same charter is loaded and its notes are
 * given to the agent as the comparison reference (guide §3.1). If there is none, the baseline session runs first in the same test.
 *
 * Run:  npm run et:saucedemo -- --project=problem_user -g "ET-SD-01"
 *       npm run et:toolshop -- -g "\[P1\]"              (P1 charters only)
 *       npm run et:adhoc:saucedemo -- --project=error_user   (ad-hoc control session, no charter)
 * Settings: ET_DRIVER=cli (run the model through the Claude Code CLI login, no API key),
 *           ET_BASELINE=rerun (run the baseline again even if one exists), ET_IMAGES=layout|all|none (default layout),
 *           ET_ADHOC_MIN (ad-hoc time-box, default 20), plus the runner settings in et-runner.ts.
 */
const app = (process.env.AGENT_SUITE || 'saucedemo') as EtApp;
if (!APP_INFO[app]) throw new Error('AGENT_SUITE must be saucedemo, toolshop or realworld');
const runSession = process.env.ET_DRIVER === 'cli' ? runSessionCli : runSessionSdk;
const adhoc = process.env.ET_MODE === 'adhoc';
const info = APP_INFO[app];

/** Baseline project per app. RealWorld has none: the other implementation is the reference. */
const BASELINE: Record<EtApp, string | null> = { saucedemo: 'standard_user', toolshop: 'normal', realworld: null };
const ORIGINS: Record<string, string> = {
  normal: TOOLSHOP.normal.baseURL,
  'with-bugs': TOOLSHOP.withBugs.baseURL,
  'angular-demo': REALWORLD.angularDemo,
  'bondar-academy': REALWORLD.bondar,
};
/** Charters that need the Toolshop shared account (ET-TS-02 sign-in step, ET-TS-05 read-only account pages). */
const SHARED_LOGIN = ['ET-TS-02', 'ET-TS-05'];
/** Charters whose screenshots are shown to the model (layout and visual). */
const LAYOUT = ['ET-SD-07', 'ET-TS-07', 'ET-RW-04'];
const IMAGES = process.env.ET_IMAGES || 'layout';
const EVIDENCE = path.resolve(__dirname, '..', '..', '..', 'exploratory-testing', 'results');

const SYSTEM_HEAD = `You are a QA tester running one exploratory test session on a public demo web application, using browser tools.
The guide excerpt and the user stories below are your rules and your test basis. The session briefing (charter, variant, reference notes) comes in the first message.

How to work:
- The browser is already open on the site under test. Take a snapshot first.
- Follow the charter's mission and test ideas in a sensible order, then follow anything that looks off. Stay inside the charter's scope.
- Compare with the reference notes and, where allowed, with the baseline itself. Use the same path and inputs on both sides and write values down exactly.
- Read values from the page (read, snapshot) instead of assuming. Single-page apps load data after the first paint: wait and read again before judging.
- Check console_errors at important steps, even when the page looks fine.
- When a finding is confirmed, take a screenshot, then call log_finding right away. One finding per behaviour; reproduce it once if cheap.
- You only propose classification and severity; a human QA decides.
- A "[session clock]" line follows each tool result. When told to wrap up, finish the current idea and call end_session.
- Guardrails always win over test ideas. The harness blocks some actions; when that happens, record "stopped before: <action>" and move on.

`;
const ADHOC_HEAD = `You are a QA tester running a short ad-hoc test session on a public demo web application, using browser tools.
There is no charter and no requirements document: use your own judgement of how a working shop or blog should behave.
Take a snapshot first, try whatever seems most likely to break, and log each problem with log_finding (screenshot first). Finish with end_session.
A "[session clock]" line follows each tool result. Guardrails always win; the harness blocks some actions.

`;

let cachedSystem: string | null = null;
const systemPrompt = () => {
  if (cachedSystem) return cachedSystem;
  // Ad-hoc control sessions get only the rules and the site (no stories, no comparison method, no heuristics).
  cachedSystem = adhoc
    ? `${ADHOC_HEAD}# Rules (excerpt from the ET guide)\n\n${loadGuideSummary(['evidence', 'guardrails', 'findings', 'stop'])}`
    : `${SYSTEM_HEAD}# ET guide (excerpt)\n\n${loadGuideSummary()}\n\n# User stories (test basis)\n\n${loadStories(app)}`;
  return cachedSystem;
};

function environment(variant: string, charter: string, origin: string): string[] {
  const lines = [`Site under test: ${origin}`];
  if (app === 'saucedemo') {
    lines.push(`Account for this session: ${variant} (password ${SAUCEDEMO_PASSWORD}). Baseline account: standard_user (same password); you may log in as it for a side-by-side check.`);
    if (charter === 'ET-SD-04') lines.push('This charter also covers locked_out_user (same password), for the login refusal only.');
  }
  if (app === 'toolshop') {
    if (variant === 'with-bugs') lines.push(`Addresses in this build have the form /#/path (e.g. /#/contact). Baseline (normal build): ${TOOLSHOP.normal.baseURL} — you may open it for a side-by-side check.`);
    if (SHARED_LOGIN.includes(charter))
      lines.push(`Shared public customer account: ${TOOLSHOP_CUSTOMER.email} / ${TOOLSHOP_CUSTOMER.password}. Paste exactly, log in at most once; if the login fails, stop all logged-in work (guide §7). Empty the cart at the end.`);
    else lines.push('The shared customer account is not needed in this charter and is blocked. For login failure checks use an unregistered address such as qa-unregistered@example.com with the password welcome01.');
  }
  if (app === 'realworld') {
    const other = variant === 'angular-demo' ? REALWORLD.bondar : REALWORLD.angularDemo;
    lines.push(`Implementation: ${variant}. The other implementation of the same spec is ${other}; you may open it to compare. Stay logged out.`);
  }
  return lines;
}

function briefing(charter: Charter | null, variant: string, baseline: string | null, env: string[], reference: string | null, timeboxMin: number) {
  const parts = [`Session briefing\n\nEnvironment\n${env.join('\n')}`];
  parts.push(`Variant: ${variant}${baseline ? ` · baseline: ${baseline}${baseline === variant ? ' (this IS the baseline session: record reference values carefully for later variant sessions; differences from the story are spec questions)' : ''}` : ' · no baseline build: the story, self-consistency and the other implementation are the oracle'}`);
  parts.push(`Time-box: ${timeboxMin} min.`);
  if (charter) {
    const { intro } = loadCharters(app);
    parts.push(`Charter file introduction\n${intro}`);
    parts.push(
      `Charter ${charter.id} (${charter.priority})\nMission: ${charter.mission}\nScope: ${charter.scope}\nOut of scope: ${charter.outOfScope}\nRelated stories: ${charter.stories}\n\n${charter.body}`,
    );
  }
  parts.push(reference ? `Reference notes from an earlier session of the same charter\n${reference}` : 'Reference notes: none.');
  return parts.join('\n\n');
}

const usable = (s: StoredSession | undefined) => (s && !s.stopReason.startsWith('BLOCKED') ? s : undefined);

async function runOne(page: Page, browserVersion: string, charter: Charter | null, variant: string, origin: string, reference: StoredSession | undefined) {
  const id = charter?.id ?? `AH-${info.code}`;
  const timeboxMin = charter?.timeboxMin ?? Number(process.env.ET_ADHOC_MIN || 20);
  const store = loadStore(app);
  const run = nextRun(store, id, variant);
  const sessionId = `${id}-${variant}-${String(run).padStart(2, '0')}`;
  const baseline = BASELINE[app];
  const env = environment(variant, id, origin);
  const viewport = page.viewportSize();
  const environmentText = `Chromium ${browserVersion} (headless) · viewport ${viewport?.width}x${viewport?.height} · ${process.platform} · locale ${Intl.DateTimeFormat().resolvedOptions().locale} · TZ ${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
  const otherOrigins = app === 'toolshop' ? [TOOLSHOP.normal.baseURL] : app === 'realworld' ? [REALWORLD.angularDemo, REALWORLD.bondar] : [];

  const system = systemPrompt();
  const brief = briefing(charter, variant, baseline, env, adhoc || !reference ? null : referenceNotes(reference), timeboxMin);
  // Exactly what the agent was given, for auditing the blind rule.
  fs.mkdirSync(ET_TRANSCRIPTS(app), { recursive: true });
  fs.writeFileSync(path.join(ET_TRANSCRIPTS(app), `${sessionId}.prompt.md`), `<!-- system -->\n${system}\n\n<!-- first user message -->\n${brief}\n`);

  await page.goto(origin);
  const startedAt = new Date().toISOString();
  const result = await runSession(page, origin, {
    sessionId,
    timeboxMin,
    system,
    briefing: brief,
    findingIds: findingIds(store, id, startedAt),
    guard: {
      app,
      sharedAccount: app === 'toolshop' ? { ...TOOLSHOP_CUSTOMER, allowed: SHARED_LOGIN.includes(id) } : undefined,
      otherOrigins,
      evidenceDir: path.join(EVIDENCE, `evidence_${app}_${startedAt.slice(0, 10).replace(/-/g, '')}`),
      evidencePrefix: sessionId,
      imagesToModel: IMAGES === 'all' || (IMAGES === 'layout' && LAYOUT.includes(id)),
    },
  });
  const { transcript, ...summary } = result;
  const stored: StoredSession = {
    ...summary,
    charter: id,
    mission: charter?.mission ?? 'Ad-hoc session (no charter)',
    priority: charter?.priority.split(' ')[0].replace(/\*/g, '') ?? '-',
    variant,
    baseline: baseline ?? 'none (other implementation)',
    referenceSession: adhoc ? null : reference?.sessionId ?? null,
    run,
    startedAt,
    environment: environmentText,
  };
  // A session that never reached the model (no credentials, API error) is not a measurement: not stored.
  if (!result.stopReason.startsWith('BLOCKED')) saveSession(app, stored, transcript);
  return stored;
}

if (adhoc) {
  test(`AH-${info.code}: ad-hoc session`, async ({ page, browserName, browser }, testInfo) => {
    test.setTimeout(Number(process.env.ET_ADHOC_MIN || 20) * 60_000 * 1.5 + 120_000);
    const variant = testInfo.project.name;
    const result = await runOne(page, `${browserName} ${browser.version()}`, null, variant, ORIGINS[variant] ?? testInfo.project.use.baseURL!, undefined);
    testInfo.annotations.push({ type: 'et', description: `${result.sessionId}: ${result.status}, ${result.findings.length} findings, ${result.stopReason}` });
    if (result.stopReason.startsWith('BLOCKED')) throw new Error(result.stopReason);
  });
} else {
  for (const charter of loadCharters(app).charters) {
    const priority = charter.priority.split(' ')[0].replace(/\*/g, '');
    test(`${charter.id} [${priority}]: ${charter.mission.replace(/\*\*/g, '')}`, async ({ page, browser, browserName }, testInfo) => {
      const variant = testInfo.project.name;
      const origin = ORIGINS[variant] ?? testInfo.project.use.baseURL!;
      const baseline = BASELINE[app];
      const version = `${browserName} ${browser.version()}`;
      let reference: StoredSession | undefined;
      const needsBaselineRun = baseline !== null && baseline !== variant && (process.env.ET_BASELINE === 'rerun' || !usable(latest(loadStore(app), charter.id, baseline)));
      test.setTimeout(charter.timeboxMin * (needsBaselineRun ? 2 : 1) * 60_000 * 1.5 + 180_000);

      if (baseline && baseline !== variant) {
        if (needsBaselineRun) {
          // Fresh context for the baseline pass; the variant session gets its own page afterwards.
          const context = await browser.newContext({ viewport: page.viewportSize() ?? undefined, baseURL: undefined });
          const basePage = await context.newPage();
          const baseOrigin = ORIGINS[baseline] ?? (app === 'saucedemo' ? testInfo.project.use.baseURL! : origin);
          reference = await runOne(basePage, version, charter, baseline, baseOrigin, undefined);
          await context.close();
          if (reference.stopReason.startsWith('BLOCKED')) throw new Error(`Baseline session: ${reference.stopReason}`);
        } else reference = usable(latest(loadStore(app), charter.id, baseline));
      }
      if (baseline === null) {
        // RealWorld: the other implementation's latest session of this charter, if any.
        const other = variant === 'angular-demo' ? 'bondar-academy' : 'angular-demo';
        reference = usable(latest(loadStore(app), charter.id, other));
      }

      const result = await runOne(page, version, charter, variant, origin, reference);
      testInfo.annotations.push({ type: 'et', description: `${result.sessionId}: ${result.status}, ${result.findings.length} findings, ${result.turns} turns, $${result.estimatedCostUsd ?? '?'} — ${result.stopReason}` });
      if (result.stopReason.startsWith('BLOCKED')) throw new Error(result.stopReason);
    });
  }
}
