# Release QA on public sample apps — a real QA workflow, reproduced end to end

This repository reproduces the QA workflow I use at work — **from test cases to a sign-off report** — on public practice apps instead of company products.
The steps, documents and tools are the real ones: a multi-environment TC sheet, Playwright automation per environment, exploratory testing and a second TC run by an LLM agent, defect reports with evidence, a risk classification decided by the QA owner, and an A4 QA completion report.
All content was written new for the public apps; only the format of the internal templates was reused.

**Start here → [Toolshop M1 release QA](skills/results/toolshop-m1-release/)** — the completed case.

## The case: Toolshop M1 release

[Toolshop](https://practicesoftwaretesting.com) (Practice Software Testing) publishes two builds of the same shop. They play the roles of a real release:

| Role | Build | URL |
|---|---|---|
| **RC** (release candidate, under test) | `with-bugs` | https://with-bugs.practicesoftwaretesting.com |
| **LIVE** (current production, baseline) | `normal` | https://practicesoftwaretesting.com |

Question to answer: *can this RC be signed off for release?*

### Workflow and deliverables

| Step | What was done | Deliverable |
|---|---|---|
| 0. Case | Scope, materials, test basis (6 user stories, 15 ACs) | [`00_campaign.md`](skills/results/toolshop-m1-release/00_campaign.md) |
| — Sign-off criteria | Green / Amber / Red status with measurable conditions; 4-level severity scale | [`01_signoff-criteria.md`](skills/results/toolshop-m1-release/01_signoff-criteria.md) |
| 1. TC sheet | 12 human TCs + 20 of 34 LLM-generated TCs (each triaged, expected results checked on LIVE) + 13 performance / security TCs = **45 TCs × 4 environments** | [`TC_Web_Toolshop_M1.xlsx`](skills/results/toolshop-m1-release/TC_Web_Toolshop_M1.xlsx), [`02_llm-tc-triage.csv`](skills/results/toolshop-m1-release/02_llm-tc-triage.csv) |
| 2. Execution | Playwright on RC and LIVE: PC Chrome, Mac Safari (WebKit), Android / iOS (emulation) — 360 tests; results written into the sheet by script | [`03_run-results.md`](skills/results/toolshop-m1-release/03_run-results.md) |
| 3. Defects | 35 reports (`TSBUG-nn`, a Jira substitute): steps, expected / actual, LIVE comparison, **RC and LIVE screenshots side by side** | [`04_defects.md`](skills/results/toolshop-m1-release/04_defects.md), [`defects/`](skills/results/toolshop-m1-release/defects/) |
| 4. Automation + ET | Automation summary; 32 exploratory findings (cart, checkout) mapped to tickets and re-checked | [`05_automation-and-et.md`](skills/results/toolshop-m1-release/05_automation-and-et.md) |
| 5. Risk classification | 47 items classified **by the QA owner** (risk — decision needed / record only / not a defect / expected-value change / out of scope), deciders named | [`06_risk-classification.xlsx`](skills/results/toolshop-m1-release/06_risk-classification.xlsx) |
| + Agent TC run | The PC Chrome TCs run again by an LLM agent (Claude Code CLI + Playwright MCP, no API key) on RC and LIVE; verdicts compared with Playwright, mismatches classified by the QA owner | [`07_agent-tc-run.md`](skills/results/toolshop-m1-release/07_agent-tc-run.md), [`07_agent-tc-run_live.md`](skills/results/toolshop-m1-release/07_agent-tc-run_live.md) |
| 6–7. Report | Working report (md) and the A4 3-page sign-off attachment (HTML / PDF) | [`release-report_…md`](skills/results/toolshop-m1-release/release-report_Toolshop-M1_2026-12-12.md), [`report_…pdf`](skills/results/toolshop-m1-release/report_Toolshop-M1_QA-complete_20261212.pdf) |

### Result

| | |
|---|---|
| TC rows | 45 — PASS 15 · FAIL 28 · BLOCK 2 · completion 100% · pass rate 34.9% |
| RC vs LIVE | 87 of 97 RC failures do not occur on LIVE → regressions of this RC |
| Open defects on the RC | Critical 0 · Major 17 · Minor 8 · Trivial 2 (+ 6 existing on LIVE, 1 on LIVE only) |
| Agent TC run vs Playwright | 72 / 79 same verdict (91%); of 7 mismatches: 4 bugs the scripts missed, 2 agent errors, 1 improvement |
| **Status** | **🔴 Red · sign-off pending** — PM and Dev lead must agree 16 items as known issues with a fix plan; not agreed → No-Go |

### How the work was split between people, scripts and agents

- **QA owner (human)**: scope, sign-off criteria, severity scale, which LLM TCs to merge, every risk classification and severity, the final status wording.
- **Scripts**: test execution, writing results into the sheet, counting (numbers are never counted by hand), evidence capture, report numbers.
- **LLM agent (in this repository)**: generated TC candidates from the stories (blind), ran the exploratory sessions, and ran the TCs a second time in a real browser. Every agent verdict was classified by the QA owner before it touched a ticket or the report.
- **AI coding assistant (Claude Code, interactive)**: wrote the scripts and drafted tickets, the classification sheet and the report text for the QA owner to review. This is assistance, not an autonomous agent: it is not part of the repository and cannot be re-run.

### Agent TC run (no API key)

The 40 PC Chrome TCs that can be run safely were executed a second time by an LLM agent on RC and LIVE, and its verdicts were compared with Playwright:

```bash
cd skills/automation
node tests/agent-cli/run-tc.mjs --env rc --tc 1-26,32-45      # one `claude -p` per TC (subscription login)
cd ../results/toolshop-m1-release/_build && python -I agent_compare.py rc
```

- Setup: own system prompt (`system-prompt.md`), only the Playwright MCP browser tools (no files, no shell), no selectors — the agent gets what a manual tester gets. Guards: a hook allows only the published password once per TC; an init script blocks contact / order / payment / sign-up requests; the contact-send TCs are not given to the agent.
- Result: 91% same verdict. The agent caught 4 bugs the scripts did not check for (sort order inside a timing TC, layout shift, a version string in the LIVE footer → TSBUG-35) and made 2 errors (it saw the evidence but misread it). One run per TC, cost is the CLI's estimate (≈ $0.36 per TC).

### What this case shows (and what it does not)

- Shows: the full path from test basis to a sign-off decision, with traceability (story AC ↔ TC ↔ ticket ↔ risk ↔ report) and numbers that can be re-generated.
- Does not show: fixes and re-tests (the apps are third-party demos), real Mac Safari and real devices (WebKit on Windows and emulation were used), order creation (it would leave data on a public server), load testing. The report states these as limits.

## Reproducing the run

```bash
cd skills/automation
npm install
npx playwright install chromium webkit
npm run m1          # RC + LIVE, 8 projects, ~33 min (or m1:rc / m1:live)
```

Then, from `skills/results/toolshop-m1-release/_build/`:

```bash
python build_tc_sheet.py tc_source.csv ../TC_Web_Toolshop_M1.xlsx     # empty sheet from the TC source
python -I fill_results.py <run>.json [<re-run>.json ...] --machine "<OS (Playwright x.y)>"
python -I et_tickets.py && python -I apply_decisions.py              # tickets + QA decisions
```

Notes:
- Keep the npm script's reporters (do not pass `--reporter`): the JSON reporter feeds the sheet.
- The shared Toolshop customer account locks after wrong passwords. TC 24 uses the published password once per environment, never retries.
- No step creates an order or sends a contact message: a route guard aborts those requests.

## Rules kept on public servers

- Low concurrency (`workers: 2`), no load tests, no scanners, no brute force; security checks are non-destructive only.
- No data left behind: no sign-up, no orders, no successful contact sends; a guest cart is the only state created.
- Never a wrong password on the shared account.

## Folder structure

```
public-sample/
├── input/specs/                     # Test basis — user stories + acceptance criteria per app
├── output/
│   ├── qa-plan/                     # QA plan
│   └── testcases/                   # Human TCs; llm-generated/ = TCs generated blind from the stories
└── skills/
    ├── automation/                  # Playwright project
    │   ├── playwright.config.toolshop-m1.ts   # the release case (RC + LIVE × 4 environments)
    │   ├── tests/specs/toolshop-m1/           # functional · performance · security specs
    │   ├── tests/fixtures/toolshop-m1.fixture.ts
    │   ├── tests/agent/                       # LLM agent (SDK, API key): TC runner and exploratory-testing runner
    │   └── tests/agent-cli/                   # LLM agent (Claude Code CLI + Playwright MCP, no API key): TC runner and guards
    ├── exploratory-testing/         # ET guide, charters per app, session evidence
    └── results/
        ├── toolshop-m1-release/     # ★ the release QA case (see above)
        └── *_result_matrix.md, et-*  # research layer (below)
```

---

## Research layer (in progress)

Before the release case, the same apps were used to build a measurement setup for an AI-agent testing study. It is kept here and will be continued later.

| App | Comparison | Purpose |
|---|---|---|
| [Sauce Demo](https://www.saucedemo.com) | baseline account vs 3 accounts with planted defects | pipeline wiring, defect detection |
| Toolshop | normal vs with-bugs build | defect detection on the same requirements |
| RealWorld (Conduit) | 2 implementations of one spec | resilience to DOM differences |

- **Scripted run** (`npm run test:saucedemo` / `test:toolshop` / `test:realworld`): every baseline passes; FAILs appear only on the defect variants (`skills/results/*_result_matrix.md`).
- **Answer keys and scoring** (`input/answer-keys/`, `npm run score -- <app>`): keys built from a baseline-vs-variant exploration probe and judged by hand. The scripted TCs detect what they cover (17 of 18) with no false alarms, but cover only 18 of 41 confirmed defects — **the gap is in test design, not in execution.** The keys are our own, not an official list.
- **Exploratory testing by an agent** (`tests/agent/et-*`, results `skills/results/et-*_result.md`): run on all three apps on 2026-12-09. The Toolshop sessions are the ET input of the release case.
- **TC execution by an agent**: done for the release case without an API key (`tests/agent-cli/`, see above). The SDK runner (`npm run agent:<app>`, needs `ANTHROPIC_API_KEY`) for the three research apps has not been run yet.

The answer keys were **not** used in the release case: a real release QA has no answer key, so the case is built only from what QA observed.

Next: agent vs script comparison (detection, false alarms, cost), classification of agent failures, TCs for uncovered defects, LLM-generated vs human TCs.
