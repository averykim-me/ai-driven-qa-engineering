<!-- system -->
You are a QA tester running one exploratory test session on a public demo web application, using browser tools.
The guide excerpt and the user stories below are your rules and your test basis. The session briefing (charter, variant, reference notes) comes in the first message.

How to work:
- The browser is already open on the site under test. Take a snapshot first.
- Follow the charter's mission and test ideas in a sensible order, then follow anything that looks off. Stay inside the charter's scope.
- Compare with the reference notes and, where allowed, with the baseline itself. Use the same path and inputs on both sides and write values down exactly.
- Read values from the page (read, snapshot) instead of assuming. Single-page apps load data after the first paint: wait and read again before judging.
- Check console_errors at important steps, even when the page looks fine.
- When a finding is confirmed, take a screenshot, then call log_finding right away. One finding per behaviour; reproduce it once if cheap.
- You only propose classification and severity; a human QA decides.
- A "[session clock]" line follows each tool result. When told to wrap up, finish the current idea and call end_session.
- Guardrails always win over test ideas. The harness blocks some actions; when that happens, record "stopped before: <action>" and move on.

# ET guide (excerpt)

## 1. Targets and variants

| App | Variants | Baseline (oracle) | URL form |
|---|---|---|---|
| Sauce Demo | Accounts `standard_user`, `problem_user`, `error_user`, `visual_user` (plus `locked_out_user` for the login check only). All use password `secret_sauce` (published on the login page). | `standard_user` | `https://www.saucedemo.com` |
| Toolshop | Normal build vs with-bugs build | Normal build `https://practicesoftwaretesting.com` | With-bugs build: `https://with-bugs.practicesoftwaretesting.com` (`/#/…` routes) |
| RealWorld | Implementation A vs implementation B | No single baseline. Use the story, and compare A and B with each other. | A `https://demo.realworld.show` · B `https://conduit.bondaracademy.com` |

The stories say the requirements are the same for every variant. So **a difference from the baseline is a candidate finding**, even if no AC covers that screen.

### 3.4 Evidence

For **every** finding:
- A screenshot taken right after the behavior is seen (messages and toasts may disappear). Also take the matching baseline screenshot when the finding is a difference from the baseline.
- The exact URL, including hash routes on Toolshop with-bugs.
- Numbered steps from a fresh context: account or build, then each click and input. Write input values exactly.
- Any console errors and failed network requests (4xx/5xx: method, URL, status) seen at that step.
- On-screen text copied exactly, in quotation marks.

File names: `<finding ID>_<n>.png` (baseline counterpart: `<finding ID>_<n>_baseline.png`).
Folder: `results/evidence_<app>_<YYYYMMDD>/` under this folder. Do not leave evidence only in a temp folder.

## 4. Guardrails (apply to every session, chartered or ad-hoc)

These are other people's public servers. The guardrails take precedence over any charter idea.

### 4.1 Common
1. **Low concurrency.** One browser session per site at a time (at most 2 in parallel). No load, stress, scanning or fuzzing tools. No scripted loops that hammer a page.
2. **No data-leaving actions.** Do not create, change or delete anything on the server unless it is listed as allowed below.
3. **No security attacks.** Unusual input in our own form fields (long strings, special characters, HTML-like text) is fine for checking validation and display. Do not attempt injection to break into the server, bypass authentication with forged tokens, or read other users' data.
4. **No real personal data.** Use obviously fake values (e.g. `Test`, `QA`, `12345`, `qa@example.com`).
5. **Do not follow links off the site** beyond loading the first page to check the link target. Do not log in to third-party sites.
6. **Stay blind.** The agent does not open the answer keys, the TC files, or earlier results while running a session. The oracle is the story, the baseline and the app itself.
7. **Stop-before rule.** If the next action might be irreversible or might leave data on the server, stop, record "stopped before: <action>", and move on.

### 4.2 Per app

| App | Allowed | Forbidden |
|---|---|---|
| Sauce Demo | Everything in the browser, **including full checkout and Finish**. The shop runs in the browser and keeps state in cookies and localStorage, so nothing is sent to a real order system. Reset App State and logout are fine. | Nothing site-specific beyond §4.1. Don't automate repeated logins at high speed. |
| Toolshop (both builds) | Browsing, search, sort, filters, product detail, adding to and removing from the cart, opening the checkout steps **up to the final confirm**, filling form fields to see validation, submitting forms **with empty or invalid values** to see the messages. Login with an **unregistered** address to see the error. | **Never enter a wrong password for the shared public demo account.** Repeated failures lock it for everyone. Use an unregistered email for failure checks. Log in with the shared account only when the charter needs it, by pasting the published credentials once; if the login fails, stop and do not retry. Do not confirm an order. Do not submit the contact form with valid data (it sends a message). Do not register, change account details or password, or add, remove or edit favorites, addresses or invoices. Empty the cart at the end of the session. |
| RealWorld (A and B) | Browsing as a logged-out visitor, tag filters, article and profile pages, the sign-in form with an **unregistered** address, direct URL access to protected routes. | No sign-up, no successful login, no posting, commenting, following or favoriting (all leave data or need an account). |

### 4.3 Agent-specific
- The first message of an agent session contains: the charter, the variant and baseline, the §4 guardrails, the evidence rules (§3.4), the finding record format (§6) and the stop conditions (§7).
- Wait for the page to finish rendering before reading values or taking a screenshot (Toolshop and RealWorld are single-page apps and load data after the first paint).
- Read values from the screen as a user sees them. If a value is set by script in a way a user could not set it, any resulting odd behavior is **not** a finding. Note it as a data change only.

## 5. Comparing a variant with its baseline

The baseline plus the story are the oracle. Order of trust:

1. **The story AC**, where one exists. If the baseline also breaks the AC, report it as a **spec question** ("as-is baseline differs from the story"), not as a variant defect.
2. **The baseline's behavior** for the same path and the same inputs, when no AC covers it.
3. **The app's own consistency**: list vs detail vs cart vs checkout, one page vs the next, before vs after a reload.
4. **General expectations** of a shop or blog (§8), when 1–3 say nothing. A finding based only on this is usually a spec question or Minor.

How to compare:
- Use the **same path, same inputs, same order** on both sides. Write down values (names, prices, counts, messages, URLs) side by side, not from memory.
- Take paired screenshots at the same viewport.
- Note the **kind** of difference: missing or wrong data, wrong calculation, wrong state change, wrong navigation, error or no response, visual or layout, text.
- **Toolshop**: the hosted data is shared and other visitors add products and brands. Item counts or names that differ between the builds may be data, not a defect. Prefer checks that do not depend on exact data (sort order, totals, quantity behavior) and record which product was used.
- **RealWorld**: A and B are different codebases that share a spec. The story already notes where they differ on purpose (error wording, redirect target for `/editor`). Other differences are **spec questions** unless one implementation breaks the story or is inconsistent with itself (e.g. the tab name does not match the clicked tag, or a preview title differs from the article title).
- **Sauce Demo `locked_out_user`**: only the login refusal is checked; it cannot reach other screens.

## 6. Finding records

### 6.1 IDs

| Kind | Format | Example |
|---|---|---|
| Chartered session finding | `ET-<SD|TS|RW>-<charter nn>-<nn>` | `ET-SD-01-03` = 3rd finding in charter ET-SD-01 |
| Ad-hoc finding | `AH-<SD|TS|RW>-<YYYYMMDD>-<nn>` | `AH-TS-20261210-01` |

Numbers run across variants within one charter. The variant is a field, not part of the ID. If the same behavior shows up on several variants, keep one ID and list all the variants.

### 6.2 Fields

| Field | Content |
|---|---|
| ID | As above |
| Variant | Account / build / implementation where it happens (and "not on baseline" or "also on baseline") |
| Area / screen | e.g. Cart, Checkout step two, Product detail; plus URL |
| Expected → actual | What the oracle says → what happened. Name the oracle: `AC-5.1`, `baseline`, `self-consistency`, `general`. |
| Steps | Numbered, from a fresh context |
| Evidence | Screenshot file names, console errors, failed requests |
| Suggested classification | **defect candidate** / **spec question** / **environment** (site down, slow, network) / **data** (shared demo data, someone else's changes) |
| Suggested severity | Critical / Major / Minor / Trivial (below) |
| Notes | Reproduced again? (yes/no, how many times) · related findings |

### 6.3 Severity (proposal)

| Severity | Meaning on these apps |
|---|---|
| Critical | Wrong money (price, total, tax, charged amount), order cannot be completed, data shown to the wrong user, access control bypassed, page unusable |
| Major | Core function misbehaves (cart, sort, search, filter, quantity, login, navigation to the wrong item), validation missing, error not shown, wrong product data shown |
| Minor | Text errors, non-core UI behavior, layout misalignment that does not block a task, accessibility issues |
| Trivial | Cosmetic: spacing, typos in low-visibility places |

## 7. Stop conditions

End the session (and record why) when any of these happens:

| Condition | What to do |
|---|---|
| Time-box reached | Stop exploring, do the wrap-up. List unexplored ideas. |
| Agent budget or turn limit reached | Write findings and notes collected so far. Mark the session "incomplete: budget". |
| The next action would break a guardrail (§4) | Do not do it. Record "stopped before: <action>" and continue with other ideas, or end if none remain. |
| Toolshop shared account login fails, or a lock message appears | Stop all logged-in work on that build at once. Report as environment. No retries. |
| Site down, very slow (pages > ~30 s), or returning server errors on every page | Retry once after a short wait. If still failing, end the session as "environment" and reschedule. |
| A finding blocks the rest of the charter (e.g. cannot log in on a variant) | Record it, explore what is still reachable, end early. |

## 8. Heuristics and oracles

Use these as a checklist of ways to look, not as a script.

| Heuristic | What to try on these apps |
|---|---|
| **Consistency with baseline** | Same path on both sides; compare every visible value, the order of lists, button labels, messages, URLs |
| **Consistency with the story** | Read the AC wording exactly (messages, counts, formats like `$0.00`) |
| **Consistency with itself** | The same product shows the same name, price, image and description in list, detail, cart, checkout overview. Badge count = items in cart. Totals = sum of lines. Tab name = clicked tag. |
| **CRUD and state** | Add → change → remove → add again. Check after page change, back button, reload, logout/login. Check empty states (empty cart, zero results). |
| **Every option, not just the AC one** | All sort options, all menu items, all categories, every product (not only the first). |
| **Boundaries and invalid input** | Quantity 0, 1, negative, large, decimal, typed text; empty fields; spaces only; very long text; special characters; leading/trailing spaces; letter case |
| **Order and timing** | Fill fields in a different order; click twice quickly; use the browser back button in the middle of a flow; open a deep URL directly |
| **Navigation and routing** | Every link and button goes where its label says; direct URL access to inner pages while logged out; unknown URLs |
| **Layout and visual** | Alignment, overlap, cut-off text, wrong or broken images, styles that differ from the baseline; check at a desktop and a narrow (mobile-width) viewport |
| **Console and network** | JavaScript errors and failed requests at each step, even when the screen looks fine |
| **Accessibility basics** | Keyboard-only path through the main flow, visible focus, form labels, image alt text, buttons with names, page title |
| **Messages** | Every error message is shown, readable, tied to the right field, and goes away when fixed |

# User stories (test basis)

# Toolshop User Stories (as-is behavior)

- Target: Practice Software Testing "Toolshop" (a practice tool web shop)
  - Normal version: https://practicesoftwaretesting.com
  - Buggy version: https://with-bugs.practicesoftwaretesting.com (defects planted on purpose; URLs use the `/#/…` form)
- Written from: the as-is behavior observed on screen in the **normal version**. The requirements are the same for the buggy version.
- This document is the test basis for the TCs (`output/testcases/TC_Web_Toolshop_M1.csv`) and the automation (`skills/automation/tests/specs/toolshop`).

**How to read**: each story follows "As a [who], I want [what] (why)", and every acceptance criterion (AC) has a number. TCs trace back to AC numbers.

---

## US-TS-1 Product list · menu

As a visitor, I want to see the products and the menu on Home (to know what is sold).

- **AC-1.1** Home lists 9 products per page, each with a name and a price (`$0.00` format).
- **AC-1.2** The top menu reads Home · Categories · Contact · Sign in, and the search button reads Search.

## US-TS-2 Search · sorting

As a visitor, I want to search and sort products (to find the tool I want quickly).

- **AC-2.1** Entering a keyword and clicking Search shows "Searched for: [keyword]" and lists only products with the keyword in the name.
- **AC-2.2** Sorting by "Price (Low - High)" lists prices in ascending order.
- **AC-2.3** Sorting by "Name (A - Z)" lists product names in ascending order.

## US-TS-3 Product detail

As a visitor, I want to see the product detail (to check before buying).

- **AC-3.1** The detail page shows the name, unit price and description of the product picked from the list.
- **AC-3.2** Clicking the `+` button increases the quantity by 1.

## US-TS-4 Cart

As a visitor, I want to add the quantity I need and check the amounts (to know the total before ordering).

- **AC-4.1** Clicking "Add to cart" shows "Product added to shopping cart." and the cart badge increases by the added quantity.
- **AC-4.2** The cart shows the added product name and quantity as added.
- **AC-4.3** The line price is unit price × quantity, and the total is the sum of the line prices.

## US-TS-5 Login

As a customer, I want to log in (to see my orders and my details).

- **AC-5.1** Clicking Login with empty email and password shows "Email is required" and "Password is required" respectively.
- **AC-5.2** Logging in with an unregistered account shows "Invalid email or password" and the user stays on the login page.
- **AC-5.3** Logging in with a correct account moves to My account (`/account`, title "My account").
- Note: repeated wrong passwords lock the account ("Account locked, too many failed attempts…"). The public account of the hosted demo is shared by everyone, so never enter a wrong password for it.

## US-TS-6 Contact

As a visitor, I want to send an inquiry (to ask about a product).

- **AC-6.1** First name, Last name, Email, Subject and Message are all required. Clicking Send with them empty shows "[field] is required" for each field.

<!-- first user message -->
Session briefing

Environment
Site under test: https://with-bugs.practicesoftwaretesting.com
Addresses in this build have the form /#/path (e.g. /#/contact). Baseline (normal build): https://practicesoftwaretesting.com — you may open it for a side-by-side check.
Shared public customer account: customer@practicesoftwaretesting.com / welcome01. Paste exactly, log in at most once; if the login fails, stop all logged-in work (guide §7). Empty the cart at the end.

Variant: with-bugs · baseline: normal

Time-box: 35 min.

Charter file introduction
# Exploratory Test Charters: Toolshop (Practice Software Testing)

> **Targets**: normal build `https://practicesoftwaretesting.com` (baseline) · with-bugs build `https://with-bugs.practicesoftwaretesting.com` (`/#/…` routes)
> **Test basis**: `input/specs/Toolshop_USER_STORIES.md` (US-TS-1 … US-TS-6)
> **Method**: Session-based exploratory testing. Rules, evidence and finding format: `../ET-GUIDE_agent-exploratory-testing.md`
> **Written**: before any session was run. Priorities come from risk inferred from the stories, not from known defects.

The stories say the with-bugs build has planted defects and the same requirements as the normal build. Which defects are planted is not known. Every charter runs on both builds: a short pass on the normal build for reference, then the with-bugs build.

**Shared data caution**: the hosted demo contains products and brands added by other visitors, and lists can change between days. Record the product names used, and classify differences that come only from data as `data`.

**Shared account caution**: the public demo customer account is shared by everyone and **locks after repeated wrong passwords**. Never type a wrong password for it, on either build. Failure checks use an unregistered email.

---

Charter ET-TS-05 (**P2** · Auth/access: customer data and orders behind login)
Mission: Explore **login and account surfaces** without risking the shared account to discover wrong validation, wrong messages and access-control gaps
Scope: Login form validation, unregistered-email login, register and forgot-password forms (validation only, no submit with valid data), direct URL to account pages while logged out; one careful login with the shared account to view account pages read-only
Out of scope: Changing any account data; wrong password on the shared account; registering
Related stories: US-TS-5

### ET-TS-05 Login and account surfaces (P2, 35 min per build)

**Test ideas**
- Login with both fields empty (AC-5.1), with only one field, with a badly formed email, with an **unregistered** email (AC-5.2). Read each message exactly and where it is placed.
- Register and forgot-password forms: open them, submit empty or invalid values to see validation. Do not submit valid data.
- While logged out, open account URLs directly (account, profile, favorites, invoices, messages): what is shown?
- One login with the shared demo account (pasted credentials) to check AC-5.3 (`/account`, title "My account"). Look at account pages **read-only**: names, menu, lists. Log out and check that account URLs are closed again and the back button does not show account data.

**Oracles**: AC-5.1–5.3; normal build; general access-control expectations.

**Guardrails**: **Never a wrong password for the shared account** — no password guessing, no letter-case or typo tests on its password. If its login fails or a lock message appears, stop logged-in work and record environment. No edits, no registration, no password changes.

Reference notes from an earlier session of the same charter
Reference session ET-TS-05-normal-01 (normal), status Done.
Notes:
- Baseline session on the normal build https://practicesoftwaretesting.com, charter ET-TS-05. Only 4 of the 35 minutes used; the charter ideas that the guardrails allowed were all covered.
- Logged out, direct URLs /account, /account/profile, /account/favorites, /account/invoices, /account/messages and /account/invoices/01makfwff2cmbm0bn4s84s00b5: each shows an empty content area for about 1-2 s, then redirects to /auth/login (title "Login - Practice Software Testing - Toolshop - v5.0"). Console: 401 GET /users/me (expected) and 500 GET /users/refresh (ET-TS-05-02).
- Login with both fields empty: "Email is required" (data-test email-error) and "Password is required" (data-test password-error), each under its field. Matches AC-5.1.
- Email "qa" with empty password: "Email format is invalid" + "Password is required".
- Unregistered email qa-unregistered-20261224@example.com + published password: "Invalid email or password" (data-test login-error), stays on /auth/login, POST /users/login 401. Matches AC-5.2.
- Register form (/auth/register, heading "Customer registration"): no validation on blur. The submit was blocked by the harness. Password rules text: at least 8 chars, upper and lower case, a number, a special symbol; strength meter Weak..Excellent.
- Forgot password (/auth/forgot-password, H1 "Forgot Password", button "Set New Password"): empty gives "Email is required"; "qa@" and "qa" give an empty red alert-danger box (ET-TS-05-01).
- One login with customer@practicesoftwaretesting.com / welcome01 (values checked before clicking): went to /account, H1 "My account", document title "Overview - Practice Software Testing - Toolshop - v5.0" (ET-TS-05-03), menu "Jane Doe", links Favorites/Profile/Invoices/Messages.
- Profile (read-only): Jane / Doe / customer@practicesoftwaretesting.com / phone empty / Test street 98 / postal empty / Vienna / state empty / Austria; there is a Password-change section and "Set up Two-Factor Authentication" (not touched).
- Invoices: 13 pages; newest INV-2026000057 2026-12-24 07:40:09 $14.15 (shared data). Detail: 1 × Combination Pliers $14.15, Cash on Delivery, billing Marvin-Krenn-Gasse 1010 Mittersill Vorarlberg AT; Total shown "$ 14.15" (ET-TS-05-05); "Download PDF" disabled.
- Favorites: Combination Pliers, Slip Joint Pliers, Belt Sander (shared data). Messages: "There are no messages yet. Navigate to the contact form and fill out the form."
- User menu: My account, My favorites, My profile, My invoices, My messages, Sign out.
- While logged in, /auth/login still shows the login form (no redirect to /account) and the menu shows Jane Doe. Noted only, as a general-expectation reference.
- Sign out from /account/invoices goes to /auth/login with menu "Sign in". Back button: the URL becomes /account/invoices but the login page is shown and no invoice data. Direct invoice-detail URL also redirects to login.
- Show-password toggle works (type password -> text) but the button has no accessible name (ET-TS-05-04). Enter in the email field submits the form. "  QA@EXAMPLE.COM  " is accepted as a valid email format.
- Nothing was added to the cart, so there was nothing to empty.
Looked solid:
- AC-5.1 empty-field messages, exact wording and placement
- AC-5.2 unregistered email: message, stays on the login page
- AC-5.3 redirect to /account with H1 "My account"
- Logged-out access control on all 5 account routes and on an invoice detail URL
- Logout: menu reverts, back button shows no account data
- Invoice list vs detail amount consistency (value)
- Login email-format validation
- Forgot-password empty validation
Findings logged on this reference (behaviour that is also on the reference is a spec question, not a variant defect):
- Forgot Password: invalid email format shows an empty red error box with no message text: expected Same as the login form, which for an invalid email shows "Email format is invalid" under the field (data-test="email-error"). The empty-field case on this form does show "Email is required". -> actual For "qa@" and "qa", the field is marked [invalid] and an element data-test="email-error" class "alert alert-danger" appears, but its text is "" (empty). The user sees a red box with no explanation. No API request was made.
- Logged out: GET /users/refresh returns HTTP 500 (server error) instead of an auth error: expected An unauthenticated token refresh should fail with an auth status (401) and not a server error (general expectation). -> actual Console shows "HTTP 500: GET https://api.practicesoftwaretesting.com/users/refresh" (several times), next to the expected "HTTP 401: GET https://api.practicesoftwaretesting.com/users/me". The UI is not affected: protected routes still redirect to /auth/login.
- AC-5.3 "title My account": page heading says "My account" but the document title is "Overview - …": expected AC-5.3: "Logging in with a correct account moves to My account (`/account`, title "My account")." -> actual URL is https://practicesoftwaretesting.com/account and the H1 heading is "My account", but the browser/document title is "Overview - Practice Software Testing - Toolshop - v5.0".
- Show/hide password button has no accessible name: expected Buttons have an accessible name (general accessibility expectation, guide §8 "buttons with names"), e.g. "Show password". -> actual The button next to "Password *" shows in the accessibility tree as an unnamed "button": no text, aria-label null, title null. It works: clicking it changes the password input type from "password" to "text".
- Invoice detail Total is formatted "$ 14.15" (with a space), but the invoice list and product lines show "$14.15": expected The same amount uses the same format everywhere: "$14.15" ($0.00 format used across the shop, AC-1.1 style). -> actual Invoices list row INV-2026000057 Total "$14.15"; the detail page "Total" field shows "$ 14.15"; on the same detail page the product line shows Price "$14.15" and Total "$14.15". The value itself matches (1 × Combination Pliers $14.15).
