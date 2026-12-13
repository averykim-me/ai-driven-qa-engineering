/**
 * URLs of the targets (public sample apps) and their public test accounts.
 * All values are published by each site for practice. Override with environment variables if needed (e.g. Toolshop running in Docker).
 */
export const SAUCEDEMO_URL = process.env.SAUCEDEMO_URL || 'https://www.saucedemo.com';
/** Every Sauce Demo account shares one password (shown on the login page). */
export const SAUCEDEMO_PASSWORD = 'secret_sauce';
/** standard_user is the baseline (normal); the others have defects the site planted on purpose. */
export const SAUCEDEMO_USERS = ['standard_user', 'problem_user', 'error_user', 'visual_user'] as const;
export type SauceUser = (typeof SAUCEDEMO_USERS)[number];

export const TOOLSHOP = {
  /** Normal version */
  normal: { baseURL: process.env.TOOLSHOP_URL || 'https://practicesoftwaretesting.com', hashRouting: false },
  /** Version with intentional bugs — URLs use the /#/ form (hash routing) */
  withBugs: { baseURL: process.env.TOOLSHOP_BUGS_URL || 'https://with-bugs.practicesoftwaretesting.com', hashRouting: true },
} as const;

/**
 * Toolshop public customer account. The hosted demo is shared by everyone, and repeated wrong passwords lock the account.
 * → The login-success TC (TS-12) runs only when TOOLSHOP_LOGIN=1, and the login-failure TC does not use this account.
 */
export const TOOLSHOP_CUSTOMER = {
  email: process.env.TOOLSHOP_EMAIL || 'customer@practicesoftwaretesting.com',
  password: process.env.TOOLSHOP_PASSWORD || 'welcome01',
};
export const runToolshopLogin = process.env.TOOLSHOP_LOGIN === '1';

/** Different implementations of the same RealWorld (Conduit) spec — for measuring resilience to DOM differences */
export const REALWORLD = {
  angularDemo: process.env.REALWORLD_URL_A || 'https://demo.realworld.show',
  bondar: process.env.REALWORLD_URL_B || 'https://conduit.bondaracademy.com',
} as const;
