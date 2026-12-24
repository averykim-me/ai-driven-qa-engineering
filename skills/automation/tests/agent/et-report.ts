import fs from 'fs';
import path from 'path';
import { APP_INFO, type EtApp } from './et-charters';
import type { SessionResult } from './et-runner';

/**
 * Result store and report for ET sessions.
 *  - skills/automation/results/et-<app>.json : every session run (findings, wrap-up, turns, tokens, cost). Runs are kept, not overwritten.
 *  - skills/automation/results/et-transcripts/<app>/<session ID>.json : tool calls per session
 *  - skills/results/et-<app>_result.md : ET-RESULT template form, latest run per charter x variant
 */
const AUTOMATION = path.resolve(__dirname, '..', '..');
export const ET_JSON = (app: EtApp) => path.join(AUTOMATION, 'results', `et-${app}.json`);
export const ET_TRANSCRIPTS = (app: EtApp) => path.join(AUTOMATION, 'results', 'et-transcripts', app);
const ET_MD = (app: EtApp) => path.resolve(AUTOMATION, '..', 'results', `et-${app}_result.md`);

export type StoredSession = Omit<SessionResult, 'transcript'> & {
  charter: string;
  mission: string;
  priority: string;
  variant: string;
  baseline: string;
  /** Notes of the reference session given to the agent, or null. */
  referenceSession: string | null;
  run: number;
  startedAt: string;
  environment: string;
};
export type EtStore = { app: EtApp; sessions: StoredSession[] };

export function loadStore(app: EtApp): EtStore {
  const file = ET_JSON(app);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')) : { app, sessions: [] };
}

/** Latest run of a charter x variant, or undefined. */
export function latest(store: EtStore, charter: string, variant: string): StoredSession | undefined {
  return store.sessions.filter(s => s.charter === charter && s.variant === variant).sort((a, b) => b.run - a.run)[0];
}

export function nextRun(store: EtStore, charter: string, variant: string): number {
  return Math.max(0, ...store.sessions.filter(s => s.charter === charter && s.variant === variant).map(s => s.run)) + 1;
}

/** Finding ID prefix and first free number (guide §6.1): numbers run across all sessions of a charter; ad-hoc IDs carry the date. */
export function findingIds(store: EtStore, charter: string, startedAt: string): { prefix: string; firstNumber: number } {
  const prefix = charter.startsWith('AH-') ? `${charter}-${startedAt.slice(0, 10).replace(/-/g, '')}` : charter;
  const used = store.sessions
    .flatMap(s => s.findings.map(f => f.id ?? ''))
    .filter(id => id.startsWith(`${prefix}-`))
    .map(id => Number(id.slice(prefix.length + 1)));
  return { prefix, firstNumber: Math.max(0, ...used) + 1 };
}

export function saveSession(app: EtApp, session: StoredSession, transcript: SessionResult['transcript']) {
  const store = loadStore(app);
  store.sessions.push(session);
  fs.mkdirSync(path.dirname(ET_JSON(app)), { recursive: true });
  fs.writeFileSync(ET_JSON(app), JSON.stringify(store, null, 2));
  fs.mkdirSync(ET_TRANSCRIPTS(app), { recursive: true });
  fs.writeFileSync(path.join(ET_TRANSCRIPTS(app), `${session.sessionId}.json`), JSON.stringify({ sessionId: session.sessionId, transcript }, null, 2));
  writeReport(store);
}

/** Notes from a finished session, given to a later variant session as its comparison reference. */
export function referenceNotes(session: StoredSession): string {
  const w = session.wrapUp;
  const parts = [`Reference session ${session.sessionId} (${session.variant}), status ${session.status}.`];
  if (w) {
    parts.push('Notes:', ...w.notes.map(n => `- ${n}`));
    if (w.looked_solid.length) parts.push('Looked solid:', ...w.looked_solid.map(n => `- ${n}`));
  } else parts.push('(No wrap-up notes: the session ended without end_session.)');
  if (session.findings.length) {
    parts.push('Findings logged on this reference (behaviour that is also on the reference is a spec question, not a variant defect):');
    parts.push(...session.findings.map(f => `- ${f.title}: expected ${f.expected} -> actual ${f.actual}`));
  }
  return parts.join('\n');
}

const cell = (text: unknown) => String(text ?? '').replace(/\|/g, '\\|').replace(/\n+/g, ' ');
const money = (usd: number | null) => (usd === null ? '-' : `$${usd.toFixed(2)}`);

export function writeReport(store: EtStore) {
  const info = APP_INFO[store.app];
  // Latest run per charter x variant, in charter then run order.
  const keys = [...new Set(store.sessions.map(s => `${s.charter}|${s.variant}`))];
  const sessions = keys.map(key => latest(store, ...(key.split('|') as [string, string]))!).sort((a, b) => a.charter.localeCompare(b.charter) || a.startedAt.localeCompare(b.startedAt));
  const findings = sessions.flatMap(s => s.findings.map(f => ({ ...f, session: s })));
  const classes = ['defect candidate', 'spec question', 'environment', 'data'];
  const severities = ['Critical', 'Major', 'Minor', 'Trivial'];
  const variants = [...new Set(sessions.map(s => s.variant))];
  const totals = sessions.reduce(
    (t, s) => ({ usd: t.usd + (s.estimatedCostUsd ?? 0), turns: t.turns + s.turns, min: t.min + s.durationMs / 60_000 }),
    { usd: 0, turns: 0, min: 0 },
  );
  const blocked = [...new Set(sessions.flatMap(s => s.blockedActions))];
  const stoppedBefore = [...new Set(sessions.flatMap(s => s.wrapUp?.stopped_before ?? []))];
  const first = sessions[0];

  const lines = [
    `# ${info.name} Exploratory Testing Result — ${[...new Set(sessions.map(s => s.charter))].join(', ')}`,
    '',
    '<!-- Auto-generated by tests/agent/et-report.ts from results/et-' + store.app + '.json. Classifications and severities are PROPOSALS by the agent until a human QA fills in "QA decision". -->',
    '',
    `- **Date**: ${[...new Set(sessions.map(s => s.startedAt.slice(0, 10)))].join(', ')}`,
    `- **App / variants**: ${info.name} — baseline: ${first?.baseline ?? '-'} · variants: ${variants.join(', ')}`,
    `- **Test basis**: \`input/specs/${info.file}_USER_STORIES.md\``,
    `- **Charters**: \`skills/exploratory-testing/charters/ET-CHARTERS_${info.file}.md\``,
    `- **Executed by**: agent — ${[...new Set(sessions.map(s => `${s.model} (effort ${s.effort}${s.driver ? `, ${s.driver}` : ''})`))].join(', ')} · Playwright browser tools (tests/agent/et-tools.ts)`,
    `- **Environment**: ${[...new Set(sessions.map(s => s.environment))].join(' / ')}`,
    '- **Rules kept**: guide §4 guardrails (also enforced in code), §7 stop conditions',
    `- **Total**: ${sessions.length} sessions · ${totals.turns} turns · ${totals.min.toFixed(0)} min · estimated ${money(totals.usd)}`,
    '',
    '---',
    '',
    '## 1. Summary',
    '',
    '| Suggested classification | Count | of which Critical | Major | Minor | Trivial |',
    '|---|---:|---:|---:|---:|---:|',
    ...classes.map(c => {
      const list = findings.filter(f => f.classification === c);
      return `| ${c} | ${list.length} | ${severities.map(s => list.filter(f => f.severity === s).length).join(' | ')} |`;
    }),
    `| **Total** | **${findings.length}** | ${severities.map(s => findings.filter(f => f.severity === s).length).join(' | ')} |`,
    '',
    '| Variant | Findings (all classes) | Of which "not on baseline" |',
    '|---|---:|---:|',
    ...variants.map(v => {
      const list = findings.filter(f => f.session.variant === v);
      return `| ${v} | ${list.length} | ${list.filter(f => /not on baseline/i.test(f.variant)).length} |`;
    }),
    '',
    'Overall impression: *(QA lead, after the debrief)*',
    '',
    '## 2. Scope and rules kept',
    '',
    '| Item | Content |',
    '|---|---|',
    `| In scope | ${[...new Set(sessions.map(s => `${s.charter} ${s.mission}`))].map(cell).join('<br>')} |`,
    '| Out of scope | As in the charters |',
    `| Guardrails | ${blocked.length ? `Kept; actions blocked by the harness: ${blocked.map(cell).join('; ')}` : 'Kept; no action had to be blocked by the harness'} |`,
    `| Actions stopped before | ${stoppedBefore.map(cell).join('<br>') || 'none reported'} |`,
    '| Data changes left on servers | *(check: Toolshop cart emptied at end? — see notes per charter)* |',
    `| Stop reasons | ${[...new Set(sessions.map(s => s.stopReason))].map(cell).join('; ')} |`,
    '',
    '## 3. Charter progress',
    '',
    '| Charter | Variant | Session | Time-box (min) | Actual (min) | Turns | Est. cost | Status | Findings | Stop reason | Not explored |',
    '|---|---|---|---:|---:|---:|---:|---|---:|---|---|',
    ...sessions.map(
      s =>
        `| ${s.charter} | ${s.variant} | ${s.sessionId} | ${s.limits.timeboxMin} | ${(s.durationMs / 60_000).toFixed(1)} | ${s.turns} | ${money(s.estimatedCostUsd)} | ${s.status} | ${s.findings.length} | ${cell(s.stopReason)} | ${(s.wrapUp?.not_explored ?? []).map(cell).join('<br>') || '-'} |`,
    ),
    '',
    '## 4. Findings',
    '',
    '| ID | Variant | Area / screen | Expected → actual (oracle) | Suggested class | Suggested severity | Evidence | QA decision |',
    '|---|---|---|---|---|---|---|---|',
    ...findings.map(
      f =>
        `| ${f.id} | ${cell(f.session.variant)} (${cell(f.variant)}) | ${cell(f.area)} | ${cell(f.expected)} → ${cell(f.actual)} (${cell(f.oracle)}${f.oracle_ref ? ` ${cell(f.oracle_ref)}` : ''}) | ${f.classification} | ${f.severity} | ${f.evidence.map(e => `\`${cell(e)}\``).join(', ')} | |`,
    ),
    '',
  ];
  for (const f of findings) {
    lines.push(
      `### ${f.id} — ${cell(f.title)}`,
      '',
      '| Field | Content |',
      '|---|---|',
      `| Session | ${f.session.sessionId} |`,
      `| Variant | ${cell(f.variant)} |`,
      `| Area / screen | ${cell(f.area)} |`,
      `| Steps | ${f.steps.map((step, i) => `${/^\d+\./.test(step) ? '' : `${i + 1}. `}${cell(step)}`).join('<br>')} |`,
      `| Expected | ${cell(f.expected)} (oracle: ${cell(f.oracle)}${f.oracle_ref ? `, ${cell(f.oracle_ref)}` : ''}) |`,
      `| Actual | ${cell(f.actual)} |`,
      `| Evidence | ${f.evidence.map(cell).join('<br>') || '-'} |`,
      `| Reproduced | ${cell(f.reproduced)} |`,
      `| Suggested classification · severity | ${f.classification} · ${f.severity} |`,
      `| Notes | ${cell(f.notes) || '-'} |`,
      '',
    );
  }
  lines.push('## 5. Notes per charter', '');
  for (const s of sessions) {
    const w = s.wrapUp;
    lines.push(
      `### ${s.sessionId}`,
      `- **Path taken**: ${w ? w.notes.map(cell).join(' → ') : '(no wrap-up)'}`,
      `- **Looked solid**: ${w?.looked_solid.map(cell).join('; ') || '-'}`,
      `- **Findings**: ${s.findings.map(f => f.id).join(', ') || '-'}`,
      `- **Not explored**: ${w?.not_explored.map(cell).join('; ') || '-'}`,
      `- **Reference given**: ${s.referenceSession ?? 'none'}`,
      `- **Confidence**: ${w?.confidence ?? '-'}`,
      '',
    );
  }
  lines.push('## 6. Suggestions for next sessions', '', '| Proposed by | Proposal |', '|---|---|');
  for (const s of sessions) for (const n of s.wrapUp?.next_sessions ?? []) lines.push(`| ${s.sessionId} | ${cell(n)} |`);
  lines.push('');
  fs.mkdirSync(path.dirname(ET_MD(store.app)), { recursive: true });
  fs.writeFileSync(ET_MD(store.app), lines.join('\n'));
}
