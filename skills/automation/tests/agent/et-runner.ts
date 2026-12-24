import Anthropic from '@anthropic-ai/sdk';
import type { Page } from '@playwright/test';
import { AGENT_MODEL } from './agent-runner';
import { ET_TOOLS, EtBrowserTools, type EtGuardOptions } from './et-tools';

/**
 * Runs one exploratory session (one charter x one variant) with an LLM agent driving the browser.
 * The agent gets the ET guide summary, the stories, the charter, the variant and the baseline session notes.
 * It never gets the answer keys, TCs, earlier results or the QA plan (blind rule, guide §4.1 #6).
 *
 * Settings (environment variables):
 *   AGENT_MODEL         model id, default claude-opus-5-5 (shared with the TC runner)
 *   ET_EFFORT           low | medium | high | xhigh | max, default medium
 *   ET_MAX_USD          cost cap per session, default 3
 *   ET_TURNS_PER_MIN    turn cap = time-box minutes x this, default 2
 *   ET_TIME_SCALE       wall-clock cap = time-box x this, default 1
 *   ET_CLEAR_TOOL_RESULTS=1  server-side context editing: clear old tool results once the context is large.
 *                       Off by default: each clear rewrites the cached prefix, so it can cost more than it saves.
 */
export const EFFORT = (process.env.ET_EFFORT || 'medium') as 'low' | 'medium' | 'high' | 'xhigh' | 'max';
export const ET_MAX_USD = Number(process.env.ET_MAX_USD || 3);
export const TURNS_PER_MIN = Number(process.env.ET_TURNS_PER_MIN || 2);
export const TIME_SCALE = Number(process.env.ET_TIME_SCALE || 1);
const CLEAR_TOOL_RESULTS = process.env.ET_CLEAR_TOOL_RESULTS === '1';
/** Share of any limit at which the agent is told to wrap up (guide §3.2: wrap-up is ~20% of the time-box). */
export const WRAP_UP_AT = 0.8;
/** Turns allowed after a hard limit, for logging the last findings and end_session. */
export const GRACE_TURNS = 3;

const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1']);
/** USD per million tokens: [input, output, cache read]. Cache write = input x 1.25. */
const PRICES: Record<string, [number, number, number]> = {
  'claude-opus-5-5': [4, 20, 0.2],
  'claude-sonnet-5-5': [2, 10, 0.1],
  'claude-fable-5-2': [8, 40, 0.2],
};

export type Finding = {
  /** ET-<app>-<charter nn>-<nn> or AH-<app>-<YYYYMMDD>-<nn> (guide §6.1). */
  id?: string;
  seq: number;
  turn: number;
  variant: string;
  area: string;
  title: string;
  expected: string;
  actual: string;
  oracle: string;
  oracle_ref: string;
  steps: string[];
  evidence: string[];
  classification: string;
  severity: string;
  reproduced: string;
  notes: string;
};

export type WrapUp = {
  notes: string[];
  looked_solid: string[];
  not_explored: string[];
  stopped_before: string[];
  next_sessions: string[];
  confidence: string;
};

export type SessionResult = {
  sessionId: string;
  status: 'Done' | 'Partial';
  stopReason: string;
  findings: Finding[];
  wrapUp: WrapUp | null;
  blockedActions: string[];
  screenshots: string[];
  model: string;
  /** 'claude -p' when the session ran through the Claude Code CLI (et-runner-cli.ts); absent for the SDK runner. */
  driver?: string;
  effort: string;
  limits: { timeboxMin: number; maxTurns: number; maxWallMin: number; maxUsd: number };
  turns: number;
  toolCalls: number;
  durationMs: number;
  tokens: { input: number; output: number; cacheRead: number; cacheWrite: number };
  estimatedCostUsd: number | null;
  /** Largest single-request input (incl. cache), i.e. the context size at the end. */
  peakContextTokens: number;
  transcript: { turn: number; tool: string; input: unknown; result: string; error?: boolean }[];
};

export type SessionInput = {
  sessionId: string;
  timeboxMin: number;
  /** Frozen per app: guide summary + stories. Cached across sessions of the same app. */
  system: string;
  /** Charter, variant, environment, baseline notes. */
  briefing: string;
  guard: EtGuardOptions;
  /** Finding IDs are `${prefix}-nn`, starting at firstNumber (numbers run across the variants of a charter). */
  findingIds: { prefix: string; firstNumber: number };
};

export const estimateCost = (tokens: SessionResult['tokens']): number | null => {
  const price = PRICES[AGENT_MODEL];
  if (!price) return null;
  const { input, output, cacheRead, cacheWrite } = tokens;
  return (input * price[0] + cacheWrite * price[0] * 1.25 + cacheRead * price[2] + output * price[1]) / 1e6;
};

export async function runSession(page: Page, origin: string, session: SessionInput): Promise<SessionResult> {
  const client = new Anthropic();
  const browser = new EtBrowserTools(page, origin, session.guard);
  const findingId = (n: number) => `${session.findingIds.prefix}-${String(session.findingIds.firstNumber + n - 1).padStart(2, '0')}`;
  browser.nextFindingId = () => findingId(result.findings.length + 1);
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
  const finish = (status: SessionResult['status'], reason: string): SessionResult => {
    result.status = status;
    result.stopReason = reason;
    result.durationMs = Date.now() - started;
    const usd = estimateCost(result.tokens);
    result.estimatedCostUsd = usd === null ? null : Number(usd.toFixed(4));
    return result;
  };

  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: session.briefing }];
  /** Which limit was hit first; null while the session runs normally. */
  let limitHit: string | null = null;
  let wrapUpSent = false;
  let graceLeft = GRACE_TURNS;
  let nudges = 0;

  const usage = () => {
    const minutes = (Date.now() - started) / 60_000;
    const usd = estimateCost(result.tokens) ?? 0;
    return { minutes, usd, share: Math.max(result.turns / maxTurns, (Date.now() - started) / maxWallMs, ET_MAX_USD ? usd / ET_MAX_USD : 0) };
  };
  const clock = () => {
    const { minutes, usd } = usage();
    return `[session clock] turn ${result.turns}/${maxTurns} · ${minutes.toFixed(1)}/${(maxWallMs / 60_000).toFixed(0)} min · $${usd.toFixed(2)}/$${ET_MAX_USD.toFixed(2)} · findings ${result.findings.length}`;
  };

  for (;;) {
    let response: Anthropic.Beta.BetaMessage;
    try {
      response = await client.beta.messages.create({
        model: AGENT_MODEL,
        max_tokens: 16000,
        system: session.system,
        tools: ET_TOOLS,
        messages,
        cache_control: { type: 'ephemeral' },
        output_config: { effort: EFFORT },
        ...(CLEAR_TOOL_RESULTS
          ? {
              context_management: {
                edits: [
                  {
                    type: 'clear_tool_uses_20250919' as const,
                    trigger: { type: 'input_tokens' as const, value: 80_000 },
                    keep: { type: 'tool_uses' as const, value: 6 },
                    clear_at_least: { type: 'input_tokens' as const, value: 30_000 },
                    exclude_tools: ['log_finding', 'end_session'],
                  },
                ],
              },
            }
          : {}),
        betas: [
          ...(FALLBACK_MODELS.has(AGENT_MODEL) ? ['server-side-fallback-2026-07-01'] : []),
          ...(CLEAR_TOOL_RESULTS ? ['context-management-2025-06-27'] : []),
        ],
        ...(FALLBACK_MODELS.has(AGENT_MODEL) ? { fallbacks: 'default' as const } : {}),
      });
    } catch (error) {
      if (error instanceof Anthropic.AuthenticationError) return finish('Partial', 'BLOCKED: Anthropic credentials are missing or invalid (set ANTHROPIC_API_KEY or run `ant auth login`).');
      if (error instanceof Anthropic.RateLimitError) return finish('Partial', 'BLOCKED: rate limited by the API after the SDK retries.');
      if (error instanceof Anthropic.APIError) return finish('Partial', `BLOCKED: API error ${error.status}: ${error.message}`);
      if (error instanceof Anthropic.AnthropicError) return finish('Partial', `BLOCKED: Anthropic client error: ${error.message.split('\n')[0]}`);
      throw error;
    }
    result.turns++;
    const u = response.usage;
    result.tokens.input += u.input_tokens;
    result.tokens.output += u.output_tokens;
    result.tokens.cacheRead += u.cache_read_input_tokens ?? 0;
    result.tokens.cacheWrite += u.cache_creation_input_tokens ?? 0;
    result.peakContextTokens = Math.max(result.peakContextTokens, u.input_tokens + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0));

    if (response.stop_reason === 'refusal') return finish('Partial', 'The model declined the request (refusal).');
    if (response.stop_reason === 'max_tokens') return finish('Partial', 'The model response was cut off (max_tokens).');

    messages.push({ role: 'assistant', content: response.content as Anthropic.Beta.BetaContentBlockParam[] });
    const calls = response.content.filter((block): block is Anthropic.Beta.BetaToolUseBlock => block.type === 'tool_use');

    if (calls.length === 0) {
      if (++nudges > 2) return finish('Partial', 'The agent stopped without calling end_session.');
      messages.push({ role: 'user', content: 'Continue the session with the tools. Log findings with log_finding and finish with end_session.' });
      continue;
    }

    const toolResults: Anthropic.Beta.BetaContentBlockParam[] = [];
    let ended = false;
    for (const call of calls) {
      const input = (call.input ?? {}) as Record<string, unknown>;
      if (ended) {
        toolResults.push({ type: 'tool_result', tool_use_id: call.id, is_error: true, content: 'Session already ended.' });
        continue;
      }
      if (call.name === 'log_finding') {
        const seq = result.findings.length + 1;
        const list = (value: unknown) => (Array.isArray(value) ? value.map(String) : value ? [String(value)] : []);
        result.findings.push({
          id: findingId(seq),
          seq,
          turn: result.turns,
          variant: String(input.variant ?? ''),
          area: String(input.area ?? ''),
          title: String(input.title ?? ''),
          expected: String(input.expected ?? ''),
          actual: String(input.actual ?? ''),
          oracle: String(input.oracle ?? ''),
          oracle_ref: String(input.oracle_ref ?? ''),
          steps: list(input.steps),
          evidence: list(input.evidence),
          classification: String(input.classification ?? ''),
          severity: String(input.severity ?? ''),
          reproduced: String(input.reproduced ?? ''),
          notes: String(input.notes ?? ''),
        });
        result.transcript.push({ turn: result.turns, tool: call.name, input, result: findingId(seq) });
        toolResults.push({ type: 'tool_result', tool_use_id: call.id, content: `Recorded as ${findingId(seq)}.` });
        continue;
      }
      if (call.name === 'end_session') {
        const list = (value: unknown) => (Array.isArray(value) ? value.map(String) : []);
        result.wrapUp = {
          notes: list(input.notes),
          looked_solid: list(input.looked_solid),
          not_explored: list(input.not_explored),
          stopped_before: list(input.stopped_before),
          next_sessions: list(input.next_sessions),
          confidence: String(input.confidence ?? ''),
        };
        result.transcript.push({ turn: result.turns, tool: call.name, input, result: 'ended' });
        toolResults.push({ type: 'tool_result', tool_use_id: call.id, content: 'Session ended.' });
        ended = true;
        continue;
      }
      if (limitHit) {
        toolResults.push({ type: 'tool_result', tool_use_id: call.id, is_error: true, content: `Not executed: ${limitHit}. Only log_finding and end_session are allowed now.` });
        continue;
      }
      result.toolCalls++;
      try {
        const output = await browser.runEt(call.name, input);
        const text = typeof output === 'string' ? output : (output ?? []).map(block => (block.type === 'text' ? block.text : `[${block.type}]`)).join(' ');
        result.transcript.push({ turn: result.turns, tool: call.name, input, result: text.slice(0, 2000) });
        toolResults.push({ type: 'tool_result', tool_use_id: call.id, content: output });
      } catch (error) {
        const message = String((error as Error).message).split('\n')[0];
        result.transcript.push({ turn: result.turns, tool: call.name, input, result: message, error: true });
        toolResults.push({ type: 'tool_result', tool_use_id: call.id, is_error: true, content: message });
      }
      if (browser.abortReason) limitHit = browser.abortReason;
    }
    if (ended) {
      if (browser.abortReason) return finish('Partial', `Stop condition: ${browser.abortReason}`);
      return finish(limitHit ? 'Partial' : 'Done', limitHit ? `incomplete: ${limitHit}` : 'end_session called');
    }

    // Limits (guide §7). Hard limit: browser tools stop, a few turns remain for the wrap-up.
    const { share } = usage();
    const { usd } = usage();
    if (!limitHit) {
      if (result.turns >= maxTurns) limitHit = 'turn limit reached';
      else if (Date.now() - started >= maxWallMs) limitHit = 'time-box reached';
      else if (usd >= ET_MAX_USD) limitHit = 'budget reached';
    }
    if (limitHit) {
      if (graceLeft-- <= 0 || usd >= ET_MAX_USD * 1.2) return finish('Partial', `incomplete: ${limitHit} (no end_session)`);
      toolResults.push({ type: 'text', text: `${clock()}\nSTOP: ${limitHit}. Browser tools are off. Log any finding not yet recorded, then call end_session now.` });
    } else if (!wrapUpSent && share >= WRAP_UP_AT) {
      wrapUpSent = true;
      toolResults.push({ type: 'text', text: `${clock()}\nWrap-up time (guide §3.2): finish the current idea, log remaining findings, then call end_session with your notes.` });
    } else {
      toolResults.push({ type: 'text', text: clock() });
    }
    messages.push({ role: 'user', content: toolResults });
  }
}
