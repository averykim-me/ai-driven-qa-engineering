# Toolshop M1 release — QA completion report

> Date: 2026-12-12 · QA owner (public sample) · Procedure: QA completion-report steps 0–8 (internal workspace document, not included)
> **Source of the numbers**: the TC sheet `TC_Web_Toolshop_M1.xlsx` and the defect reports in `defects/` (TSBUG-nn, our Jira substitute). This report copies them; if the two disagree, **the TC sheet is right**.
> TC references: `TC#n` = the `TC-No` of the TC sheet. Defects: `TSBUG-nn`. Classification decisions: `06_risk-classification.xlsx` (decided by the QA owner on 2026-12-12).
> **Framing**: both builds are third-party public demos. The `with-bugs` build plays the RC, the `normal` build plays LIVE. Nothing can be fixed or deployed by us, so "fixed", "deploy" and "LIVE deploy confirmation" are marked *not applicable*.

| Item | Content |
|---|---|
| Target | Toolshop (Practice Software Testing) web — M1 release candidate |
| Scope | User stories US-TS-1–6 (product list · menu, search · sort, product detail, cart, login, contact) + performance and security checks (TC#33–45) + exploratory testing of cart and checkout (ET-TS-01 · 02) |
| Environments | RC `https://with-bugs.practicesoftwaretesting.com` → LIVE (baseline) `https://practicesoftwaretesting.com` |
| LIVE deploy confirmation | Not applicable (no deploy). LIVE was run with the same 45 TCs as a baseline on 2026-12-12 (§1.5) |
| Devices · browsers | PC Chrome (Chromium 1280 px) · Mac Safari column = Playwright WebKit on Windows 11 · Android = Pixel 7 emulation · iOS = iPhone 15 emulation (WebKit) |
| Period | ET 2026-12-09 → TC sheet with results 2026-12-11 → TC run 2026-12-12 00:07–00:50 KST → defect re-checks and classification 2026-12-12 |
| Test basis | `input/specs/Toolshop_USER_STORIES.md` (15 ACs) · sign-off criteria `01_signoff-criteria.md` |

---

## R. Risk summary — page 1

**Status: 🔴 Red** (`01_signoff-criteria.md`: TC completion 100%, pass rate 34.9% < 85%, open Major 17 on the RC) · **No Critical (severity 1).**

**Sign-off: ⏸ Pending — known-issue agreement needed from PM, Dev lead (16 items marked "decision needed").** Red is a sign-off only after the open issues are agreed as known issues with a post-release fix plan.
- Agreed → **Red sign-off** (release with known issues, fixed quickly after release).
- Not agreed → **No-Go** (no release of this RC).

Until the agreement is recorded in the Decision column, QA has not signed off and this report does not say Go.

Counts (TC rows): FAIL 28 · BLOCK 2 · N/T 0 · excluded 0 · waiting for deploy — n/a

| # | Sev. | Item (TC / ticket) | State | User impact (who · when · what fails) | What QA did | Decision needed (who) | Decision |
|---|---|---|---|---|---|---|---|
| 1 | Major | Mobile Filters button does not open (TSBUG-01, `TC#4–10` mobile, BLOCK in `TC#35·36·38·41`) | FAIL · open | Phone users cannot search or sort at all | Reproduced on Pixel 7 · iPhone 15 emulation, compared with LIVE | PM, Dev lead | ⬜ |
| 2 | Major | Cart amounts: line price $00.00 (TSBUG-03), total one cent short (TSBUG-17) | FAIL · open | Shoppers see wrong amounts before paying; the charged total can be 1 cent off | Reproduced 2026-12-12 ($60.41 for $60.42) | PM, Dev lead | ⬜ |
| 3 | Major | Cart quantity: + does nothing (TSBUG-02 · Minor), re-add lost (TSBUG-16), capped at 10 (TSBUG-19), 2.5 saved as 2 (TSBUG-20), delete does nothing (TSBUG-21) | FAIL · open | Shoppers cannot set or correct quantities, or remove items | Reproduced 2026-12-12 | PM, Dev lead | ⬜ |
| 4 | Major | Add to cart shows an error toast although it worked (TSBUG-04) | FAIL · open | Shoppers think the add failed and add again or leave | Reproduced | PM, Dev lead | ⬜ |
| 5 | Major | Payment step: same two fields for every method (TSBUG-25), invalid bank data enables Confirm (TSBUG-26), "Errror 304" method selectable (TSBUG-27), menu "User Data not found" (TSBUG-28), cart cannot be reopened during Payment (TSBUG-30) | ET finding · re-checked · open | Card, gift card and installment payments cannot be entered; invalid data reaches the final Confirm | Re-checked 2026-12-12 with one approved shared-account login; Confirm never clicked | PM, Dev lead | ⬜ |
| 6 | Major | Credit Card with all fields empty enables Check payment (SQ-04, also on LIVE) | spec question · open | An empty card form can be submitted | ET 2026-12-09 | PM, Dev lead | ⬜ |
| 7 | Major | No "Continue as Guest" on RC checkout (TSBUG-24) | ET finding · re-checked · open | Shoppers without an account cannot buy; LIVE allows guest checkout | Compared with LIVE 2026-12-12 | PM, Dev lead — **planning team to confirm intent** | ⬜ |
| 8 | Major | Search with SQL meta-characters lists unrelated products (TSBUG-06) | FAIL · open · not proven | Possible injection in search | Non-destructive check only | — (record only; developer check recommended) | record only |
| 9 | Major | Contact form can never be sent (TSBUG-08) · billing fields not validated (TSBUG-31) | FAIL · open | Customers cannot contact the shop; bad addresses are accepted | Reproduced | — (record only) | record only |
| 10 | Major | No security headers (TSBUG-14) · rejected decimal quantity breaks the cart sum (TSBUG-32) — **existing on LIVE** | open on LIVE too | Not introduced by this RC | Compared with LIVE | — (record only) | record only |

- Minor and Trivial open defects (record only) are in §2.3; details of every item: `defects/TSBUG-nn.md`, with RC / LIVE screenshots in `defects/evidence/`.
- **TSBUG-24 (no guest checkout on the RC)**: LIVE offers "Continue as Guest" on 2026-12-12, the RC does not. Decision needed; **the planning team must confirm** whether it was removed on purpose.

---

## 0. Terms

| Term | Definition | Formula |
|---|---|---|
| Target cells | All environment cells except N/A (N/A = check does not apply to that environment, set at design time) | 180 − 15 = 165 |
| **TC completion** | Cells filled with a result (sign-off criterion) | filled / all cells |
| Execution rate (script "수행률") | TC rows started | (PASS + FAIL + BLOCK) / target rows |
| **Pass rate** | Pass share of decided rows; BLOCK excluded | PASS / (PASS + FAIL) |

> Completion and pass rate are never merged into one number.

**Counting unit.** The TC sheet records the RC result in **4 environment columns**. A row is FAIL if any cell is FAIL, then BLOCK, then PASS. The row count is the main number; cells are given for reference.

---

## 1. Block ① — Results

### 1.1 Groups

| Group | What | TCs |
|---|---|---|
| **Functional (user stories)** | The 6 stories of M1 | `TC#1–32` |
| **Non-functional** | Performance (Core Web Vitals, response times, RC vs LIVE) and security (OWASP, non-destructive) | `TC#33–45` |
| **LIVE baseline** | The same 45 TCs on LIVE, to tell RC regressions from existing issues | not in the sheet (§1.5) |

### 1.2 Result table (TC rows)

| Group | Target | PASS | FAIL | BLOCK | N/T · blank | N/A | Completion | Pass rate |
|---|---|---|---|---|---|---|---|---|
| Functional | 32 | 10 | 22 | 0 | 0 | 0 | 100% | 31.3% |
| Non-functional | 13 | 5 | 6 | 2 | 0 | 0 | 100% | 45.5% |
| **Total (TC sheet)** | **45** | **15** | **28** | **2** | **0** | **0** | **100%** | **34.9%** |

> **Notes**
> - Numbers from `tc_xlsx_results.py` on `TC_Web_Toolshop_M1.xlsx`. Functional = Product list 10 (FAIL 8 · PASS 2) · Product detail 4 (FAIL 1 · PASS 3) · Cart 5 (FAIL 5) · Login 6 (FAIL 4 · PASS 2) · Contact 7 (FAIL 4 · PASS 3). Non-functional = Performance 6 (FAIL 4 · BLOCK 1 · PASS 1) · Security 7 (FAIL 2 · BLOCK 1 · PASS 4).
> - BLOCK 2 rows (`TC#36`, `TC#41`): the check could not be made on mobile because of TSBUG-01.
> - The QA owner classified TSBUG-09 (search response) as an expected-value change. `TC#35` and `TC#38` then carry no real FAIL and become BLOCK rows → pass rate 15 / 41 = **36.6%** for reference. The sheet keeps the raw result. Status is Red either way.
> - Exploratory testing (32 findings, 2026-12-09) is a separate set: it is the basis for §2 and is not added to this table.

**Environment cells (reference)**

| Environment | PASS | FAIL | BLOCK | N/A | Total |
|---|---|---|---|---|---|
| PC Chrome (Auto) | 22 | 23 | 0 | 0 | 45 |
| Mac Safari (Auto, WebKit on Windows) | 20 | 20 | 0 | 5 | 45 |
| Android (Pixel 7 emulation) | 12 | 24 | 4 | 5 | 45 |
| iOS (iPhone 15 emulation) | 14 | 22 | 4 | 5 | 45 |
| **Total** | **68** | **89** | **8** | **15** | **180** (target 165) |

N/A 15 = server-side security checks (`TC#39·40·42·44·45`) run once on PC Chrome.

### 1.3 Summary block check

The summary block of the TC sheet (rows 2–9) holds formulas (`COUNTIF` per result, `COUNTBLANK` for remaining) over `H14:K58`, including BLOCK and N/T. The file was written by script, so the formulas have no stored values for `tc_xlsx_results.py` to compare; they evaluate to the counts above when the sheet is opened in Excel.

### 1.4 Group ↔ TC mapping

| Group | TCs | Basis |
|---|---|---|
| Functional | `TC#1–10` list · search · sort · `TC#11–14` detail · `TC#15–19` cart · `TC#20–25` login · `TC#26–32` contact | US-TS-1–6 ACs; 12 human TCs + 20 merged LLM TCs (`02_llm-tc-triage.csv`) |
| Non-functional | `TC#33–38` performance · `TC#39–45` security | Core Web Vitals "good", QA thresholds, OWASP Top 10 (added 2026-12-11) |

> **Checkout and payment have no TC rows.** They were covered by exploratory testing only (§2). Next cycle: add TC rows for cart editing and checkout.

### 1.5 Automation — Playwright, RC and LIVE (2026-12-12 00:07–00:50 KST)

`skills/automation` · `npm run m1` (`playwright.config.toolshop-m1.ts`, retries 0) · full run 33 min + two re-runs after script fixes; a re-run replaces the earlier result of the same test.

| | Tests | Passed | Failed | Skipped | Executed | Pass share |
|---|---|---|---|---|---|---|
| RC (4 projects) | 180 | 68 | 97 | 15 | 165 | 41.2% |
| LIVE (4 projects) | 180 | 150 | 11 | 19 | 161 | 93.2% |
| **Total** | **360** | **218** | **108** | **34** | **326** | 66.9% |

> Executed = tests − skipped. Pass share = passed / executed. All 34 skips are N/A by design (server-side checks on PC Chrome only; the RC-vs-LIVE comparison on RC only) — no test was skipped for lack of time or a blocked step.

| Project | Passed | Failed | Skipped |
|---|---|---|---|
| rc-chrome | 22 | 23 | 0 |
| rc-safari | 20 | 20 | 5 |
| rc-android | 12 | 28 | 5 |
| rc-ios | 14 | 26 | 5 |
| live-chrome | 38 | 6 | 1 |
| live-safari | 39 | 0 | 6 |
| live-android | 34 | 5 | 6 |
| live-ios | 39 | 0 | 6 |

- RC failed\* 97: 89 are FAIL in the sheet; 8 are BLOCK (TSBUG-01 on mobile). Of the RC failures, **87 fail on RC only** and 10 fail the same way on LIVE.
- RC failed\* in `TC#35·38` (search timing): expected-value change by the QA owner (TSBUG-09), not a real FAIL.
- LIVE failed 11 — existing issues: `TC#27–29` send attempt with an empty required field (TSBUG-13), `TC#33–34` load metrics (TSBUG-15), `TC#39` http not redirected (LIVE only), `TC#40` security headers (TSBUG-14).
- Script defects found on the LIVE baseline were fixed before the re-runs (test data, case-insensitive search check, in-stock product choice, mobile filters, RC pagination markup) — `03_run-results.md` §4.
- The HTML report `playwright-report-toolshop-m1/` holds the last re-run only; numbers above come from `_build/*.json`.

### 1.6 Same TCs run by an LLM agent (PC Chrome, 2026-12-12)

The PC Chrome TCs were run a second time by an LLM agent that reads the page and acts like a manual tester: Claude Code CLI (`claude -p`, subscription login, no API key) with the Playwright MCP browser tools only, no selectors, one session per TC. Guards: published password only, once per TC; contact / order / payment / sign-up requests blocked; `TC#27–31` (contact send) not given to the agent. The agent run **changes no result in the TC sheet**; mismatches were classified by the QA owner. Detail: `07_agent-tc-run.md` (RC) · `07_agent-tc-run_live.md` (LIVE).

| | RC | LIVE | Total |
|---|---:|---:|---:|
| TCs run | 40 | 40 | 80 |
| Same verdict as Playwright | 36 / 40 | 36 / 39 | **72 / 79 (91%)** |
| Mismatch → bug the script missed | 2 (`TC#33` CLS 0.94, `TC#36` sort reversed) | 2 (`TC#33` CLS 0.26, `TC#45` version in footer) | **4** |
| Mismatch → agent error | 1 (`TC#42`: saw 9 unrelated products, judged PASS) | 1 (`TC#39`: browser HSTS redirect read as server redirect) | **2** |
| Mismatch → improvement | 1 (`TC#45`: unknown product id shows no not-found message) | – | 1 |
| BLOCKED (not counted) | 0 | 1 (`TC#38` RC-vs-LIVE comparison, N/A on LIVE) | 1 |
| Time · estimated cost | 23 min · $14.21 | 22 min · $14.44 | 45 min · $28.65 |

- Consequences already applied: TSBUG-10 reclassified to Risk — record only (from the RC `TC#33` result); TSBUG-15 note (LIVE Home CLS); new **TSBUG-35** (LIVE only, footer shows "v2.5 | Built 2026-11-26 | Angular 20.0.5").
- Reading: the agent checks what a human would see (the sort order inside a timing TC, layout shift, footer text), where the scripts check only what they were written for. Its two errors were both misreadings of evidence it had collected — every agent verdict still needs a QA decision.
- Cost is the CLI's own estimate on a subscription, not a bill. One run per TC (no repeats), so run-to-run variance is not measured.

---

## 2. Block ② — Open defects · not verified

### 2.1 Order of description (fixed)
Condition → what happens → user impact → basis → mitigation.

### 2.2 Fixed during QA
Not applicable: the RC is a third-party demo and no defect can be fixed or re-tested as fixed.

### 2.3 Open defects (RC)

Severity = confirmed by the QA owner (`06_risk-classification.xlsx`). 27 open on the RC: **Major 17 · Minor 8 · Trivial 2**. The ticket classified as expected-value change (TSBUG-09) is in §2.5 and not counted here.

| # | Ticket | Summary | Sev. | Class | Workaround |
|---|---|---|---|---|---|
| 1 | TSBUG-01 | Mobile Filters button does not open → no search / sort on phones | Major | decision needed | Use a desktop browser |
| 2 | TSBUG-02 | + on product detail does not increase the quantity | Minor | decision needed | Type the quantity |
| 3 | TSBUG-03 | Cart line price shows $00.00 | Major | decision needed | Total is correct |
| 4 | TSBUG-04 | Add to cart shows "Oeps, something went wrong." although it worked | Major | decision needed | Check the cart badge |
| 5 | TSBUG-16 | Adding a product already in the cart is lost | Major | decision needed | Change the quantity in the cart |
| 6 | TSBUG-17 | Cart total one cent short for some carts | Major | decision needed | — |
| 7 | TSBUG-19 | Cart quantity silently capped at 10 | Major | decision needed | — |
| 8 | TSBUG-20 | Decimal cart quantity 2.5 saved as 2 | Major | decision needed | — |
| 9 | TSBUG-21 | Cart delete button does nothing | Major | decision needed | — |
| 10 | TSBUG-25 | Payment step shows the same two fields for every method | Major | decision needed | Only Bank Transfer usable |
| 11 | TSBUG-26 | Bank Transfer accepts invalid data and enables Confirm | Major | decision needed | — |
| 12 | TSBUG-27 | "Errror 304 - Missing Payment Gateway" selectable with Confirm enabled | Major | decision needed | — |
| 13 | TSBUG-28 | User menu reads "User Data not found" after login | Major | decision needed | — |
| 14 | TSBUG-30 | Cart cannot be reopened during the Payment step | Major | decision needed | Start checkout again |
| 15 | TSBUG-24 | No "Continue as Guest" on RC checkout (LIVE offers it) — planning team to confirm intent | Major | decision needed | Create an account |
| 16 | TSBUG-05 | Login shows only "Invalid email or password" for empty / malformed input | Minor | record only | — |
| 17 | TSBUG-06 | Search with ' OR '1'='1 lists unrelated products | Major | record only | — |
| 18 | TSBUG-07 | Sorting reversed (price, name) | Minor | record only | Read the list in reverse |
| 19 | TSBUG-10 | Layout shift on the RC several times LIVE (Home CLS 0.94 in the agent run) | Minor | record only | — |
| 20 | TSBUG-08 | Contact form never sends (selected Subject ignored) | Major | record only | Contact by other means |
| 21 | TSBUG-11 | Menu typo "Contakt" | Trivial | record only | — |
| 22 | TSBUG-12 | Subject list contains error texts | Trivial | record only | — |
| 23 | TSBUG-18 | Cart accepts quantity 0 and keeps the line | Minor | record only | — |
| 24 | TSBUG-22 | Header logo broken (404) | Minor | record only | — |
| 25 | TSBUG-23 | Text errors "Sorth", "Serch", "Reltded products", "Total Total" | Minor | record only | — |
| 26 | TSBUG-29 | Billing: City of spaces shows an empty alert; proceed button has no label | Minor | record only | — |
| 27 | TSBUG-31 | Billing accepts invalid postcode / state and a 300-character address | Major | record only | — |

**#1 TSBUG-01 — Mobile Filters button does not open**
- Condition: any phone-size screen (Pixel 7, iPhone 15 emulation), Home.
- What happens: tapping Filters does nothing (`aria-expanded` stays false; the button has no target). Search and sort stay hidden.
- User impact: phone users cannot search or sort; they can still browse the list and open products.
- Basis: `TC#4–10` mobile FAIL, `TC#35·36·38·41` BLOCK; LIVE opens the panel. Confirmed Major (not Critical) by the QA owner because browsing works.
- Mitigation: none on the RC; desktop works.

**#2 Cart amounts — TSBUG-03 · TSBUG-17**
- Condition: any cart (03); some carts, e.g. Pliers $12.01 + Bolt Cutters $48.41 (17).
- What happens: every line total shows $00.00; the cart total is $60.41 instead of $60.42 (also $210.99 / $114.44 on 2026-12-09).
- User impact: shoppers cannot check line amounts; the charged amount may be one cent short.
- Basis: `TC#18–19`, ET-TS-01-06 · 09, ET-TS-02-06 · 08; LIVE correct. All wrong totals equal the floating-point sum cut off at the cent (hypothesis for the developer).
- Mitigation: none.

**#3 Cart quantity and removal — TSBUG-02 · 16 · 19 · 20 · 21**
- Condition: product detail and cart.
- What happens: + does nothing; a second add of the same product is lost; quantities above 10 become 10; 2.5 becomes 2; delete does nothing.
- User impact: shoppers cannot set the quantity they want or remove an item before paying.
- Basis: `TC#13·15·17`, ET-TS-01-07 · 08 · 11 · 12 · 14; all re-checked 2026-12-12 against LIVE.
- Mitigation: typing a quantity works up to 10.

**#4 TSBUG-04 — error toast on a successful add**
- Condition: Add to cart on any product.
- What happens: red toast "Oeps, something went wrong."; the badge increases and the product is in the cart.
- User impact: shoppers believe the add failed.
- Basis: `TC#15–16`; LIVE shows "Product added to shopping cart."
- Mitigation: none.

**#5 Payment step — TSBUG-25 · 26 · 27 · 28 · 30**
- Condition: logged in, checkout steps 3–4.
- What happens: every method shows only Account name / Account number; invalid values (`<b>x</b>`, `abc`) enable Confirm; an error option "Errror 304" can be chosen with Confirm enabled; menu reads "User Data not found"; the cart icon does not return to the cart.
- User impact: card, gift card and installment payments cannot be entered; invalid payment data reaches the final order button.
- Basis: ET-TS-02-10 · 12 · 13 · 14 · 15 (2026-12-09), re-checked 2026-12-12 after one approved login with the published shared account; order requests were blocked and Confirm was never clicked.
- Mitigation: none.

### 2.3b Open on LIVE too (existing, record only)

| Ticket | Summary | Sev. |
|---|---|---|
| TSBUG-13 | Contact form sends a request with an empty required field (Chromium) | Minor |
| TSBUG-14 | No security response headers on page and API | Major |
| TSBUG-15 | Product detail LCP > 2.5 s, CLS > 0.1 (Chromium) | Minor |
| TSBUG-32 | Rejected decimal quantity changes the line total; lines no longer add up | Major |
| TSBUG-33 | Cart page logs many TypeErrors (console only) | Minor |
| TSBUG-34 | Invalid Card Holder Name shows an empty red alert | Minor |
| TSBUG-35 | **LIVE only** (not in this RC): footer shows app version, build date and Angular version — found by the agent run (§1.6) | Minor |

Spec questions on LIVE behaviour (record only, PO to confirm): SQ-01 delete button has no accessible name · SQ-02 eco discount rule undocumented · SQ-03 Street of spaces accepted · SQ-05 empty / long Street gives no message (all Minor). SQ-04 (empty card form enables Check payment, Major) is **decision needed** — risk table #6.

### 2.4 Not verified (limits of this run)

| # | Not verified | Reason | Risk | Plan (who · when · how) |
|---|---|---|---|---|
| 1 | Real Safari on a MacBook (Mac Safari column ran on WebKit under Windows) | No Mac in this run | Medium | QA · before the next cycle · `npm run m1 -- --project=rc-safari --project=live-safari` on a Mac |
| 2 | Real Android / iOS devices (emulation only) | No devices | Medium | QA · next cycle · manual check of the mobile cells |
| 3 | Order creation after Check payment / Confirm | Would leave an order on the public demo | High (payment) | Not possible on the hosted demo; would need a private instance |
| 4 | Layout shift (CLS) on WebKit | Browser does not report CLS | Low | — |
| 5 | Load and stress performance | Not allowed on a public demo | Medium | Not possible on the hosted demo |

The QA owner classified these as "not a defect"; they stay here as stated limits, not as risks.

### 2.5 Observations — not a defect / expected-value change

| Item | Decision (QA owner) |
|---|---|
| TSBUG-09 search response slower on RC (`TC#35·38`) | Expected-value change — QA owner judgement; script thresholds to be reviewed |
| OBS-02 RC mobile pagination shows Previous / Next instead of numbers | Expected-value change — same meaning, only the text differs (QA owner) |

### 2.6 Out of scope

| Item | Content |
|---|---|
| OBS-01 `TC#39` http → https | LIVE does not redirect; the RC does. LIVE-only behaviour, not part of this RC — left as is (pass on to the LIVE owner) |

---

## 3. Block ③ — QA sign-off

**Status: 🟢 Green ☐ · 🟠 Amber ☐ · 🔴 Red ☑**

**Sign-off: ⏸ Pending — agreement needed.** A Red sign-off is given only when PM and Dev lead agree the 16 "decision needed" items as known issues with a post-release fix plan. Not agreed → No-Go.

| Status | Conditions (all must hold; the lowest matching status applies) |
|---|---|
| 🟢 Green — Full sign-off | TC completion 100%, pass rate ≥ 95%, 0 open Major or higher, no performance / security concern |
| 🟠 Amber — Conditional sign-off | TC completion 100%, pass rate ≥ 85%, some open Major with a post-release plan agreed with the related teams |
| 🔴 Red — Sign-off with known issues | TC completion 100%, pass rate < 85%, many open Major or higher; release only if the schedule accepts the risk and the issues are agreed as known issues, fixed quickly after release |

**Basis**
- TC 45 rows: PASS 15 · FAIL 28 · BLOCK 2 → completion 100%, pass rate 34.9% (§1.2). Below 85% → Red.
- Open defects on the RC: Critical 0 · Major 17 · Minor 8 · Trivial 2 (§2.3). 87 of 97 RC automation failures do not occur on LIVE: this RC is a clear regression from LIVE in search / sort on mobile, the cart, add-to-cart feedback, login messages and the payment step.
- Performance and security: one security concern specific to the RC (TSBUG-06, not proven); security headers missing on both builds (TSBUG-14).
- **QA recommendation: do not release this RC as is.** If the schedule requires it, PM and Dev lead must agree the 16 "decision needed" items as known issues with a fix plan; only then does QA give the Red sign-off. The Decision column of the risk table is empty → **sign-off pending, agreement needed**.

**Conditions for a better status**

| # | Condition | Owner | Due | How to confirm |
|---|---|---|---|---|
| 1 | **Agree** the 16 "decision needed" items: known issue with a post-release fix plan, or fix before release (needed for any sign-off) | PM, Dev lead | before release | Decision column of §R filled → sign-off given or No-Go |
| 2 | Fix and re-test the cart and payment defects (TSBUG-01 · 03 · 04 · 16 · 17 · 19 · 20 · 21 · 25–28 · 30) | Dev lead → QA | before release | Re-run `npm run m1` + cart / checkout ET charter |
| 3 | Confirm whether guest checkout was removed on purpose (TSBUG-24) | Planning team | before release | Spec answer → keep as known issue or restore guest checkout |
| 4 | Run the Mac Safari column on a real Mac | QA | next cycle | Sheet column re-filled |

**Post-release monitoring (if released with known issues)**
- Cart totals vs payment amounts (one-cent difference) — first week
- Mobile search / sort usage and bounce on phones — first week
- Payment method errors and abandoned checkouts — first week
- Contact form send failures / customer contacts by other channels — first week

---

## R.3 Sharing

**Where:** this repository (public sample) — there is no Slack thread for this case.

**Comment draft** (no severity 1, but the release decision is open → address PM and Dev lead)
```
Toolshop M1 release (RC: with-bugs build) QA is complete. Details are in the attached report.

[Target · environments]
* RC https://with-bugs.practicesoftwaretesting.com — compared with LIVE https://practicesoftwaretesting.com (same 45 TCs)
* PC Chrome · Mac Safari (WebKit on Windows) · Android / iOS (emulation)

[QA status] Red · Sign-off pending — agreement needed from PM, Dev lead on 16 known issues (no severity 1)
* Agreed as known issues with a fix plan → Red sign-off (release with known issues) / not agreed → No-Go

1. Functional TCs (32) — needs attention
* PASS 10 / FAIL 22. Mobile search and sort cannot be opened, sorting reversed, cart quantity and add feedback broken, login messages missing, contact form never sends

2. Performance and security TCs (13) — needs attention
* PASS 5 / FAIL 6 / BLOCK 2 (mobile, blocked by the Filters defect). Search with SQL meta-characters lists unrelated products (not proven)

3. Overall
* 45 TCs: PASS 15 / FAIL 28 / BLOCK 2 (completion 100%, pass rate 34.9%)

4. Automation (RC + LIVE baseline) — needs attention
* 360 tests: 218 passed / 108 failed / 34 skipped (all N/A by design). 87 RC failures do not occur on LIVE

5. Exploratory testing (cart, checkout)
* 32 findings → 26 issues. Payment step: card / gift card fields missing, invalid bank data and an "Errror 304" method reach the final Confirm (re-checked 12/12)

6. Defects
* 35 reports (TSBUG-01–35): RC open Major 17 · Minor 8 · Trivial 2, existing on LIVE 6, LIVE only 1. Nothing can be fixed on our side

7. Record (no effect on the status)
* Real Mac Safari and real devices not covered; order creation not executed (public demo)
```
