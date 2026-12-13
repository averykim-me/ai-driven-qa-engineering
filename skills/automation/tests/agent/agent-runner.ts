import Anthropic from '@anthropic-ai/sdk';
import type { Page } from '@playwright/test';
import { BrowserTools, TOOLS } from './browser-tools';

/**
 * Runs one manual test case with an LLM agent that drives the browser itself.
 * Input is the same TC text a human tester gets (pre-condition, steps, expected result) - no selectors, no script.
 *
 * Settings (environment variables):
 *   AGENT_MODEL      model id, default claude-opus-5-5
 *   AGENT_EFFORT     low | medium | high | xhigh | max, default medium
 *   AGENT_MAX_TURNS  model turns per TC, default 30
 * Credentials: ANTHROPIC_API_KEY, or a profile from `ant auth login`.
 */
export const AGENT_MODEL = process.env.AGENT_MODEL || 'claude-opus-5-5';
const EFFORT = (process.env.AGENT_EFFORT || 'medium') as 'low' | 'medium' | 'high' | 'xhigh' | 'max';
const MAX_TURNS = Number(process.env.AGENT_MAX_TURNS || 30);

/** Models that accept the server-side refusal fallback (re-runs a declined request on a fallback model). */
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1']);

/** USD per million tokens: [input, output, cache read]. Used only for the cost estimate. */
const PRICES: Record<string, [number, number, number]> = {
  'claude-opus-5-5': [4, 20, 0.2],
  'claude-sonnet-5-5': [2, 10, 0.1],
  'claude-fable-5-2': [8, 40, 0.2],
};

const SYSTEM = `You are a QA tester executing one manual test case on a web application, using browser tools.

How to work:
- The browser is already open on the site under test. Take a snapshot first to see the page.
- Establish the pre-condition, then perform the test steps in order, exactly as written. Do not do anything the test case does not ask for.
- After the steps, check every item of the expected result against what the page really shows. Read the page instead of assuming: use read for exact wording, list order, field values and image sources.
- Lists may refresh a moment after sorting, searching or filtering. Wait briefly and read again before you judge.

Verdict:
- PASS: every item of the expected result was observed.
- FAIL: at least one item was not observed, or a step could not be performed because the application did not react as a working application would (for example a button that does nothing). State expected vs actual.
- BLOCKED: you could not execute the test for a reason unrelated to the application's behaviour (a tool problem, or the test case cannot be understood).
Judge strictly against the expected result as written. Do not pass a result that is merely close, and do not fail a test for something the expected result does not mention - put those in other_observations instead.

Rules for these public demo sites:
- Never register an account, never send a contact message, and never place an order unless a test step says so.
- Never type a password that the test case did not give you.

Finish by calling report_result exactly once.`;

export type AgentTestCase = { id: string; title: string; precondition: string; steps: string; expected: string };

export type AgentResult = {
  verdict: 'PASS' | 'FAIL' | 'BLOCKED';
  reason: string;
  otherObservations: string[];
  model: string;
  turns: number;
  toolCalls: number;
  durationMs: number;
  tokens: { input: number; output: number; cacheRead: number; cacheWrite: number };
  /** Estimate from list prices; null when the model's price is not in the table. */
  estimatedCostUsd: number | null;
  /** Tool calls and results in order, for failure analysis. */
  transcript: { tool: string; input: unknown; result: string; error?: boolean }[];
};

export async function runAgent(page: Page, origin: string, tc: AgentTestCase, environment: string): Promise<AgentResult> {
  const client = new Anthropic();
  const browser = new BrowserTools(page, origin);
  const started = Date.now();
  const result: AgentResult = {
    verdict: 'BLOCKED',
    reason: '',
    otherObservations: [],
    model: AGENT_MODEL,
    turns: 0,
    toolCalls: 0,
    durationMs: 0,
    tokens: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    estimatedCostUsd: null,
    transcript: [],
  };
  const finish = (verdict: AgentResult['verdict'], reason: string): AgentResult => {
    result.verdict = verdict;
    result.reason = reason;
    result.durationMs = Date.now() - started;
    const price = PRICES[AGENT_MODEL];
    if (price) {
      const { input, output, cacheRead, cacheWrite } = result.tokens;
      result.estimatedCostUsd = Number(((input * price[0] + cacheWrite * price[0] * 1.25 + cacheRead * price[2] + output * price[1]) / 1e6).toFixed(4));
    }
    return result;
  };

  const messages: Anthropic.Beta.BetaMessageParam[] = [
    {
      role: 'user',
      content: `Environment\n${environment}\n\nTest case ${tc.id}: ${tc.title}\n\nPre-condition:\n${tc.precondition || '(none)'}\n\nTest steps:\n${tc.steps}\n\nExpected result:\n${tc.expected}`,
    },
  ];
  let nudges = 0;

  while (result.turns < MAX_TURNS) {
    let response: Anthropic.Beta.BetaMessage;
    try {
      response = await client.beta.messages.create({
        model: AGENT_MODEL,
        max_tokens: 16000,
        system: SYSTEM,
        tools: TOOLS,
        messages,
        // System prompt and tools are identical for every TC, so they are cached across the run.
        cache_control: { type: 'ephemeral' },
        output_config: { effort: EFFORT },
        ...(FALLBACK_MODELS.has(AGENT_MODEL) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      });
    } catch (error) {
      if (error instanceof Anthropic.AuthenticationError) return finish('BLOCKED', 'Anthropic credentials are missing or invalid (set ANTHROPIC_API_KEY).');
      if (error instanceof Anthropic.RateLimitError) return finish('BLOCKED', 'Rate limited by the API after the SDK retries.');
      if (error instanceof Anthropic.APIError) return finish('BLOCKED', `API error ${error.status}: ${error.message}`);
      // Raised before any request when no credentials can be resolved.
      if (error instanceof Anthropic.AnthropicError) return finish('BLOCKED', `Anthropic client error: ${error.message.split('\n')[0]}`);
      throw error;
    }
    result.turns++;
    result.tokens.input += response.usage.input_tokens;
    result.tokens.output += response.usage.output_tokens;
    result.tokens.cacheRead += response.usage.cache_read_input_tokens ?? 0;
    result.tokens.cacheWrite += response.usage.cache_creation_input_tokens ?? 0;

    if (response.stop_reason === 'refusal') return finish('BLOCKED', 'The model declined the request.');
    if (response.stop_reason === 'max_tokens') return finish('BLOCKED', 'The model response was cut off (max_tokens).');

    // Thinking blocks must go back unchanged, so the whole content is appended.
    messages.push({ role: 'assistant', content: response.content as Anthropic.Beta.BetaContentBlockParam[] });
    const calls = response.content.filter((block): block is Anthropic.Beta.BetaToolUseBlock => block.type === 'tool_use');

    if (calls.length === 0) {
      if (++nudges > 2) return finish('BLOCKED', 'The agent stopped without calling report_result.');
      messages.push({ role: 'user', content: 'Continue the test case with the tools, and finish by calling report_result.' });
      continue;
    }

    const toolResults: Anthropic.Beta.BetaToolResultBlockParam[] = [];
    for (const call of calls) {
      const input = (call.input ?? {}) as Record<string, unknown>;
      if (call.name === 'report_result') {
        const verdict = input.verdict;
        if (verdict !== 'PASS' && verdict !== 'FAIL' && verdict !== 'BLOCKED') {
          toolResults.push({ type: 'tool_result', tool_use_id: call.id, is_error: true, content: 'verdict must be PASS, FAIL or BLOCKED' });
          continue;
        }
        result.otherObservations = Array.isArray(input.other_observations) ? input.other_observations.map(String) : [];
        return finish(verdict, String(input.reason ?? ''));
      }
      result.toolCalls++;
      try {
        const output = await browser.run(call.name, input);
        result.transcript.push({ tool: call.name, input, result: output.slice(0, 2000) });
        toolResults.push({ type: 'tool_result', tool_use_id: call.id, content: output });
      } catch (error) {
        const message = String((error as Error).message).split('\n')[0];
        result.transcript.push({ tool: call.name, input, result: message, error: true });
        toolResults.push({ type: 'tool_result', tool_use_id: call.id, is_error: true, content: message });
      }
    }
    messages.push({ role: 'user', content: toolResults });
  }
  return finish('BLOCKED', `No verdict after ${MAX_TURNS} turns.`);
}
