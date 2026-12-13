import type Anthropic from '@anthropic-ai/sdk';
import type { Locator, Page } from '@playwright/test';

/**
 * Browser tools given to the agent. The agent gets no selectors or page objects from the scripted suite:
 * it has to find elements itself from the accessibility snapshot.
 */
export const TARGET_SCHEMA = {
  type: 'object',
  description: 'How to find the element. Prefer role + name as shown in the snapshot.',
  properties: {
    by: { type: 'string', enum: ['role', 'label', 'placeholder', 'text', 'testid', 'css'] },
    value: { type: 'string', description: 'The role (e.g. "button"), label text, placeholder, visible text, test id or CSS selector.' },
    name: { type: 'string', description: 'Accessible name. Only used with by="role".' },
    exact: { type: 'boolean', description: 'Match the name/text exactly. Default false.' },
    nth: { type: 'integer', description: '0-based index when several elements match.' },
  },
  required: ['by', 'value'],
} as const;

export const TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: 'snapshot',
    description: 'Returns the current URL, the page title and the accessibility tree of the page. Call it whenever you need to see the page.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'navigate',
    description: 'Opens a path on the site under test (e.g. "/inventory.html"). Only use it when a test step says to go to an address directly.',
    input_schema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] },
  },
  {
    name: 'click',
    description: 'Clicks one element.',
    input_schema: { type: 'object', properties: { target: TARGET_SCHEMA }, required: ['target'] },
  },
  {
    name: 'fill',
    description: 'Clears a text field and types the given text into it.',
    input_schema: { type: 'object', properties: { target: TARGET_SCHEMA, text: { type: 'string' } }, required: ['target', 'text'] },
  },
  {
    name: 'select_option',
    description: 'Selects an option of a <select> element by its visible label.',
    input_schema: { type: 'object', properties: { target: TARGET_SCHEMA, label: { type: 'string' } }, required: ['target', 'label'] },
  },
  {
    name: 'read',
    description:
      'Reads every element that matches the target, in page order: visible text (or the current value for form fields), whether it is disabled, and optionally one attribute (e.g. "src"). Use it to check lists, field values and exact wording.',
    input_schema: { type: 'object', properties: { target: TARGET_SCHEMA, attribute: { type: 'string' } }, required: ['target'] },
  },
  {
    name: 'wait',
    description: 'Waits up to 3000 ms, e.g. for a list to refresh after sorting or searching.',
    input_schema: { type: 'object', properties: { ms: { type: 'integer' } }, required: ['ms'] },
  },
  {
    name: 'report_result',
    description: 'Ends the test case with your verdict. Call it exactly once, as your last action.',
    input_schema: {
      type: 'object',
      properties: {
        verdict: { type: 'string', enum: ['PASS', 'FAIL', 'BLOCKED'] },
        reason: { type: 'string', description: 'What you observed, compared with the expected result. For FAIL: expected vs actual.' },
        other_observations: {
          type: 'array',
          items: { type: 'string' },
          description: 'Anything else on the pages you visited that looks like a defect but is outside this test case. Empty if nothing.',
        },
      },
      required: ['verdict', 'reason', 'other_observations'],
    },
  },
];

export type Target = { by: string; value: string; name?: string; exact?: boolean; nth?: number };

const ACTION_TIMEOUT = 5_000;
const SNAPSHOT_LIMIT = 40_000;

export class BrowserTools {
  protected dialogs: string[] = [];

  constructor(protected page: Page, protected origin: string) {
    // Alerts would block the page; accept them and tell the agent they appeared.
    page.on('dialog', async dialog => {
      this.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
      await dialog.accept().catch(() => {});
    });
  }

  protected locate(target: Target): Locator {
    const { by, value, name, exact, nth } = target;
    let locator: Locator;
    if (by === 'role') locator = this.page.getByRole(value as Parameters<Page['getByRole']>[0], name === undefined ? {} : { name, exact });
    else if (by === 'label') locator = this.page.getByLabel(value, { exact });
    else if (by === 'placeholder') locator = this.page.getByPlaceholder(value, { exact });
    else if (by === 'text') locator = this.page.getByText(value, { exact });
    else if (by === 'testid') locator = this.page.getByTestId(value);
    else if (by === 'css') locator = this.page.locator(value);
    else throw new Error(`Unknown target.by "${by}"`);
    return nth === undefined ? locator : locator.nth(nth);
  }

  /** Resolves a target to exactly one element, or explains why it cannot. */
  protected async one(target: Target): Promise<Locator> {
    if (!target || typeof target.by !== 'string' || typeof target.value !== 'string') throw new Error('target needs "by" and "value"');
    const locator = this.locate(target);
    const count = await locator.count();
    if (count === 0) throw new Error('No element matches the target. Take a snapshot and check the role and name.');
    if (count > 1) throw new Error(`${count} elements match the target. Add "nth" or make the target more specific.`);
    return locator;
  }

  /** Runs one tool call and returns the text shown to the agent. Throws on failure. */
  async run(name: string, input: Record<string, unknown>): Promise<string> {
    const result = await this.execute(name, input);
    const dialogs = this.dialogs.splice(0);
    return dialogs.length ? `${result}\n[Browser dialog appeared and was accepted] ${dialogs.join(' | ')}` : result;
  }

  protected async execute(name: string, input: Record<string, unknown>): Promise<string> {
    const target = input.target as Target;
    switch (name) {
      case 'snapshot': {
        const tree = await this.page.locator('body').ariaSnapshot();
        const body = tree.length > SNAPSHOT_LIMIT ? `${tree.slice(0, SNAPSHOT_LIMIT)}\n[snapshot cut at ${SNAPSHOT_LIMIT} of ${tree.length} characters - use read for the rest]` : tree;
        return `URL: ${this.page.url()}\nTitle: ${await this.page.title()}\n${body}`;
      }
      case 'navigate': {
        const url = new URL(String(input.path), this.origin);
        if (url.origin !== new URL(this.origin).origin) throw new Error('Only paths on the site under test are allowed.');
        await this.page.goto(url.toString());
        return `Now at ${this.page.url()}`;
      }
      case 'click':
        await (await this.one(target)).click({ timeout: ACTION_TIMEOUT });
        return `Clicked. URL: ${this.page.url()}`;
      case 'fill':
        await (await this.one(target)).fill(String(input.text ?? ''), { timeout: ACTION_TIMEOUT });
        return 'Typed.';
      case 'select_option':
        await (await this.one(target)).selectOption({ label: String(input.label) }, { timeout: ACTION_TIMEOUT });
        return 'Selected.';
      case 'read': {
        const attribute = typeof input.attribute === 'string' ? input.attribute : null;
        const items = await this.locate(target).evaluateAll((elements, attr) => {
          return elements.slice(0, 60).map(el => {
            const field = el as HTMLInputElement;
            const isField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
            const item: Record<string, unknown> = isField ? { value: field.value } : { text: ((el as HTMLElement).innerText ?? '').replace(/\s+/g, ' ').trim() };
            if (field.disabled) item.disabled = true;
            if (attr) item[attr] = el.getAttribute(attr);
            return item;
          });
        }, attribute);
        return JSON.stringify({ count: await this.locate(target).count(), items });
      }
      case 'wait':
        await this.page.waitForTimeout(Math.min(Math.max(Number(input.ms) || 0, 0), 3000));
        return 'Waited.';
      default:
        throw new Error(`Unknown tool "${name}"`);
    }
  }
}
