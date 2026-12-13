import { test as base, expect } from '@playwright/test';
import type { SauceUser } from '../utils/env';

export type Options = {
  /** Sauce Demo: the account this project logs in with */
  sauceUser: SauceUser;
  /** Toolshop: whether URLs use the /#/ form (buggy version) */
  hashRouting: boolean;
};

export const test = base.extend<Options & { route: (path: string) => string }>({
  sauceUser: ['standard_user', { option: true }],
  hashRouting: [false, { option: true }],
  /** Toolshop path → URL for the version. route('/contact') → '/contact' or '/#/contact' */
  route: async ({ hashRouting }, use) => {
    await use((path: string) => (hashRouting ? `/#${path}` : path));
  },
});

/** '$14.15' · 'Item total: $29.99' → 14.15 · 29.99 */
export function money(text: string): number {
  const m = text.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  if (!m) throw new Error(`Cannot read amount: "${text}"`);
  return Number(m[0]);
}

export { expect };
