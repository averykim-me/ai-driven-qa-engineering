import fs from 'fs';
import path from 'path';

/**
 * Loads the ET material the agent is allowed to see (blind rule, guide §4.1-6):
 * the ET guide, the charters of one app and the app's user stories.
 * Never reads input/answer-keys, the TC CSVs, earlier results or the QA plan.
 */
const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const ET_DIR = path.join(ROOT, 'skills', 'exploratory-testing');
const SPECS = path.join(ROOT, 'input', 'specs');

export type EtApp = 'saucedemo' | 'toolshop' | 'realworld';

export const APP_INFO: Record<EtApp, { name: string; code: 'SD' | 'TS' | 'RW'; file: string }> = {
  saucedemo: { name: 'Sauce Demo', code: 'SD', file: 'SauceDemo' },
  toolshop: { name: 'Toolshop', code: 'TS', file: 'Toolshop' },
  realworld: { name: 'RealWorld', code: 'RW', file: 'RealWorld' },
};

export type Charter = {
  id: string;
  mission: string;
  scope: string;
  outOfScope: string;
  variants: string;
  timeboxMin: number;
  priority: string;
  stories: string;
  /** "### ET-XX-nn ..." section: test ideas, oracles, guardrails. */
  body: string;
};

const read = (file: string) => fs.readFileSync(file, 'utf-8').replace(/\r\n/g, '\n');

/** Text between a "## n." heading and the next "## " heading (or end). */
function section(text: string, heading: RegExp): string {
  const lines = text.split('\n');
  const start = lines.findIndex(line => heading.test(line));
  if (start < 0) throw new Error(`Section ${heading} not found`);
  const end = lines.findIndex((line, i) => i > start && /^## /.test(line));
  return lines.slice(start, end < 0 ? undefined : end).join('\n').replace(/\n---\s*$/, '').trim();
}

export function loadCharters(app: EtApp): { intro: string; charters: Charter[] } {
  const text = read(path.join(ET_DIR, 'charters', `ET-CHARTERS_${APP_INFO[app].file}.md`));
  const intro = text.split(/\n## 1\./)[0].trim();
  const table = section(text, /^## 2\. Charter table/);
  const bodies = section(text, /^## 3\. Charters/);
  const charters: Charter[] = [];
  for (const row of table.split('\n').filter(line => /^\| ET-[A-Z]{2}-\d+ /.test(line))) {
    const cells = row.split('|').slice(1, -1).map(cell => cell.trim());
    const [id, mission, scope, outOfScope, variants, timebox, priority, stories] = cells;
    const match = bodies.match(new RegExp(`### ${id} [\\s\\S]*?(?=\\n---\\n|\\n### ET-|$)`));
    if (!match) throw new Error(`Charter body for ${id} not found`);
    charters.push({ id, mission, scope, outOfScope, variants, timeboxMin: Number(timebox), priority, stories, body: match[0].trim() });
  }
  if (!charters.length) throw new Error(`No charters parsed for ${app}`);
  return { intro, charters };
}

export type GuidePart = 'targets' | 'evidence' | 'guardrails' | 'compare' | 'findings' | 'stop' | 'heuristics';
const ALL_PARTS: GuidePart[] = ['targets', 'evidence', 'guardrails', 'compare', 'findings', 'stop', 'heuristics'];

/**
 * Guide sections the agent needs during a session (guide §4.3 lists them):
 * targets (§1), evidence rules (§3.4), guardrails (§4), comparison rules (§5), finding format and severity (§6.1-6.3),
 * stop conditions (§7) and heuristics (§8). Session management, debrief and reporting are for the harness and the QA lead.
 */
export function loadGuideSummary(parts: GuidePart[] = ALL_PARTS): string {
  const guide = read(path.join(ET_DIR, 'ET-GUIDE_agent-exploratory-testing.md'));
  const evidence = guide.match(/### 3\.4 Evidence[\s\S]*?(?=\n### 3\.5)/)?.[0].trim();
  if (!evidence) throw new Error('Guide §3.4 not found');
  const all: Record<GuidePart, () => string> = {
    targets: () => section(guide, /^## 1\. Targets and variants/),
    evidence: () => evidence,
    guardrails: () => section(guide, /^## 4\. Guardrails/),
    compare: () => section(guide, /^## 5\. Comparing a variant/),
    findings: () => section(guide, /^## 6\. Finding records/).split(/\n### 6\.4/)[0].trim(),
    stop: () => section(guide, /^## 7\. Stop conditions/),
    heuristics: () => section(guide, /^## 8\. Heuristics and oracles/),
  };
  return ALL_PARTS.filter(part => parts.includes(part)).map(part => all[part]()).join('\n\n');
}

export function loadStories(app: EtApp): string {
  return read(path.join(SPECS, `${APP_INFO[app].file}_USER_STORIES.md`)).trim();
}
