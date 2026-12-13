# Exploratory and Ad-hoc Testing Guide: Public Sample Apps

> **Targets**: Sauce Demo · Toolshop (Practice Software Testing) · RealWorld (Conduit)
> **Method**: Session-based exploratory testing (SBET), plus ad-hoc sessions for quick checks
> **Executed by**: an LLM agent driving a browser, or a human tester. The rules are the same for both.
> **Test basis**: `input/specs/SauceDemo_USER_STORIES.md`, `Toolshop_USER_STORIES.md`, `RealWorld_USER_STORIES.md`
> **Charters**: `charters/ET-CHARTERS_SauceDemo.md`, `charters/ET-CHARTERS_Toolshop.md`, `charters/ET-CHARTERS_RealWorld.md`
> **Result format**: `templates/ET-RESULT_template.md`

The scripted TCs only check the acceptance criteria (AC) in the stories. These sessions look past the TCs: the screens, links, menus, sort options and forms a real shopper or visitor would also touch, plus the edge cases the ACs leave out.

---

## 1. Targets and variants

| App | Variants | Baseline (oracle) | URL form |
|---|---|---|---|
| Sauce Demo | Accounts `standard_user`, `problem_user`, `error_user`, `visual_user` (plus `locked_out_user` for the login check only). All use password `secret_sauce` (published on the login page). | `standard_user` | `https://www.saucedemo.com` |
| Toolshop | Normal build vs with-bugs build | Normal build `https://practicesoftwaretesting.com` | With-bugs build: `https://with-bugs.practicesoftwaretesting.com` (`/#/…` routes) |
| RealWorld | Implementation A vs implementation B | No single baseline. Use the story, and compare A and B with each other. | A `https://demo.realworld.show` · B `https://conduit.bondaracademy.com` |

The stories say the requirements are the same for every variant. So **a difference from the baseline is a candidate finding**, even if no AC covers that screen.

---

## 2. Exploratory session vs ad-hoc session

| | Exploratory session (chartered) | Ad-hoc session (unchartered) |
|---|---|---|
| Driven by | A charter: mission, scope, out of scope, variant, time-box | A question or a hunch ("does the cart survive a reload on the with-bugs build?") |
| Time-box | 20–45 min per charter per variant | 10–20 min, one topic |
| Planning | Charter written before the session, in risk order | None. Only the guardrails (§4) apply. |
| Notes | Full session sheet (§3.3) | Short: what was tried, findings, evidence |
| Output | ET-RESULT report (full form) | Ad-hoc section of the template (short form) |
| Findings IDs | `ET-<app>-<charter>-<nn>` | `AH-<app>-<YYYYMMDD>-<nn>` |
| Used here for | The planned sweep of each app and variant; the scored experiment run | Reproducing or narrowing a finding from a session; checking one variant quickly after a debrief; a site-is-up check before a session |

An ad-hoc session that finds something worth a deeper look should lead to a new charter in the next round, not a longer ad-hoc session.

---

## 3. Session-based test management

### 3.1 Flow

```
pick charter (risk order) → set up (fresh browser context, variant, evidence folder)
→ baseline pass (short, reference only) → variant exploration → record findings as they happen
→ wrap up notes → debrief → classify (human QA) → next-round charters
```

### 3.2 Time-box

| Phase | Share of time-box | Activity |
|---|---|---|
| Set-up | ~10% | Read the charter, open a fresh browser context (no cookies or localStorage), confirm the site is up, start notes |
| Baseline reference | ~15% | Walk the same path on the baseline (Sauce Demo `standard_user`, Toolshop normal build) and capture reference screenshots and values. On RealWorld, use the other implementation as the reference. |
| Exploration | ~55% | Follow the test ideas in the charter, then follow anything that looks off |
| Wrap-up | ~20% | Complete the finding records, list what was not explored, propose next sessions |

The time-box is **per charter per variant**. If the time-box ends mid-idea, stop and record the idea as "not explored".

### 3.3 Session sheet (notes kept during the session)

| Field | Content |
|---|---|
| Session ID | `<charter ID>-<variant>-<run nn>`, e.g. `ET-SD-01-problem_user-01` |
| Charter | Charter ID and mission |
| Tester | Agent (model, tool) or human name/role |
| Start / end | Timestamps |
| Environment | Browser and engine, viewport, OS, locale, time zone |
| Variant · baseline used | e.g. `error_user` vs `standard_user` |
| Notes (time-ordered) | Path taken, what was observed, values read on screen |
| Findings | IDs, in the order found |
| Not explored | Ideas from the charter not reached, with the reason (time, guardrail, site behavior) |
| Proposed next sessions | Area plus the reason |
| Confidence | High / Medium / Low, about the quality of the explored area |

### 3.4 Evidence

For **every** finding:
- A screenshot taken right after the behavior is seen (messages and toasts may disappear). Also take the matching baseline screenshot when the finding is a difference from the baseline.
- The exact URL, including hash routes on Toolshop with-bugs.
- Numbered steps from a fresh context: account or build, then each click and input. Write input values exactly.
- Any console errors and failed network requests (4xx/5xx: method, URL, status) seen at that step.
- On-screen text copied exactly, in quotation marks.

File names: `<finding ID>_<n>.png` (baseline counterpart: `<finding ID>_<n>_baseline.png`).
Folder: `results/evidence_<app>_<YYYYMMDD>/` under this folder. Do not leave evidence only in a temp folder.

### 3.5 Debrief

| When | Who | What |
|---|---|---|
| After each P1 charter (all its variants) | Agent output + QA lead | Read the findings and decide whether anything blocks the next charters (e.g. a guardrail came close to being broken, or the site was down) |
| After all charters for one app | QA lead (+ anyone reviewing the experiment) | Classify each finding (§6), look for clusters by screen or variant, choose next-round charters |

Debrief questions: What did we learn? What did we not cover, and why? Did the baseline behave as the stories say? Which ideas produced nothing and can be dropped?

---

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

---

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

---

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

### 6.4 Classification is a proposal

The agent (or tester) only **proposes** classification and severity. A human QA confirms each one into the project's final categories:

| Final category (human QA) | Meaning |
|---|---|
| Risk | Accepted as a real problem; goes into the risk list of the report |
| Not a defect | Expected behavior, tester error, or caused by the test itself |
| Expected-value change | The story or baseline expectation was wrong; update the basis |
| Out of scope | Real, but outside what this project tests (third-party pages, browser bugs, shared data) |

Until a human confirms it, a finding is not counted as a defect anywhere.

---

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

---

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

---

## 9. Reporting

- One result report per app per round, using `templates/ET-RESULT_template.md`.
- File name: `results/ET-RESULT_<SauceDemo|Toolshop|RealWorld>_<YYYYMMDD>.md`. Ad-hoc: `results/AH-RESULT_<app>_<YYYYMMDD>_<topic>.md`.
- Dates, ticket numbers and fix status are never guessed. If something is unknown, write "unknown".
- If a cause is guessed, mark it `[INFERENCE]`.
