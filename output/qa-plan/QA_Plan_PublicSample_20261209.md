# QA Plan — Public Sample Apps (Sauce Demo · Toolshop · RealWorld)

> Written with the `qa-test-planner` skill (the internal version of that date; a public edition is in `skills/qa-test-planner/`), **full version** (template sections 1–12).
> Basis: ISTQB CTAL-TA v3.1.2 · CTAL-TM v2012 · ISO 25010, and the pre-start checklist in the workspace `CLAUDE.md`.
> Test basis read: `input/specs/SauceDemo_USER_STORIES.md`, `Toolshop_USER_STORIES.md`, `RealWorld_USER_STORIES.md`.
> Items the stories do not define are marked **[Unconfirmed — not in the test basis]**.

**Why the full version**: there are 3 targets, 8 variants and 3 execution methods (script · agent TC run · agent exploratory session), and the results are used as experiment data. It is not a sustaining patch, so the short version is not enough.

---

## 1. Project overview

| Item | Content |
|------|------|
| **Project name** | Public Sample Apps — groundwork for Project 1 "AI-agent-based autonomous test automation" |
| **Release version** | N/A — the targets are third-party public demos with no release we control. Each run records its date instead. |
| **Document date** | 2026.12.09 |
| **Author** | Drafted by AI (Claude Code); QA owner: avery |
| **Last update** | 2026.12.09 |
| **Service URLs** | Sauce Demo `https://www.saucedemo.com` · Toolshop `https://practicesoftwaretesting.com` (normal) / `https://with-bugs.practicesoftwaretesting.com` (buggy) · RealWorld `https://demo.realworld.show` (A) / `https://conduit.bondaracademy.com` (B) |

**Purpose**: connect requirements → TCs → execution → per-TC result table → defect-detection score, and use that chain to compare three ways of testing the same apps:

1. Playwright scripts (done)
2. An LLM agent executing the same TC CSVs (code done, not run yet)
3. An LLM agent running chartered exploratory / ad-hoc sessions (planned; charters in `skills/exploratory-testing/`)

---

## 2. Test targets and focus

### 2.1 Targets

| Stage | Target | Variants (Playwright projects) | Comparison axis |
|---|---|---|---|
| 1 | Sauce Demo | `standard_user` (baseline) · `problem_user` · `error_user` · `visual_user` | Baseline account vs accounts with planted defects |
| 2 | Toolshop | `normal` (baseline) · `with-bugs` | Normal build vs buggy build, same requirements |
| 3 | RealWorld (Conduit) | `angular-demo` (A) · `bondar-academy` (B) | Two implementations of one spec, logged-out visitor only |

- **Environment**: the hosted public demos above. There is no separate staging. Toolshop can be self-hosted with Docker (`TOOLSHOP_URL`) for runs that leave data or repeat.

### 2.2 Focus

**Common**
- [ ] Every AC in the 3 story files traces to at least one TC (`QA comment` column: `Basis: US-… AC-…`)
- [ ] Baseline variants pass 100%. A baseline FAIL means the TC, the oracle or the site changed, not the build under test.
- [ ] Every FAIL on a defect variant is recorded as an observation ("differs from baseline"), and only becomes a defect after a human classification
- [ ] Same TC IDs across script and agent runs, so results can be compared row by row

**Sauce Demo (US-SD-1~6)**
- [ ] Login: valid, locked, empty username, mismatch (AC-1.1~1.4)
- [ ] Product list: sorting, images per product (AC-2.1~2.3)
- [ ] Cart: add / remove from the list, badge count (AC-3.1~3.2)
- [ ] Checkout: required fields, values staying in their fields, Item total / Tax / Total arithmetic, finish (AC-4.1~5.3)
- [ ] Logout and access control on `/inventory.html` (AC-6.1~6.2)
- [ ] Beyond the ACs (exploratory): product detail pages, menu links, layout per account

**Toolshop (US-TS-1~6)**
- [ ] Home listing, menu and button labels (AC-1.1~1.2)
- [ ] Search, price and name sorting (AC-2.1~2.3)
- [ ] Product detail, quantity `+` (AC-3.1~3.2)
- [ ] Cart toast, badge, line price = unit × qty, total = Σ lines (AC-4.1~4.3)
- [ ] Login validation and unregistered login, without ever touching the shared account with a wrong password (AC-5.1~5.2); successful login only when `TOOLSHOP_LOGIN=1` (AC-5.3)
- [ ] Contact form required-field messages (AC-6.1)
- [ ] Beyond the ACs (exploratory): categories menu, other sort orders, cart table, contact form fields, forgot password, checkout steps up to sign-in

**RealWorld (US-RW-1~5)**
- [ ] Global feed, popular-tag filter, article page, logged-out comment hint (AC-1.1~3.2)
- [ ] Login button state, unregistered login error (AC-4.1~4.2)
- [ ] `/editor` blocked when logged out (AC-5.1)
- [ ] Differences between implementations A and B recorded, not judged as defects unless the spec defines the behaviour

---

## 3. Out of scope

| Out of scope | Reason | Note |
|-----------|-----------|------|
| Sign-up, posting articles, commenting (RealWorld) | Leaves data on someone else's demo server | Possible on a self-hosted instance |
| Real Toolshop orders, successful contact-form sends | Same | Self-host Toolshop to cover |
| Toolshop logged-in pages beyond AC-5.3 (account, invoices, admin) | Shared public account can lock; not in the stories | Self-host |
| `performance_glitch_user` (Sauce Demo) | Timing-based; not in the stories | Candidate for a later performance run |
| Load / stress / security attack testing | Other people's servers — no authorization | See §6 |
| Real mobile devices, Safari on macOS / iOS | No device lab in this setup | Playwright WebKit and mobile emulation only, see §8.2 |
| Toolshop languages other than English | Not in the stories | |

---

## 4. Entry and exit (sign-off) criteria

### 4.1 Entry criteria

- [ ] All target URLs answer HTTP 200 on the day of the run
- [ ] Baseline smoke passes: `npm run test:saucedemo:standard` and `npm run test:toolshop:normal` with 0 FAIL
- [ ] Node, Playwright 1.61.1 and Chromium installed (`npm install`, `npx playwright install chromium`)
- [ ] For agent runs: `ANTHROPIC_API_KEY` set, budget for the run agreed (estimate from the ET runs: about $0.36 per TC)
- [ ] Toolshop shared account not locked (check manually only with the correct password, or skip TS-12)

### 4.2 Exit (sign-off) criteria

This is an experiment, so "sign-off" means "the run is usable as data".

| Criterion | Target | Note |
|-----------|--------|------|
| TC execution rate (per variant) | **100%** of TCs in scope, N/T only with a written reason | TS-12 is N/T unless `TOOLSHOP_LOGIN=1` |
| Baseline pass rate | **100%** | Otherwise investigate before using any variant result |
| Unclassified FAILs on defect variants | **0** | Each FAIL classified: risk / not a defect / expected-value change / out of scope |
| BLOCKED (agent runs) | Reported with cause; **≤ 10%** of runs | Above that, fix the harness and re-run |
| Detection score | Written to `skills/results/<app>_detection.md` | `npm run score -- <app>` |

### 4.3 Suspension and resumption

| Type | Criterion |
|------|------|
| **Suspend** | A target is down or returns 5xx on the baseline · the Toolshop shared account is locked · baseline FAILs ≥ 2 in one run (site changed) · agent run exceeds the agreed budget |
| **Resume** | Target back and baseline smoke passes · TCs/oracles updated for the site change and reviewed · budget re-agreed |

---

## 5. Schedule

There is no development schedule; the dates are the experiment plan. **[Unconfirmed — not in the test basis]**: the exact dates depend on API-key availability.

| Stage | Period | Note |
|------|------|------|
| **Preparation** | 2026.12.09 (Wed) | Stories, core TCs, scripts, answer keys done; this plan, LLM-generated TCs and ET charters added |
| **Script run** | 2026.12.09 (Wed) | Done (results in `README.md`) |
| **Agent TC run** | [Unconfirmed — after API key is available] | 75 agent conversations |
| **Agent ET / ad-hoc sessions** | [Unconfirmed — after the runner is built] | See `skills/exploratory-testing/` |
| **Scoring and report** | [Unconfirmed] | QA completion-report procedure, steps 0–8 (internal workspace document, not included) |

### 5.1 Effort estimate (1 person, 8 h/day, manual execution)

Assumption from the skill: every TC is checked on **4 environments — PC Chrome, PC Safari, Android, iOS**.

| Work | Basis | Per environment | × 4 environments |
|---|---|---:|---:|
| Sauce Demo TCs | 12 on baseline + 9 × 3 defect accounts = 39 runs × ~5 min | 3.3 h | 13.0 h |
| Toolshop TCs | 12 × 2 builds = 24 runs × ~6 min (cart / form steps) | 2.4 h | 9.6 h |
| RealWorld TCs | 7 × 2 implementations = 14 runs × ~4 min | 0.9 h | 3.7 h |
| **TC execution subtotal** | 77 runs | **6.6 h** | **26.3 h** |
| Exploratory sessions | 18 charters × variants = 50 sessions, 1,640 min of time-boxes (`skills/exploratory-testing/charters/`), PC Chrome only, + 25% debriefing | — | 34.2 h |
| Ad-hoc passes | 30 min on each of the other 3 environments | — | 1.5 h |
| Defect write-up, retest, classification | ~20% of execution | | 5.3 h |
| Preparation (environment check, TC review) | | | 4 h |
| Report | | | 4 h |
| **Total** | | | **≈ 75 h ≈ 9.5 working days** |

- If only the P1 charters are run (20 sessions, 680 min), the ET line becomes 14.2 h and the total ≈ 55 h ≈ 7 working days.
- With the existing automation, the 77 TC runs on PC Chrome take about **2–3 minutes** of machine time. That removes 6.6 h of the TC line; the other 3 environments stay manual. If the ET sessions are run by an agent, a human still reviews every finding (estimate ≈ 10 min per finding).

---

## 6. Test types and strategy

| Test type | Applied | Tool / method | Note |
|-------------|:---------:|-----------|------|
| **Functional** | ✅ | Playwright scripts · LLM agent (TC run) · manual | All ACs |
| **Compatibility** | ⚠️ partial | Playwright Chromium; WebKit and mobile emulation available, not yet configured | No real devices |
| **Reliability** | ⚠️ partial | Repeated runs on self-hosted Toolshop only | Measures flakiness, not fault tolerance |
| **Usability** | ⚠️ exploratory only | Heuristics in ET sessions (labels, messages, layout) | No user study |
| **Performance (FE)** | ❌ | N/A reason: public servers; no load allowed | |
| **Performance (Server)** | ❌ | N/A reason: same | |
| **Resource measurement** | ❌ | N/A reason: not an experiment variable | |
| **Security** | ❌ | N/A reason: no authorization to attack third-party servers | Only passive checks (e.g. access control in AC-6.2, AC-5.1) |
| **Design / visual** | ⚠️ exploratory only | ET on `visual_user`; screenshot comparison not automated | |
| **Regression** | ✅ | Whole suite, automated, per run | |

**Strategy mix** (CLAUDE.md §4.1): *methodical* (stories → ACs → TCs with EP / BVA / decision table), *analytical* (risk-based priority, §7), *reactive* (chartered exploratory sessions to reach what the TCs do not cover). The baseline variant is the main **test oracle** together with the stories.

### 6.1 Manual vs automation

| Type | Scope | Note |
|------|-----------|------|
| **Automated (script)** | All 31 TCs, every variant, Chromium | ROI: a full run takes minutes vs ≈ 6.6 h by hand per environment; repeatable for every site change |
| **Automated (agent, TC run)** | Same 31 TCs | Measures whether an agent can replace scripts: verdict accuracy, BLOCKED, cost |
| **Agent exploratory / ad-hoc** | Charters beyond the TCs | Measures what the TCs miss |
| **Manual** | Classification of every FAIL and finding · answer-key review · Safari / mobile spot checks | Human judgment stays the final oracle |

---

## 7. Risk analysis

Likelihood / impact: H / M / L. Risks come from the stories (what a shopper or visitor would lose) and from the experiment itself.

**Product risks**

| Risk | L | I | Mitigation |
|-----------|:---------:|:------:|----------------------|
| Wrong amounts in cart / checkout (line price, Item total, Tax, Total) | M | H | Arithmetic oracles in TCs (SD-11, TS-8); ET charter on money |
| Cart state wrong (add/remove does not change cart, badge out of sync) | M | H | TCs SD-7, SD-8, TS-7; ET across list *and* detail pages |
| Wrong product shown / displayed data inconsistent between pages | M | M | ET: compare list vs detail vs cart for the same product |
| Form input lost or validation missing (checkout, login, contact) | M | M | EP / BVA on each required field; ET on every field, not only the first |
| Access control (logged-out access to protected pages) | L | H | SD-12, RW-7 |
| Sorting / search returns wrong order or items | M | M | SD-5/6, TS-3/4/5; ET for the sort options without a TC |
| Layout / labels broken (typos, misaligned controls) | M | L | ET with visual heuristics; no automated visual oracle yet |

**Project / experiment risks**

| Risk | L | I | Mitigation |
|-----------|:---------:|:------:|----------------------|
| Hosted demo data or UI changes between runs | H | M | Baseline must pass first (§4.1); record run date; self-host Toolshop |
| Toolshop shared account locked by anyone | M | M | Never enter a wrong password; TS-12 opt-in only |
| TCs cover only part of the planted defects — detection rate limited by design, not execution | H | H | LLM-generated TCs and ET sessions to widen coverage, then re-score |
| Answer keys incomplete or biased (drafted by the same AI as the TCs, one pass) | H | M | Manual review of the keys; new findings from ET added after classification |
| Agent cost overrun | M | M | Try 1 TC first; budget per run in §4.1; stop condition in the ET guide |
| Contamination: TCs or charters written with knowledge of the answer keys | M | H | LLM TCs and ET charters generated blind (only specs + templates as input), documented in their notes |

---

## 8. Test environment

### 8.1 Environments

| Type | Name | Details | Note |
|------|--------|-----------|------|
| **Hosted (default)** | Public demos | URLs in §1; Chromium headless, `workers: 2` | Shared with other visitors |
| **Self-hosted (optional)** | Toolshop on Docker | `TOOLSHOP_URL` | For data-leaving TCs and repeated runs |

### 8.2 Browser / device compatibility

| Platform | Version | Device | Note |
|--------|------|------|------|
| PC Chrome | Playwright Chromium (bundled with 1.61.1) | Windows / macOS | Default |
| PC Safari | Playwright WebKit | — | Not configured yet; approximates Safari, not identical |
| Android | Chrome mobile emulation (Pixel profile) | — | [Unconfirmed] no real device |
| iOS | WebKit mobile emulation (iPhone profile) | — | [Unconfirmed] no real device |

### 8.3 Test data

- [x] Test accounts: published on the sites (Sauce Demo accounts, Toolshop public customer account, unregistered addresses for negative login)
- [x] No personal data used; no real names or emails are entered
- [x] Teardown: browser contexts are discarded per test; nothing is written to the servers (Sauce Demo cart lives in the browser)

---

## 9. R&R

| Role | Duty | Owner | Contact |
|------|-----------|--------|--------|
| Planning / test basis | Scope and direction (stories and ACs drafted by AI) | avery | [Unconfirmed] |
| Development | N/A — third-party demos | Site owners (Sauce Labs, Practice Software Testing, RealWorld project) | Public |
| QA owner | Final judgement: classification, severity, sign-off status, answer-key review | avery | [Unconfirmed] |
| AI generation | Stories, plan, code, TCs, charters, answer keys, test runs, reports | Claude Code | — |
| Review | Experiment design review | [Unconfirmed — advisor / reviewer] | [Unconfirmed] |

---

## 11. Metrics and reporting

### 11.1 Metrics

| Category | Item | When |
|-------------|------|-----------|
| **Project** | TC execution rate, PASS / FAIL / N/T / BLOCKED per variant | Every run |
| **Product** | Answer-key defects covered by TCs, detected, missed; false alarms | Every scored run |
| **Process** | Detection per method (script · agent TC · agent ET), findings beyond the TCs, findings per session hour | Per method |
| **Cost** | Agent turns, tokens, estimated USD per TC / per session | Every agent run |
| **Risk** | Product risks in §7 with at least one TC or charter vs none | Per stage |

### 11.2 Reporting

| Report | Audience | When | Format |
|-----------|------|------|------|
| Result matrix | Self | Every run | `skills/results/<app>_result_matrix.md` (generated) |
| Detection score | Self / reviewer | Every scored run | `skills/results/<app>_detection.md` (generated) |
| ET session report | Self / reviewer | Per session set | `skills/exploratory-testing/templates/ET-RESULT_template.md` |
| Completion report | Reviewer / portfolio | End of the experiment | QA completion-report procedure, steps 0–8 (internal workspace document, not included) |

---

## 12. Other notes

- These are other people's servers: keep `workers: 2`, no load, no repeated hammering, no data-leaving actions.
- **Never enter a wrong password for the Toolshop public account** — it locks for everyone.
- A FAIL is an observation, not a confirmed defect. The answer keys are self-made, not an official list.
- Do not override `--reporter=` on the Playwright CLI; the TC result reporter needs its `suite` option.
