/**
 * Scores agent exploratory sessions (results/et-<suite>.json) against the defect answer key.
 * Called by `node tools/score.mjs <suite> --et`.
 *
 * Matching a finding to a defect is a judgement, so it is never automatic:
 *   1. This script keeps a match sheet: skills/results/et-<suite>_matches.csv, one row per finding (latest run per charter x variant).
 *      New findings are appended with keyword-overlap candidates (`candidates`); rows already there are never changed.
 *   2. A human fills in `decision` and `defect_ids` (semicolon-separated) for each row:
 *        match         the finding is one or more answer-key defects (put their IDs in defect_ids)
 *        new           a real problem not in the answer key -> add it to the key as `candidate` after review
 *        spec-question real behaviour that also exists on the baseline or that the story does not decide
 *        not-a-defect  wrong observation, expected behaviour or caused by the test itself
 *        out-of-scope  real but outside this project (third-party pages, shared data, environment)
 *      Rows with an empty decision are "pending" and are not counted anywhere. While a variant has pending rows, its results are
 *      shown as "not scored yet" (nothing decided) or "n so far" (partly decided), never as 0% or "not found".
 *      If AI makes the decision instead, start the note with "[AI <date>]"; the report then says so. Remove the mark after human review.
 *   3. Re-run the script; it writes skills/results/et-<suite>_detection.md.
 *
 * Metrics (confirmed defects only):
 *   detected          confirmed defects with at least one finding decided `match` on that variant
 *   ... of not-TC     same, restricted to defects no core TC covers (`tcs` empty in the key)
 *   ... of not-LLM-TC same, restricted to defects neither the human nor the LLM-generated TCs cover
 *   false alarms      findings logged on the baseline session + variant findings decided `not-a-defect`
 *                     (shown separately; the plan counts both)
 *   cost per detection  estimated session cost of the variant sessions (+ their baseline sessions) / detected
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));

/**
 * Defects the LLM-generated TCs cover on top of the core TCs.
 * Source: output/testcases/llm-generated/COMPARISON_LLM_vs_Core.md §2.1 (mapping made by an AI that saw the key; a human review is still open).
 */
const LLM_TC_EXTRA = ['P-03', 'E-02', 'E-06', 'T-14'];

const COLUMNS = ['finding_id', 'session', 'variant', 'title', 'classification', 'severity', 'candidates', 'decision', 'defect_ids', 'note'];
const DECISIONS = ['match', 'new', 'spec-question', 'not-a-defect', 'out-of-scope'];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (field += '"'), i++;
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') row.push(field), (field = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field), rows.push(row), (row = []), (field = '');
    } else field += c;
  }
  if (field || row.length) row.push(field), rows.push(row);
  const [header, ...body] = rows.filter(r => r.some(Boolean));
  return (body ?? []).map(r => Object.fromEntries(header.map((h, i) => [h.replace(/^﻿/, ''), r[i] ?? ''])));
}
const csvCell = value => {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const STOP = new Set('the a an and or of to in on for is are was be with not no as at by it its from this that than then when after shows shown page item items product products button'.split(' '));
const words = text =>
  new Set(
    String(text)
      .toLowerCase()
      .replace(/[^a-z0-9$.]+/g, ' ')
      .split(' ')
      .filter(w => w.length > 2 && !STOP.has(w)),
  );
/** Keyword-overlap candidates: a hint for the human, never a decision. */
function candidates(finding, defects) {
  const f = words([finding.title, finding.area, finding.expected, finding.actual].join(' '));
  return defects
    .map(d => {
      const k = words([d.title, d.area, d.expected, d.actual].join(' '));
      const shared = [...k].filter(w => f.has(w)).length;
      return { id: d.id, score: shared / Math.sqrt((k.size || 1) * (f.size || 1)) };
    })
    .filter(c => c.score >= 0.12)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(c => `${c.id} (${c.score.toFixed(2)})`)
    .join('; ');
}

export function scoreEt(suite, key) {
  const storeFile = path.resolve(here, '..', 'results', `et-${suite}.json`);
  if (!fs.existsSync(storeFile)) {
    console.error(`No ET results for ${suite}. Run npm run et:${suite} first.`);
    process.exit(1);
  }
  const store = JSON.parse(fs.readFileSync(storeFile, 'utf-8'));
  // Latest run per charter x variant (same rule as the ET result report).
  const latest = new Map();
  for (const s of store.sessions) {
    const k = `${s.charter}|${s.variant}`;
    if (!latest.has(k) || latest.get(k).run < s.run) latest.set(k, s);
  }
  const sessions = [...latest.values()];
  const findings = sessions.flatMap(s => s.findings.map(f => ({ ...f, session: s })));

  // 1. Match sheet: keep human decisions, append new findings.
  const sheetFile = path.resolve(here, '..', '..', 'results', `et-${suite}_matches.csv`);
  const sheet = fs.existsSync(sheetFile) ? parseCsv(fs.readFileSync(sheetFile, 'utf-8')) : [];
  const known = new Set(sheet.map(r => r.finding_id));
  let added = 0;
  for (const f of findings) {
    if (known.has(f.id)) continue;
    const variant = f.session.variant;
    sheet.push({
      finding_id: f.id,
      session: f.session.sessionId,
      variant,
      title: f.title,
      classification: f.classification,
      severity: f.severity,
      candidates: variant === key.baseline ? '(baseline session)' : candidates(f, key.variants[variant] ?? []),
      decision: '',
      defect_ids: '',
      note: '',
    });
    added++;
  }
  fs.mkdirSync(path.dirname(sheetFile), { recursive: true });
  fs.writeFileSync(sheetFile, '﻿' + [COLUMNS.join(','), ...sheet.map(r => COLUMNS.map(c => csvCell(r[c])).join(','))].join('\n') + '\n');

  // 2. Metrics from the decisions in the sheet.
  const current = new Set(findings.map(f => f.id));
  const rows = sheet.filter(r => current.has(r.finding_id));
  const bad = rows.filter(r => r.decision && !DECISIONS.includes(r.decision.trim()));
  const decided = rows.filter(r => DECISIONS.includes(r.decision.trim()));
  const pending = rows.length - decided.length;
  const aiDecided = decided.filter(r => r.note.startsWith('[AI ')).length;
  const sessionCost = s => s?.estimatedCostUsd ?? 0;
  const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '-');
  // 'none' = findings exist but none decided, 'partial' = some decided, 'done' = nothing pending
  const stateOf = rs => {
    const open = rs.filter(r => !DECISIONS.includes(r.decision.trim())).length;
    return !open ? 'done' : open === rs.length ? 'none' : 'partial';
  };
  const show = (state, value) => (state === 'none' ? 'not scored yet' : state === 'partial' ? `${value} so far` : `${value}`);
  const chartersRun = [...new Set(sessions.map(s => s.charter))].sort();

  const lines = [
    `# ${key.target} — exploratory session detection`,
    '',
    `- ET results: \`skills/automation/results/et-${suite}.json\` (latest run per charter x variant, ${sessions.length} sessions)`,
    `- Match sheet: \`skills/results/et-${suite}_matches.csv\` — **${decided.length} of ${rows.length} findings decided, ${pending} pending**${added ? ` (${added} new rows added this run)` : ''}`,
    aiDecided
      ? `- **${aiDecided} of ${decided.length} decisions were made by AI (Claude); human review is still open.** They are marked \`[AI date]\` in the \`note\` column.`
      : '- Only human decisions are counted. `candidates` in the sheet are keyword hints, not matches.',
    '- Auto-generated by `tools/score-et.mjs`. Do not edit by hand.',
    '',
    ...(pending
      ? [
          decided.length
            ? `> **Scoring in progress — not a final result.** ${pending} of ${rows.length} findings still wait for a human decision, so the numbers below can only go up.`
            : `> **Not scored yet — this is not a detection result.** The agent logged ${rows.length} findings, but no human has matched them to the answer key yet, so no detection rate can be given.`,
          '',
        ]
      : []),
    '## Summary (confirmed defects)',
    '',
    '| Variant | Charters run | Defects | Detected | of all | Not covered by core TCs | Detected there | Not covered by any TC | Detected there | Findings | Pending | False alarms (baseline + not-a-defect) | New (not in key) | Est. cost | Cost / detection |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|',
  ];
  const detail = [];
  const baselineFindings = rows.filter(r => r.variant === key.baseline).length;
  const totals = { defects: 0, detected: 0, noTc: 0, noTcDet: 0, noAny: 0, noAnyDet: 0 };

  for (const [variant, defects] of Object.entries(key.variants)) {
    const confirmed = defects.filter(d => d.status === 'confirmed');
    const vRows = decided.filter(r => r.variant === variant);
    const matched = new Set(vRows.filter(r => r.decision.trim() === 'match').flatMap(r => r.defect_ids.split(/[;,\s]+/).filter(Boolean)));
    const det = confirmed.filter(d => matched.has(d.id));
    const noTc = confirmed.filter(d => !d.tcs.length);
    const noAny = noTc.filter(d => !LLM_TC_EXTRA.includes(d.id));
    const vSessions = sessions.filter(s => s.variant === variant);
    const charters = new Set(vSessions.map(s => s.charter));
    const usd =
      vSessions.reduce((t, s) => t + sessionCost(s), 0) + sessions.filter(s => s.variant === key.baseline && charters.has(s.charter)).reduce((t, s) => t + sessionCost(s), 0);
    const notDefect = vRows.filter(r => r.decision.trim() === 'not-a-defect').length;
    const state = stateOf(rows.filter(r => r.variant === variant));
    const charterOf = id => sessions.find(s => s.sessionId === id)?.charter;
    const baseFa = rows.filter(r => r.variant === key.baseline && charters.has(charterOf(r.session))).length;
    const unknown = [...matched].filter(id => !defects.some(d => d.id === id));
    lines.push(
      `| ${variant} | ${charters.size} | ${confirmed.length} | ${show(state, det.length)} | ${show(state, pct(det.length, confirmed.length))} | ${noTc.length} | ${show(state, noTc.filter(d => matched.has(d.id)).length)} | ${noAny.length} | ${show(state, noAny.filter(d => matched.has(d.id)).length)} | ${rows.filter(r => r.variant === variant).length} | ${rows.filter(r => r.variant === variant && !DECISIONS.includes(r.decision.trim())).length} | ${baseFa} + ${show(state, notDefect)} | ${show(state, vRows.filter(r => r.decision.trim() === 'new').length)} | $${usd.toFixed(2)} | ${state === 'done' && det.length ? `$${(usd / det.length).toFixed(2)}` : '-'} |`,
    );
    totals.defects += confirmed.length;
    totals.detected += det.length;
    totals.noTc += noTc.length;
    totals.noTcDet += noTc.filter(d => matched.has(d.id)).length;
    totals.noAny += noAny.length;
    totals.noAnyDet += noAny.filter(d => matched.has(d.id)).length;
    detail.push(
      '',
      `## ${variant}`,
      '',
      ...(unknown.length ? [`- **Unknown defect IDs in the sheet**: ${unknown.join(', ')}`, ''] : []),
      '| ID | Area | Defect | Status | Core TCs | LLM TCs | ET |',
      '|---|---|---|---|---|:-:|:-:|',
      ...defects.map(d => {
        const by = vRows.filter(r => r.decision.trim() === 'match' && r.defect_ids.split(/[;,\s]+/).includes(d.id)).map(r => r.finding_id);
        const llm = d.tcs.length || LLM_TC_EXTRA.includes(d.id) ? 'yes' : '-';
        const ran = vSessions.length ? (by.length ? `detected (${by.join(', ')})` : state === 'none' ? 'not scored yet' : state === 'partial' ? 'no match so far' : 'not found') : 'not run';
        return `| ${d.id} | ${d.area} | ${d.title} | ${d.status} | ${d.tcs.join(', ') || '-'} | ${llm} | ${ran} |`;
      }),
    );
  }
  const all = stateOf(rows.filter(r => r.variant !== key.baseline));
  lines.push(
    `| **Total** | | **${totals.defects}** | **${show(all, totals.detected)}** | ${show(all, pct(totals.detected, totals.defects))} | ${totals.noTc} | ${show(all, totals.noTcDet)} | ${totals.noAny} | ${show(all, totals.noAnyDet)} | | | baseline findings: ${baselineFindings} | | | |`,
    ...(bad.length ? ['', `- **Unrecognised decisions** (use ${DECISIONS.join(' / ')}): ${bad.map(r => `${r.finding_id}="${r.decision}"`).join(', ')}`] : []),
    ...detail,
    '',
    '## How to read this',
    '',
    '- A defect counts only on the variant its finding was logged on, and only for charters that ran on that variant. "not run" means no session ran on that variant yet.',
    `- Charters run: ${chartersRun.join(', ')}. "Defects" counts the whole answer key, including areas these charters did not cover, so a rate over all defects understates what the sessions found in their own scope.`,
    '- Baseline findings are counted as false alarms by the plan\'s definition, but many are real baseline behaviour (spec questions). Read them in the match sheet before quoting the number.',
    `- "Not covered by any TC" uses the core TC mapping in the key plus the LLM-TC extras ${LLM_TC_EXTRA.join(', ')} from COMPARISON_LLM_vs_Core.md §2.1.`,
    `- Method: ${key.method}`,
    `- Limits: ${key.limits}`,
    '',
  );
  const out = path.resolve(here, '..', '..', 'results', `et-${suite}_detection.md`);
  fs.writeFileSync(out, lines.join('\n'));
  console.log(lines.slice(0, 10 + Object.keys(key.variants).length + 1).join('\n'));
  console.log(`\nWritten: ${out}\nMatch sheet: ${sheetFile}`);
}
