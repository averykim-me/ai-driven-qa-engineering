// Runs Toolshop M1 TCs with an LLM agent through the Claude Code CLI (no API key: subscription login).
// One `claude -p` process per TC; the only tools are the Playwright MCP browser tools.
//
//   node tests/agent-cli/run-tc.mjs --env rc --tc 1            # one TC
//   node tests/agent-cli/run-tc.mjs --env rc --tc 1-26,32-45   # several
//
// Output (per env): skills/results/toolshop-m1-release/_build/agent-cli/<env>/
//   TC-<n>.jsonl   full stream (transcript)     results.json   verdicts, turns, time, usage
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');                       // skills/
const ROOT_ABS = path.resolve(ROOT, '..');                          // public-sample/ (hidden in transcripts)
const ROOT_ABS_JSON = JSON.stringify(ROOT_ABS).slice(1, -1);
const HOME_JSON = JSON.stringify(os.homedir()).slice(1, -1), HOME_SLASH = os.homedir().replace(/\\/g, '/'), HOME_DASH = os.homedir().replace(/[:\\/]/g, '-');
const ROOT_DASH = ROOT_ABS.replace(/[:\\/]/g, '-');
const CASE = path.join(ROOT, 'results/toolshop-m1-release');
const URLS = { rc: 'https://with-bugs.practicesoftwaretesting.com', live: 'https://practicesoftwaretesting.com' };
const NO_SEND = new Set([27, 28, 29, 30, 31]);                       // contact-form sends: not run by the agent
const MODEL = process.env.AGENT_MODEL || 'claude-opus-5-5';
// Chromium already installed for the Playwright project (newest ms-playwright/chromium-*), unless AGENT_CHROME is set
function findChrome() {
  if (process.env.AGENT_CHROME) return process.env.AGENT_CHROME;
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  const dirs = fs.existsSync(base) ? fs.readdirSync(base).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1]) : [];
  for (const d of dirs) for (const sub of ['chrome-win64', 'chrome-win']) { const exe = path.join(base, d, sub, 'chrome.exe'); if (fs.existsSync(exe)) return exe; }
  throw new Error('No Chromium found: run `npx playwright install chromium` or set AGENT_CHROME');
}
const TIMEOUT_MS = Number(process.env.AGENT_TIMEOUT_MS || 10 * 60 * 1000);

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const env = arg('env', 'rc');
const range = s => s.split(',').flatMap(p => { const [a, b] = p.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
const wanted = range(arg('tc', '1'));

// --- TC source (same CSV that builds the TC sheet)
function parseCsv(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
const [head, ...body] = parseCsv(fs.readFileSync(path.join(CASE, '_build/tc_source.csv'), 'utf8').replace(/^﻿/, ''));
const col = n => head.indexOf(n);
const TCS = Object.fromEntries(body.filter(r => r[0]).map(r => [Number(r[col('TC-No')]), {
  no: Number(r[col('TC-No')]), area: [r[1], r[2], r[3]].filter(Boolean).join(' > '),
  pre: r[col('Pre-condition')], steps: r[col('Test Step')], expect: r[col('Expect result')],
}]));

// --- run folder, MCP config, hook settings
const OUT = path.join(CASE, '_build/agent-cli', env);
const WORK = path.join(OUT, '_work');
fs.mkdirSync(WORK, { recursive: true });
const mcpConfig = path.join(WORK, 'mcp.json');
fs.writeFileSync(mcpConfig, JSON.stringify({ mcpServers: { playwright: {
  command: 'cmd', args: ['/c', 'npx', '-y', '@playwright/mcp@0.0.87', '--headless', '--isolated', '--browser', 'chromium', '--executable-path', findChrome(),
    '--viewport-size', '1280,720', '--init-script', path.join(HERE, 'send-guard.js'), '--output-dir', path.join(WORK, 'mcp-out')],
} } }, null, 1));
const settings = path.join(WORK, 'settings.json');
fs.writeFileSync(settings, JSON.stringify({ hooks: { PreToolUse: [{
  matcher: 'mcp__playwright__browser_type|mcp__playwright__browser_fill_form',
  hooks: [{ type: 'command', command: `node "${path.join(HERE, 'password-hook.cjs')}"` }],
}] } }, null, 1));
const systemPrompt = fs.readFileSync(path.join(HERE, 'system-prompt.md'), 'utf8');

const resultsFile = path.join(OUT, 'results.json');
const results = fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile, 'utf8')) : {};

function runOne(tc) {
  const prompt = [`Site under test: ${URLS[env]}  (Angular app; pages use hash routes such as ${URLS[env]}/#/contact)`,
    `Browser: desktop Chrome, 1280x720.`, '',
    `Test case TC ${tc.no} — ${tc.area}`, `Pre-condition: ${tc.pre || '-'}`, `Steps:\n${tc.steps}`, `Expected result: ${tc.expect}`, '',
    'Execute this test case now and give your verdict.'].join('\n');
  const state = path.join(WORK, `hook-state-${tc.no}.json`);
  try { fs.unlinkSync(state); } catch (e) {}
  const args = ['-p', '--output-format', 'stream-json', '--verbose', '--model', MODEL,
    '--system-prompt', systemPrompt, '--tools', '', '--strict-mcp-config', '--mcp-config', mcpConfig,
    '--allowedTools', 'mcp__playwright', '--settings', settings, '--no-session-persistence'];
  const transcript = path.join(OUT, `TC-${tc.no}.jsonl`);
  const t0 = Date.now();
  return new Promise(resolve => {
    const p = spawn('claude', args, { cwd: WORK, env: { ...process.env, AGENT_CLI_STATE: state }, windowsHide: true });
    const out = fs.createWriteStream(transcript); let buf = '', last = null, err = '';
    // transcript lines are written cleaned: the init line keeps only run settings, account data is dropped (plan limits, credential
    // expiry, session / request ids), message and tool ids are renumbered per file, and local paths are masked
    const KEEP = ['type', 'subtype', 'tools', 'mcp_servers', 'model', 'permissionMode', 'apiKeySource', 'claude_code_version', 'output_style'];
    const DROP = new Set(['session_id', 'uuid', 'request_id', 'credential_expires_at']);
    const ids = new Map();
    const clean = l => {
      let j; try { j = JSON.parse(l); } catch (e) { return null; }
      if (j.type === 'rate_limit_event') return null;
      const sid = j.session_id;
      if (j.type === 'result') last = j;
      if (j.type === 'system' && j.subtype === 'init') j = Object.fromEntries(KEEP.filter(k => k in j).map(k => [k, j[k]]));
      let t = JSON.stringify(Object.fromEntries(Object.entries(j).filter(([k]) => !DROP.has(k)))).split(ROOT_ABS_JSON).join('<repo>').split(ROOT_DASH).join('<repo>');
      if (sid) t = t.split(sid).join('<session>');
      t = t.replace(/\b(toolu|msg|req)_0[A-Za-z0-9]{15,}/g, (m, p) => { if (!ids.has(m)) ids.set(m, `${p}_${ids.size + 1}`); return ids.get(m); });
      for (const h of [HOME_JSON, HOME_SLASH, HOME_DASH]) t = t.split(h).join('<home>');
      return t;
    };
    p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); const c = l.trim() ? clean(l) : null; if (c) out.write(c + '\n'); } });
    p.stderr.on('data', d => (err += d));
    const timer = setTimeout(() => p.kill(), TIMEOUT_MS);
    p.stdin.end(prompt);
    p.on('close', code => {
      clearTimeout(timer); out.end();
      const text = last?.result || '';
      const m = text.match(/VERDICT:\s*(PASS|FAIL|BLOCKED)/i);
      const r = {
        tc: tc.no, env, verdict: m ? m[1].toUpperCase() : 'BLOCKED',
        actual: (text.match(/ACTUAL:\s*(.*)/i) || [])[1] || (last ? '' : `no result (exit ${code}) ${err.slice(0, 300)}`),
        note: (text.match(/NOTE:\s*(.*)/i) || [])[1] || '',
        harness_error: m ? null : (last ? 'no verdict line' : `exit ${code}`),
        turns: last?.num_turns ?? null, seconds: Math.round((Date.now() - t0) / 1000),
        usage: last?.usage ?? null, cost_usd_estimate: last?.total_cost_usd ?? null,
        model: MODEL, cli: 'claude -p', run_at: new Date().toISOString(),
      };
      resolve(r);
    });
  });
}

for (const n of wanted) {
  const tc = TCS[n];
  if (!tc) { console.log(`TC ${n}: not in source`); continue; }
  if (NO_SEND.has(n)) { console.log(`TC ${n}: skipped (contact send)`); continue; }
  process.stdout.write(`TC ${n} ... `);
  const r = await runOne(tc);
  results[n] = r;
  fs.writeFileSync(resultsFile, JSON.stringify(results, null, 1));
  console.log(`${r.verdict}  ${r.turns ?? '-'} turns  ${r.seconds}s  ${r.harness_error || ''}`);
}
