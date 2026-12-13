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

# RealWorld (Conduit) User Stories — logged-out visitor

- Target: "Conduit", the blog app of the RealWorld project. It is a public example in which one spec is implemented in many frameworks.
  - Implementation A: https://demo.realworld.show (the RealWorld project's Angular demo)
  - Implementation B: https://conduit.bondaracademy.com (an implementation run by another team)
- Written from: the as-is behavior observed in both implementations. Behavior found in only one of them is left out.
- Scope: read-only behavior of a **logged-out visitor** only. Sign-up, writing articles and commenting are excluded because they leave data on someone else's demo server.
- This document is the test basis for the TCs (`output/testcases/TC_Web_RealWorld_M1.csv`) and the automation (`skills/automation/tests/specs/realworld`).

---

## US-RW-1 Article list

As a visitor, I want to see recent articles on Home (to pick something to read).

- **AC-1.1** The top menu has Home · Sign in · Sign up.
- **AC-1.2** The "Global Feed" tab lists at least 1 article preview (author · title · summary · tags).

## US-RW-2 Filter by tag

As a visitor, I want to narrow the articles down by a popular tag (to see only the topics I care about).

- **AC-2.1** Clicking a tag in Popular Tags selects a tab named after that tag.
- **AC-2.2** The list shows only articles with that tag.

## US-RW-3 Read an article

As a visitor, I want to read the whole article.

- **AC-3.1** Clicking a preview moves to `/article/…`, and the article title equals the preview title.
- **AC-3.2** While logged out, "Sign in or sign up to add comments on this article." is shown instead of the comment box.

## US-RW-4 Login

As a member, I want to log in (to write articles and comments).

- **AC-4.1** The "Sign in" button is disabled until an email and a password are entered.
- **AC-4.2** Logging in with an unregistered account shows an error message and the user stays on the login page.
  - The wording differs per implementation (A "credentials invalid" / B "email or password is invalid"). Both contain "invalid".

## US-RW-5 Access restriction

As an operator, I want to keep logged-out users from opening the editor.

- **AC-5.1** Accessing `/editor` directly while logged out does not show the editor.
  - Where the user is sent differs per implementation (A login page / B home). The spec does not define this.

<!-- first user message -->
Session briefing

Environment
Site under test: https://conduit.bondaracademy.com
Implementation: bondar-academy. The other implementation of the same spec is https://demo.realworld.show; you may open it to compare. Stay logged out.

Variant: bondar-academy · no baseline build: the story, self-consistency and the other implementation are the oracle

Time-box: 30 min.

Charter file introduction
# Exploratory Test Charters: RealWorld (Conduit)

> **Targets**: implementation A `https://demo.realworld.show` · implementation B `https://conduit.bondaracademy.com`
> **Test basis**: `input/specs/RealWorld_USER_STORIES.md` (US-RW-1 … US-RW-5), logged-out visitor only
> **Method**: Session-based exploratory testing. Rules, evidence and finding format: `../ET-GUIDE_agent-exploratory-testing.md`
> **Written**: before any session was run. Priorities come from risk inferred from the stories, not from known defects.

There is no baseline build here. A and B are separate implementations of the same spec. The oracle is: the story first, then each implementation's consistency with itself, then the other implementation. Differences the story already names (error wording, where `/editor` redirects) are not findings. Other A/B differences are **spec questions** unless one side breaks the story or contradicts itself.

The whole app is explored as a **logged-out visitor**. Sign-up, successful login, posting, commenting, following and favoriting are out of scope (they leave data on someone else's server or need an account).

---

Charter ET-RW-03 (**P1** · Auth/access: logged-out users must not reach writing or settings screens)
Mission: Explore **sign-in, sign-up forms and access restriction** without creating data to discover validation gaps and protected pages reachable while logged out
Scope: Sign-in button state, unregistered login, messages, sign-up form validation without a valid submit, direct URLs to `/editor`, `/settings`, edit URLs and other protected routes, back button
Out of scope: Successful login, sign-up submit with valid data
Related stories: US-RW-4, US-RW-5

### ET-RW-03 Sign-in, sign-up forms and access restriction (P1, 30 min per implementation)

**Test ideas**
- Sign in: button disabled with both empty, with only email, with only password; enabled with both (AC-4.1). Spaces only; badly formed email.
- Unregistered email + any password: error contains "invalid" and the user stays on the login page (AC-4.2). Is the password field cleared? Can the visitor retry?
- Sign-up form: field validation and button state with empty or invalid values only. **Never submit valid data.**
- While logged out, open `/editor` directly (AC-5.1), and also `/settings`, an editor URL with an article slug, and any other route that should need login. Record where each one goes and whether any form or user data is visible even briefly.
- Browser back after being redirected away from a protected route.
- Links between sign-in and sign-up ("Need an account?" / "Have an account?") go to the right page.

**Oracles**: AC-4.1–4.2, AC-5.1; general access-control expectations; the other implementation.

**Guardrails**: No successful login, no sign-up submit with valid data, no account creation. Use an obviously fake unregistered email.

Reference notes from an earlier session of the same charter
Reference session ET-RW-03-angular-demo-01 (angular-demo), status Done.
Notes:
- A /login, empty: Sign in disabled. Email only: disabled. Password only: disabled. Spaces only in both: disabled. AC-4.1 OK.
- Malformed email 'notanemail' + '12345': button enabled; submit shows 'email is invalid' and stays on /login.
- Unregistered 'qa.unregistered.20261210@example.com' + '12345': 'credentials invalid', stays on /login, POST api.realworld.show/api/users/login 401. Fields keep their values; retry works with click and with Enter. Enter with an empty password does not submit. AC-4.2 OK.
- Input types are email/password. No labels or aria-label, placeholders only (ET-RW-03-02, also on B).
- Sign-up: all empty, spaces only, or username + bad email with empty password → disabled. Username 'QA' + 'notanemail' + '1' → enabled; the harness blocked the submit.
- Links 'Need an account?' → /register and 'Have an account?' → /login are correct. The error is not carried over when moving between them or on back.
- Logged out on A: /editor → /login, /settings → /login, /editor/how-to-learn-javascript-efficiently → /login. No editor or settings form seen in the snapshots. AC-5.1 OK. Same redirect at mobile viewport.
- Back after the /editor redirect returns to Home with no redirect loop.
- /profile/johndoe/favorites is public, as expected. Article page for a visitor shows no edit/delete, only Follow/Favorite and the sign-in prompt for comments.
- /no-such-page → URL '/' with blank content and NG04002 error, on A and B (ET-RW-03-01). On B, /settings → '/' is also blank.
- Out of scope, noted only: /article/no-such-article-qa on A renders a blank body with no 'not found' message (API 404s).
Looked solid:
- Sign-in button state for every empty/spaces combination (AC-4.1)
- Unregistered login error and staying on /login (AC-4.2)
- Server-side email format validation on login
- Direct access to /editor, /settings and /editor/<slug> while logged out (AC-5.1)
- Back button after the protected-route redirect
- Sign-in ↔ sign-up links
- Error state not persisting across navigation
- Sign-up button state with empty or space-only fields
Findings logged on this reference (behaviour that is also on the reference is a spec question, not a variant defect):
- Unknown URL shows a blank page at "/" (header and footer only, no feed) and logs Angular router error NG04002: expected General expectation: an unknown route shows a "not found" page, or redirects to a fully rendered Home with Global Feed and Popular Tags. The story has no AC for unknown routes. -> actual The address bar shows "/" but the main area is empty. Only the nav (Home · Sign in · Sign up) and the footer render. There is no "Global Feed" tab, no article previews and no Popular Tags, even after waiting 3 s. Console: "ERROR y: NG04002: 'no-such-page' at Df.noMatchError …". Opening "/" from a normal link renders the full Home.
- Sign-in form fields have no visible or programmatic label; the placeholder is the only label: expected General accessibility expectation: each form field has a <label> or aria-label that stays visible or available after typing. -> actual No <label> elements and no aria-label on the inputs (CSS query "label, input[aria-label]" finds 0). The inputs only have placeholder="Email" and placeholder="Password". The visible hint disappears as soon as the user types.
