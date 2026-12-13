import { test, expect, BUILDS } from '../../fixtures/toolshop-m1.fixture';

/**
 * Toolshop M1 release QA — security TCs 39–45 (OWASP Top 10 mapping in the sheet).
 * Non-destructive checks only (approved 2026-12-11): no scanners, no brute force, no repeated logins, no data left on the server.
 * Server-side checks give the same answer on every client, so they run on desktop Chrome only (other columns are N/A in the sheet).
 */
const serverSideOnly = () =>
  test.skip(!/chrome/.test(test.info().project.name), 'N/A: server-side check, run on PC Chrome only');

const LEAK = /(stack ?trace|exception|sqlstate|syntax error|laravel|symfony|\/var\/www|vendor\/|at [\w.$]+ \(.+:\d+:\d+\))/i;

test.describe('Security', () => {
  test('TC-39: http redirects to https and there is no mixed content', async ({ page, build }) => {
    serverSideOnly();
    const mixed: string[] = [];
    page.on('console', m => { if (/mixed content/i.test(m.text())) mixed.push(m.text()); });
    const host = new URL(BUILDS[build].baseURL).host;
    await page.goto(`http://${host}/`);
    await page.getByTestId('product-name').first().waitFor();
    expect.soft(page.url(), 'Final URL is https').toMatch(/^https:\/\//);
    expect(mixed, 'Mixed-content warnings').toEqual([]);
  });

  test('TC-40: Security response headers are present', async ({ page, build }) => {
    serverSideOnly();
    let api: Record<string, string> | null = null;
    page.on('response', r => { if (!api && /api[\w-]*\.practicesoftwaretesting\.com/.test(r.url())) api = r.headers(); });
    const doc = await page.goto(BUILDS[build].baseURL + '/');
    await page.getByTestId('product-name').first().waitFor();
    const h = doc!.headers();
    const report = (name: string, headers: Record<string, string>) => ({
      hsts: !!headers['strict-transport-security'],
      csp: !!headers['content-security-policy'],
      nosniff: (headers['x-content-type-options'] || '').toLowerCase() === 'nosniff',
      frame: !!headers['x-frame-options'] || /frame-ancestors/i.test(headers['content-security-policy'] || ''),
      name,
    });
    const page_ = report('page', h);
    const api_ = api ? report('api', api) : null;
    test.info().annotations.push({ type: 'measurement', description: JSON.stringify({ page: page_, api: api_ }) });
    for (const r of [page_, api_].filter(Boolean) as ReturnType<typeof report>[]) {
      expect.soft(r.hsts, `${r.name}: Strict-Transport-Security`).toBe(true);
      expect.soft(r.csp, `${r.name}: Content-Security-Policy`).toBe(true);
      expect.soft(r.nosniff, `${r.name}: X-Content-Type-Options: nosniff`).toBe(true);
      expect.soft(r.frame, `${r.name}: X-Frame-Options or CSP frame-ancestors`).toBe(true);
    }
  });

  test('TC-41: A script tag in the search keyword is shown as text', async ({ page, ts }) => {
    let dialog = false;
    page.on('dialog', d => { dialog = true; void d.dismiss(); });
    await ts.home();
    await ts.search('<script>alert(1)</script>');
    await page.waitForTimeout(1500);
    expect.soft(dialog, 'An alert dialog opened').toBe(false);
    await expect(ts.t('search-caption')).toContainText('<script>alert(1)</script>');
  });

  test('TC-42: SQL meta characters in the search keyword are handled as text', async ({ page, ts }) => {
    serverSideOnly();
    const kw = "' OR '1'='1";
    const serverErrors: string[] = [];
    page.on('response', r => { if (r.status() >= 500) serverErrors.push(`${r.status()} ${r.url()}`); });
    await ts.home();
    await ts.search(kw);
    await page.waitForTimeout(2000);
    await expect.soft(ts.t('search-caption')).toContainText(kw);
    expect.soft(serverErrors, 'Server errors (5xx)').toEqual([]);
    expect.soft(await page.locator('body').innerText(), 'Error or stack trace text on the page').not.toMatch(LEAK);
    const names = (await ts.names.allInnerTexts()).map(s => s.trim());
    expect(names.filter(n => !n.includes(kw)), 'Products listed that do not contain the keyword').toEqual([]);
  });

  test('TC-43: The login page handles the password safely', async ({ page, url, ts }) => {
    await page.goto(url('/auth/login'));
    await expect(ts.t('password')).toHaveAttribute('type', 'password');
    await ts.t('email').fill('not-registered-qa-sample@example.com');
    await ts.t('password').fill('Not-a-real-pass-1');
    const req = page.waitForRequest(r => r.method() !== 'GET' && /login/.test(r.url()), { timeout: 10_000 });
    await ts.t('login-submit').click();
    const r = await req;
    expect.soft(r.url(), 'Sent over https').toMatch(/^https:\/\//);
    expect.soft(r.url(), 'Password not in the URL').not.toContain('Not-a-real-pass-1');
    expect.soft(r.method(), 'Sent in the body').toBe('POST');
    const msg = await ts.t('login-error').innerText();
    expect(msg, 'Failure message does not reveal whether the email exists').not.toMatch(/not found|does not exist|no account|unknown (user|email)/i);
  });

  test('TC-44: The account page is not shown without login', async ({ page, url }) => {
    serverSideOnly();
    await page.goto(url('/account'));
    await expect(page).toHaveURL(/auth\/login/, { timeout: 10_000 });
    await expect(page.getByText('My account', { exact: true })).toHaveCount(0);
  });

  test('TC-45: Unknown pages and products do not expose internal details', async ({ page, url }) => {
    serverSideOnly();
    const bodies: string[] = [];
    page.on('response', async r => {
      if (/api[\w-]*\.practicesoftwaretesting\.com/.test(r.url()) && r.status() >= 400) bodies.push(await r.text().catch(() => ''));
    });
    await page.goto(url('/no-such-page'));
    await page.waitForTimeout(2000);
    expect.soft(await page.locator('body').innerText(), 'Unknown route page').not.toMatch(LEAK);
    await page.goto(url('/product/01ZZZZZZZZZZZZZZZZZZZZZZZZ'));
    await page.waitForTimeout(3000);
    expect.soft(await page.locator('body').innerText(), 'Unknown product page').not.toMatch(LEAK);
    for (const b of bodies) expect.soft(b, 'API error body').not.toMatch(LEAK);
  });
});
