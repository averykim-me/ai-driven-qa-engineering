import type { Page } from '@playwright/test';
import { spawn } from 'child_process';
import fs from 'fs';
import http from 'http';
import type { AddressInfo } from 'net';
import os from 'os';
import path from 'path';
import { AGENT_MODEL } from './agent-runner';
import { EFFORT, ET_MAX_USD, GRACE_TURNS, TIME_SCALE, TURNS_PER_MIN, WRAP_UP_AT, estimateCost, type SessionInput, type SessionResult } from './et-runner';
import { ET_TOOLS, EtBrowserTools } from './et-tools';

/**
 * Same exploratory session as et-runner.ts, without an API key: the model runs in the Claude Code CLI (`claude -p`, subscription login).
 * Use it with ET_DRIVER=cli.
 *
 * The browser tools, guardrails, prompts, limits and result format are the same. The tools are served to the CLI by a small MCP server
 * on 127.0.0.1 inside the test process. The CLI gets no built-in tools (no files, no shell) and runs in an empty folder, so it stays blind.
 */
type McpContent = { type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string };
type Tokens = SessionResult['tokens'];
const strings = (value: unknown) => (Array.isArray(value) ? value.map(String) : value ? [String(value)] : []);

export async function runSessionCli(page: Page, origin: string, session: SessionInput): Promise<SessionResult> {
  const browser = new EtBrowserTools(page, origin, session.guard);
  const findingId = (n: number) => `${session.findingIds.prefix}-${String(session.findingIds.firstNumber + n - 1).padStart(2, '0')}`;
  const started = Date.now();
  const maxTurns = Math.round(session.timeboxMin * TURNS_PER_MIN);
  const maxWallMs = session.timeboxMin * TIME_SCALE * 60_000;
  const result: SessionResult = {
    sessionId: session.sessionId,
    status: 'Partial',
    stopReason: '',
    findings: [],
    wrapUp: null,
    blockedActions: browser.blocked,
    screenshots: browser.screenshots,
    model: AGENT_MODEL,
    driver: 'claude -p',
    effort: EFFORT,
    limits: { timeboxMin: session.timeboxMin, maxTurns, maxWallMin: maxWallMs / 60_000, maxUsd: ET_MAX_USD },
    turns: 0,
    toolCalls: 0,
    durationMs: 0,
    tokens: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    estimatedCostUsd: null,
    peakContextTokens: 0,
    transcript: [],
  };
  browser.nextFindingId = () => findingId(result.findings.length + 1);

  let limitHit: string | null = null;
  let hardStopTurn = 0;
  let wrapUpSent = false;
  let ended = false;

  // --- limits (guide §7), checked after every tool call
  const clock = () => {
    const minutes = (Date.now() - started) / 60_000;
    const usd = estimateCost(result.tokens) ?? 0;
    const line = `[session clock] turn ${result.turns}/${maxTurns} · ${minutes.toFixed(1)}/${(maxWallMs / 60_000).toFixed(0)} min · $${usd.toFixed(2)}/$${ET_MAX_USD.toFixed(2)} · findings ${result.findings.length}`;
    if (!limitHit) {
      if (browser.abortReason) limitHit = browser.abortReason;
      else if (result.turns >= maxTurns) limitHit = 'turn limit reached';
      else if (Date.now() - started >= maxWallMs) limitHit = 'time-box reached';
      else if (usd >= ET_MAX_USD) limitHit = 'budget reached';
      if (limitHit) hardStopTurn = result.turns;
    }
    if (limitHit) return `${line}\nSTOP: ${limitHit}. Browser tools are off. Log any finding not yet recorded, then call end_session now.`;
    const share = Math.max(result.turns / maxTurns, (Date.now() - started) / maxWallMs, ET_MAX_USD ? usd / ET_MAX_USD : 0);
    if (!wrapUpSent && share >= WRAP_UP_AT) {
      wrapUpSent = true;
      return `${line}\nWrap-up time (guide §3.2): finish the current idea, log remaining findings, then call end_session with your notes.`;
    }
    return line;
  };

  async function call(name: string, input: Record<string, unknown>): Promise<{ content: McpContent[]; isError?: boolean }> {
    const text = (value: string, isError = false) => ({ content: [{ type: 'text' as const, text: `${value}${ended ? '' : `\n${clock()}`}` }], isError });
    if (ended) return text('Session already ended.', true);
    if (name === 'log_finding') {
      const seq = result.findings.length + 1;
      const s = (key: string) => String(input[key] ?? '');
      result.findings.push({
        id: findingId(seq), seq, turn: result.turns, variant: s('variant'), area: s('area'), title: s('title'), expected: s('expected'), actual: s('actual'),
        oracle: s('oracle'), oracle_ref: s('oracle_ref'), steps: strings(input.steps), evidence: strings(input.evidence),
        classification: s('classification'), severity: s('severity'), reproduced: s('reproduced'), notes: s('notes'),
      });
      result.transcript.push({ turn: result.turns, tool: name, input, result: findingId(seq) });
      return text(`Recorded as ${findingId(seq)}.`);
    }
    if (name === 'end_session') {
      result.wrapUp = {
        notes: strings(input.notes), looked_solid: strings(input.looked_solid), not_explored: strings(input.not_explored),
        stopped_before: strings(input.stopped_before), next_sessions: strings(input.next_sessions), confidence: String(input.confidence ?? ''),
      };
      result.transcript.push({ turn: result.turns, tool: name, input, result: 'ended' });
      ended = true;
      return text('Session ended. Stop here.');
    }
    if (limitHit) return text(`Not executed: ${limitHit}. Only log_finding and end_session are allowed now.`, true);
    result.toolCalls++;
    try {
      const output = await browser.runEt(name, input);
      const blocks = typeof output === 'string' ? [{ type: 'text' as const, text: output }] : (output ?? []);
      const content = (blocks as { type: string; text?: string; source?: { data: string; media_type: string } }[]).map((block): McpContent =>
        block.type === 'image' && block.source ? { type: 'image', data: block.source.data, mimeType: block.source.media_type } : { type: 'text', text: block.text ?? '' },
      );
      result.transcript.push({ turn: result.turns, tool: name, input, result: content.map(c => (c.type === 'text' ? c.text : '[image]')).join(' ').slice(0, 2000) });
      return { content: [...content, { type: 'text', text: clock() }] };
    } catch (error) {
      const message = String((error as Error).message).split('\n')[0];
      result.transcript.push({ turn: result.turns, tool: name, input, result: message, error: true });
      return text(message, true);
    }
  }

  // --- MCP server (streamable HTTP, JSON answers only); calls run one at a time because they share one page
  let queue: Promise<unknown> = Promise.resolve();
  const server = http.createServer((req, res) => {
    if (req.method !== 'POST') return void res.writeHead(405).end();
    let raw = '';
    req.on('data', chunk => (raw += chunk));
    req.on('end', async () => {
      const message = JSON.parse(raw);
      if (message.id === undefined) return void res.writeHead(202).end();
      let reply: object = { result: {} };
      if (message.method === 'initialize')
        reply = { result: { protocolVersion: message.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'et', version: '1.0.0' } } };
      else if (message.method === 'tools/list') reply = { result: { tools: ET_TOOLS.map(t => ({ name: t.name, description: t.description, inputSchema: t.input_schema })) } };
      else if (message.method === 'tools/call') {
        const job = queue.then(() => call(message.params.name, message.params.arguments ?? {}));
        queue = job.catch(() => undefined);
        reply = { result: await job };
      } else if (message.method !== 'ping') reply = { error: { code: -32601, message: 'Method not found' } };
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ jsonrpc: '2.0', id: message.id, ...reply }));
    });
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));

  // --- CLI process
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'et-cli-'));
  const write = (name: string, text: string) => (fs.writeFileSync(path.join(work, name), text), path.join(work, name));
  const args = [
    '-p', '--output-format', 'stream-json', '--verbose', '--model', AGENT_MODEL, '--effort', EFFORT,
    '--system-prompt-file', write('system.md', session.system), '--tools', '', '--setting-sources', '', '--disable-slash-commands', '--strict-mcp-config',
    '--mcp-config', write('mcp.json', JSON.stringify({ mcpServers: { et: { type: 'http', url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp` } } })),
    '--allowedTools', 'mcp__et', '--no-session-persistence',
  ];
  const perMessage = new Map<string, Tokens>();
  let final: { is_error?: boolean; result?: string; usage?: Record<string, number> } | null = null;
  let stderr = '';
  const tokensOf = (u: Record<string, number>): Tokens => ({
    input: u.input_tokens ?? 0, output: u.output_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0,
  });
  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn('claude', args, { cwd: work, env: { ...process.env, ENABLE_TOOL_SEARCH: 'false', MAX_MCP_OUTPUT_TOKENS: '100000' }, windowsHide: true });
      const watchdog = setInterval(() => {
        const late = Date.now() - started > maxWallMs + 5 * 60_000;
        if (late || (limitHit && result.turns > hardStopTurn + GRACE_TURNS + 2) || (ended && final)) child.kill();
      }, 2000);
      let buffer = '';
      child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
        buffer += chunk;
        for (let i = buffer.indexOf('\n'); i >= 0; i = buffer.indexOf('\n')) {
          const line = buffer.slice(0, i).trim();
          buffer = buffer.slice(i + 1);
          if (!line) continue;
          const event = JSON.parse(line);
          if (event.type === 'result') final = event;
          if (event.type !== 'assistant' || !event.message?.usage) continue;
          const tokens = tokensOf(event.message.usage);
          perMessage.set(event.message.id, tokens);
          result.turns = perMessage.size;
          result.peakContextTokens = Math.max(result.peakContextTokens, tokens.input + tokens.cacheRead + tokens.cacheWrite);
          const all = [...perMessage.values()];
          for (const key of Object.keys(result.tokens) as (keyof Tokens)[]) result.tokens[key] = all.reduce((sum, t) => sum + t[key], 0);
        }
      });
      child.stderr.on('data', chunk => (stderr += chunk));
      child.on('error', error => (clearInterval(watchdog), reject(error)));
      child.on('close', () => (clearInterval(watchdog), resolve()));
      child.stdin.end(session.briefing);
    });
  } finally {
    server.close();
    server.closeAllConnections();
    fs.rmSync(work, { recursive: true, force: true });
  }

  const done = final as { is_error?: boolean; result?: string; usage?: Record<string, number> } | null;
  if (done?.usage) result.tokens = tokensOf(done.usage);
  const usd = estimateCost(result.tokens);
  result.estimatedCostUsd = usd === null ? null : Number(usd.toFixed(4));
  result.durationMs = Date.now() - started;
  if (ended) {
    result.status = limitHit ? 'Partial' : 'Done';
    result.stopReason = limitHit ? `incomplete: ${limitHit}` : 'end_session called';
  } else if (limitHit) result.stopReason = `incomplete: ${limitHit} (no end_session)`;
  else if (!done || done.is_error || !result.toolCalls) result.stopReason = `BLOCKED: Claude Code CLI ended early: ${(done?.result || stderr || 'no output').slice(0, 300)}`;
  else result.stopReason = 'The agent stopped without calling end_session.';
  return result;
}
