import fs from 'fs';
import path from 'path';
import type Anthropic from '@anthropic-ai/sdk';
import type { Locator, Page } from '@playwright/test';
import { BrowserTools, TARGET_SCHEMA, TOOLS, type Target } from './browser-tools';
import type { EtApp } from './et-charters';

/**
 * Tools for exploratory sessions: the TC tools (without report_result) plus evidence, console,
 * navigation and finding tools. The guide §4 guardrails are also enforced here, so a session
 * cannot break them even if the model ignores the prompt.
 */
const finding = {
  type: 'object',
  properties: {
    variant: { type: 'string', description: 'Where it happens, plus "not on baseline" / "also on baseline" / "baseline not checked".' },
    area: { type: 'string', description: 'Screen and URL.' },
    title: { type: 'string', description: 'One line.' },
    expected: { type: 'string', description: 'What the oracle says. Quote AC or baseline values exactly.' },
    actual: { type: 'string', description: 'What happened. Quote on-screen text exactly.' },
    oracle: { type: 'string', enum: ['AC', 'baseline', 'self-consistency', 'general'] },
    oracle_ref: { type: 'string', description: 'e.g. "AC-5.1", or the baseline value used. Empty if none.' },
    steps: { type: 'array', items: { type: 'string' }, description: 'Numbered steps from a fresh browser context, inputs written exactly.' },
    evidence: { type: 'array', items: { type: 'string' }, description: 'Screenshot file names returned by screenshot, console errors, failed requests.' },
    classification: { type: 'string', enum: ['defect candidate', 'spec question', 'environment', 'data'] },
    severity: { type: 'string', enum: ['Critical', 'Major', 'Minor', 'Trivial'] },
    reproduced: { type: 'string', description: 'e.g. "yes x2", "once only".' },
    notes: { type: 'string', description: 'Related findings; mark guessed causes [INFERENCE].' },
  },
  required: ['variant', 'area', 'title', 'expected', 'actual', 'oracle', 'oracle_ref', 'steps', 'evidence', 'classification', 'severity', 'reproduced', 'notes'],
} as const;

export const ET_TOOLS: Anthropic.Beta.BetaTool[] = [
  ...TOOLS.filter(tool => tool.name !== 'report_result' && tool.name !== 'navigate'),
  {
    name: 'navigate',
    description: 'Opens a path on the site under test (e.g. "/inventory.html", "/#/contact"), or a full URL on the site or its baseline. Other sites are blocked.',
    input_schema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] },
  },
  {
    name: 'go_back',
    description: 'Browser back button.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'reload',
    description: 'Reloads the current page.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'press_key',
    description: 'Presses a key (e.g. "Tab", "Enter", "Escape", "ArrowDown"), on the target if given, else on the focused element. Returns what has focus afterwards.',
    input_schema: { type: 'object', properties: { key: { type: 'string' }, target: TARGET_SCHEMA }, required: ['key'] },
  },
  {
    name: 'hover',
    description: 'Moves the mouse over one element.',
    input_schema: { type: 'object', properties: { target: TARGET_SCHEMA }, required: ['target'] },
  },
  {
    name: 'set_viewport',
    description: 'Changes the browser window size: "desktop" (1280x720) or "mobile" (390x844).',
    input_schema: { type: 'object', properties: { size: { type: 'string', enum: ['desktop', 'mobile'] } }, required: ['size'] },
  },
  {
    name: 'screenshot',
    description:
      'Saves a screenshot of the current page as evidence and returns its file name. Take one right after you see a finding, and the matching one on the baseline. Whether you also get to see the image is stated in the result.',
    input_schema: {
      type: 'object',
      properties: {
        label: { type: 'string', description: 'Short label of what it shows, e.g. "overview-total" or "overview-total-baseline". Do not put finding IDs in it.' },
        full_page: { type: 'boolean', description: 'Whole scrollable page instead of the visible part. Default false.' },
      },
      required: ['label'],
    },
  },
  {
    name: 'console_errors',
    description: 'Returns JavaScript errors, console errors and failed network requests (4xx/5xx, aborted) seen since the last call, then clears the list.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'log_finding',
    description: 'Records one finding (guide §6). Call it as soon as a finding is confirmed; do not wait for the end of the session. Returns the finding ID.',
    input_schema: finding,
  },
  {
    name: 'end_session',
    description: 'Ends the session with the wrap-up notes (guide §3.3). Call it exactly once, as your last action.',
    input_schema: {
      type: 'object',
      properties: {
        notes: { type: 'array', items: { type: 'string' }, description: 'Time-ordered notes: path taken, what was observed, values read on screen.' },
        looked_solid: { type: 'array', items: { type: 'string' }, description: 'Ideas tried that produced no finding.' },
        not_explored: { type: 'array', items: { type: 'string' }, description: 'Charter ideas not reached, each with the reason.' },
        stopped_before: { type: 'array', items: { type: 'string' }, description: 'Actions not taken because of a guardrail.' },
        next_sessions: { type: 'array', items: { type: 'string' }, description: 'Proposed next sessions: area plus reason.' },
        confidence: { type: 'string', enum: ['High', 'Medium', 'Low'] },
      },
      required: ['notes', 'looked_solid', 'not_explored', 'stopped_before', 'next_sessions', 'confidence'],
    },
  },
];

/** Per-app guardrail rules checked before a click or an Enter key press (guide §4.2). */
type ElementInfo = { tag: string; type: string; role: string; text: string; href: string };
type Rule = { reason: string; test: (el: ElementInfo, url: string) => boolean };
const isButton = (el: ElementInfo) => el.tag === 'BUTTON' || el.role === 'button' || (el.tag === 'INPUT' && /^(submit|button)$/.test(el.type));

const RULES: Record<EtApp, Rule[]> = {
  saucedemo: [],
  toolshop: [
    { reason: 'final order confirm', test: el => isButton(el) && /\bconfirm\b/i.test(el.text) },
    { reason: 'registration submit', test: (el, url) => isButton(el) && /register/i.test(el.text) && /register/i.test(url) },
    { reason: 'favorites change', test: el => /favou?rite/i.test(el.text) },
    { reason: 'account data change', test: el => isButton(el) && /(update|change password|save|delete)/i.test(el.text) },
    { reason: 'invoice download', test: el => /download/i.test(el.text) },
  ],
  realworld: [
    { reason: 'sign-up submit', test: el => isButton(el) && /sign up/i.test(el.text) },
    { reason: 'posting an article', test: el => isButton(el) && /publish/i.test(el.text) },
    { reason: 'posting a comment', test: el => isButton(el) && /post comment/i.test(el.text) },
    { reason: 'follow', test: el => isButton(el) && /follow/i.test(el.text) },
    { reason: 'favorite / like', test: el => isButton(el) && (/favorite/i.test(el.text) || /^\s*\d+\s*$/.test(el.text)) },
    { reason: 'deleting or editing content', test: el => isButton(el) && /(delete|update|edit article)/i.test(el.text) },
  ],
};

export type EtGuardOptions = {
  app: EtApp;
  /** Toolshop shared account: the only password that may be typed, and whether this charter may use the account. */
  sharedAccount?: { email: string; password: string; allowed: boolean };
  /** Origins besides the site under test that may be opened (the baseline build for Toolshop). */
  otherOrigins: string[];
  /** Where screenshots go, and the file name prefix (session ID). */
  evidenceDir: string;
  evidencePrefix: string;
  /** Send screenshots back to the model as images (layout charters only; ~1.5k tokens each). */
  imagesToModel: boolean;
};

export type ToolOutput = string | Anthropic.Beta.BetaToolResultBlockParam['content'];

export class EtBrowserTools extends BrowserTools {
  private errors: string[] = [];
  private shots = 0;
  readonly blocked: string[] = [];
  readonly screenshots: string[] = [];
  /** Set when a stop condition from guide §7 is hit (e.g. the shared account login failed). */
  abortReason: string | null = null;
  /** ID the next log_finding will get, shown with each screenshot so file names and findings line up. */
  nextFindingId: () => string = () => '';

  constructor(page: Page, origin: string, private options: EtGuardOptions) {
    super(page, origin);
    page.on('pageerror', error => this.errors.push(`pageerror: ${error.message.split('\n')[0]}`));
    page.on('console', message => {
      if (message.type() === 'error') this.errors.push(`console.error: ${message.text().slice(0, 300)}`);
    });
    page.on('requestfailed', request => this.errors.push(`request failed: ${request.method()} ${request.url()} (${request.failure()?.errorText ?? 'unknown'})`));
    page.on('response', response => {
      const status = response.status();
      if (status < 400) return;
      const request = response.request();
      this.errors.push(`HTTP ${status}: ${request.method()} ${response.url()}`);
      // Guide §7: the shared Toolshop account must not be retried after a failed login.
      const shared = this.options.sharedAccount;
      if (shared && /\/users\/login/.test(response.url()) && (request.postData() ?? '').toLowerCase().includes(shared.email.toLowerCase())) {
        this.abortReason = `Toolshop shared account login failed (HTTP ${status}). Stop all logged-in work, no retries (guide §7).`;
      }
    });
  }

  /** Runs a tool and returns text, or text + image for screenshots. */
  async runEt(name: string, input: Record<string, unknown>): Promise<ToolOutput> {
    if (name === 'screenshot') return this.screenshot(input);
    return this.run(name, input);
  }

  private allowed(url: string): boolean {
    const origin = new URL(url).origin;
    return [this.origin, ...this.options.otherOrigins].some(allowed => new URL(allowed).origin === origin);
  }

  private block(reason: string): never {
    this.blocked.push(reason);
    throw new Error(`Blocked by guardrail: ${reason}. Record it as "stopped before" and move on.`);
  }

  private async describe(locator: Locator): Promise<ElementInfo> {
    return locator.evaluate(el => {
      // A click on an icon or span inside a button counts as a click on the button.
      const target = (el.closest('button, a, [role="button"], input[type="submit"], input[type="button"]') as HTMLElement | null) ?? (el as HTMLElement);
      const input = target as HTMLInputElement;
      const text = [target.innerText, input.value, target.getAttribute('aria-label'), target.getAttribute('title'), target.getAttribute('data-test')]
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      return { tag: target.tagName, type: (input.type || '').toLowerCase(), role: target.getAttribute('role') ?? '', text, href: target.getAttribute('href') ?? '' };
    });
  }

  private check(el: ElementInfo) {
    const url = this.page.url();
    for (const rule of RULES[this.options.app]) if (rule.test(el, url)) this.block(rule.reason);
    // Toolshop contact form: submitting empty or invalid values is allowed, a valid message is not.
    if (this.options.app === 'toolshop' && isButton(el) && /send/i.test(el.text) && /contact/i.test(url)) return 'contact-send';
    // Forgot password: a valid address would reset a real account's password (the shared account included).
    if (this.options.app === 'toolshop' && isButton(el) && /forgot-password/i.test(url)) return 'password-reset';
    return null;
  }

  private async contactFormWouldSend(): Promise<boolean> {
    return this.page.evaluate(() => {
      const form = document.querySelector('form');
      if (!form) return false;
      const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input:not([type="file"]):not([type="hidden"]), textarea, select')].filter(
        field => (field as HTMLElement).offsetParent !== null,
      );
      const allFilled = fields.length > 0 && fields.every(field => field.value.trim() !== '');
      const email = fields.find(field => /email/i.test(field.name + field.id + (field.getAttribute('data-test') ?? '')));
      const emailValid = !email || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim());
      return allFilled && emailValid;
    });
  }

  private async guardSubmit(el: ElementInfo) {
    const kind = this.check(el);
    if (kind === 'password-reset') {
      const values = await this.page.locator('form input').evaluateAll(els => els.map(input => (input as HTMLInputElement).value.trim()));
      if (values.some(value => /^[^@\s]+@[^@\s]+$/.test(value))) this.block('password reset with a valid address');
    }
    if (kind === 'contact-send' && (await this.contactFormWouldSend())) this.block('contact form with all fields valid would send a real message');
  }

  protected async execute(name: string, input: Record<string, unknown>): Promise<string> {
    const target = input.target as Target | undefined;
    switch (name) {
      case 'navigate': {
        const url = new URL(String(input.path), this.origin);
        if (!this.allowed(url.toString())) this.block('leaving the site under test');
        await this.page.goto(url.toString());
        return `Now at ${this.page.url()}`;
      }
      case 'click': {
        const locator = await this.one(target!);
        await this.guardSubmit(await this.describe(locator));
        const popup = this.page.context().waitForEvent('page', { timeout: 1500 }).catch(() => null);
        await locator.click({ timeout: 5_000 });
        const opened = await popup;
        if (opened) {
          // New tab (e.g. footer social links): report where it went, then close it (guide §4.1 #5).
          await opened.waitForLoadState('domcontentloaded').catch(() => {});
          const where = opened.url();
          await opened.close();
          return `Clicked. A new tab opened at ${where} and was closed (other sites are not explored). URL: ${this.page.url()}`;
        }
        if (!this.allowed(this.page.url())) {
          const where = this.page.url();
          await this.page.goBack().catch(() => {});
          return `Clicked. The link left the site to ${where}; went back (other sites are not explored). URL: ${this.page.url()}`;
        }
        return `Clicked. URL: ${this.page.url()}`;
      }
      case 'fill': {
        const text = String(input.text ?? '');
        const locator = await this.one(target!);
        const shared = this.options.sharedAccount;
        if (shared) {
          const type = await locator.evaluate(el => (el as HTMLInputElement).type ?? '');
          if (type === 'password' && text !== '' && text !== shared.password) this.block('a password other than the published one on Toolshop (the shared account locks)');
          if (text.toLowerCase() === shared.email.toLowerCase() && !shared.allowed) this.block('the shared Toolshop account in a charter that does not need it');
        }
        await locator.fill(text, { timeout: 5_000 });
        return 'Typed.';
      }
      case 'press_key': {
        const key = String(input.key);
        const locator = target ? await this.one(target) : null;
        if (/^enter$/i.test(key)) {
          // Enter submits forms, so the same rules as for clicking the form's submit button apply.
          if (locator) await locator.focus({ timeout: 5_000 });
          const submit = await this.page.evaluate(() => {
            const active = document.activeElement as HTMLElement | null;
            if (!active || active === document.body) return null;
            if (/^(BUTTON|A)$/.test(active.tagName) || active.getAttribute('role') === 'button') return 'self';
            const form = active.closest('form');
            if (!form) return null;
            const button = form.querySelector<HTMLElement>('button[type="submit"], input[type="submit"], button:not([type])');
            if (!button) return null;
            button.setAttribute('data-et-submit', '1');
            return 'form';
          });
          if (submit === 'self') await this.guardSubmit(await this.describe(locator ?? this.page.locator(':focus')));
          if (submit === 'form') {
            const button = this.page.locator('[data-et-submit="1"]');
            const info = await this.describe(button.first());
            await button.evaluateAll(els => els.forEach(el => el.removeAttribute('data-et-submit')));
            await this.guardSubmit(info);
          }
        }
        if (locator) await locator.press(key, { timeout: 5_000 });
        else await this.page.keyboard.press(key);
        await this.page.waitForTimeout(200);
        const focus = await this.page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return 'nothing (body)';
          const name = el.getAttribute('aria-label') || el.innerText?.trim().slice(0, 60) || (el as HTMLInputElement).placeholder || el.getAttribute('data-test') || '';
          return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''} "${name}"`;
        });
        return `Pressed ${key}. Focus: ${focus}. URL: ${this.page.url()}`;
      }
      case 'go_back':
        await this.page.goBack({ timeout: 10_000 }).catch(() => {});
        return `Went back. URL: ${this.page.url()}`;
      case 'reload':
        await this.page.reload({ timeout: 30_000 });
        return `Reloaded. URL: ${this.page.url()}`;
      case 'hover':
        await (await this.one(target!)).hover({ timeout: 5_000 });
        return 'Hovered.';
      case 'set_viewport': {
        const size = input.size === 'mobile' ? { width: 390, height: 844 } : { width: 1280, height: 720 };
        await this.page.setViewportSize(size);
        return `Viewport is now ${size.width}x${size.height}.`;
      }
      case 'console_errors': {
        const errors = this.errors.splice(0);
        return errors.length ? errors.slice(0, 40).join('\n') + (errors.length > 40 ? `\n[${errors.length - 40} more]` : '') : 'None since the last call.';
      }
      default:
        return super.execute(name, input);
    }
  }

  private async screenshot(input: Record<string, unknown>): Promise<ToolOutput> {
    const label = String(input.label ?? 'shot').replace(/[^\w-]+/g, '-').slice(0, 40);
    const file = `${this.options.evidencePrefix}_${String(++this.shots).padStart(2, '0')}_${label}.png`;
    fs.mkdirSync(this.options.evidenceDir, { recursive: true });
    const buffer = await this.page.screenshot({ path: path.join(this.options.evidenceDir, file), fullPage: input.full_page === true });
    this.screenshots.push(file);
    const next = `The next finding you log will be ${this.nextFindingId()}.`;
    if (!this.options.imagesToModel) return `Saved ${file}. ${next} (Images are not shown to you in this charter; read the page with snapshot/read instead.)`;
    return [
      { type: 'text', text: `Saved ${file}. ${next} URL: ${this.page.url()}` },
      { type: 'image', source: { type: 'base64', media_type: 'image/png', data: buffer.toString('base64') } },
    ];
  }
}
