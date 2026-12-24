# Campaign — Toolshop M1 release QA

> Step 0 of the QA completion report procedure (collect materials).
> This folder holds everything for one QA case, the same way a real release QA case is kept: TC sheet → defect reports → automation and ET results → release report (md → HTML → PDF).
> Created 2026-12-11; completed 2026-12-12 (all decisions in §4 made; report in this folder).

## 1. The case

| Item | Content |
|---|---|
| Product | Toolshop (Practice Software Testing), web |
| Case | M1 release QA: decide Go / Conditional Go / No-Go for the release candidate |
| **RC (under test)** | `with-bugs` build — https://with-bugs.practicesoftwaretesting.com |
| **LIVE (current, baseline)** | `normal` build — https://practicesoftwaretesting.com |
| Test basis | `input/specs/Toolshop_USER_STORIES.md` (US-TS-1~6, 15 ACs) |
| Milestone | M1 (same as the TC sheet) |

**Framing, stated honestly in the report**: both builds are third-party public demos. We treat the buggy build as "the RC" and the normal build as "LIVE" so the real release workflow can be applied. We cannot fix anything, so there is no "fixed" status, no deploy, and no LIVE-deploy confirmation; those report fields are marked "not applicable".

## 2. Scope

- In scope: web, the 6 stories — product list · menu, search · sort, product detail, cart, login, contact.
- Out of scope (from QA Plan §3): real orders and successful contact sends (leave data on a shared server), logged-in pages beyond AC-5.3, languages other than English.
- Observations outside the stories (e.g. layout, console errors, checkout steps after the cart) go to "observations" or "out of scope", not to the verdict, unless the QA owner decides they are risks.

## 3. Materials

| # | Material | Path | State | Used in step |
|---|---|---|---|---|
| 1 | User stories (test basis) | `input/specs/Toolshop_USER_STORIES.md` | done | 4, 6 |
| 2 | QA plan | `output/qa-plan/QA_Plan_PublicSample_20261209.md` | done — but exit criteria are written for the experiment (§4.2 "usable as data"), not for a release decision | 6 |
| 3 | TC sheet (number source) | `TC_Web_Toolshop_M1.xlsx` (this folder; built from `_build/tc_source.csv`) | 45 TCs × 4 environments, results filled 2026-12-12 (started from the 12 TCs of `output/testcases/TC_Web_Toolshop_M1.csv`) | 1–2 |
| 4 | LLM-generated TCs | `output/testcases/llm-generated/TC_Web_Toolshop_M1_LLM.csv` | 34 TCs; 20 merged (`02_llm-tc-triage.csv`) | 2 |
| 5 | Automation — scripted run | `skills/results/toolshop_result_matrix.md`, `skills/automation/results/toolshop.json` | run 2026-12-09 16:40 KST. normal 11 / 0 / 1, with-bugs 5 / 6 / 1 (PASS / FAIL / N/T) | 3 |
| 6 | Automation — this case | `playwright.config.toolshop-m1.ts`, results `_build/*.json` | run 2026-12-12 (RC + LIVE, 360 tests) | 3 |
| 7 | Exploratory testing — charters | `skills/exploratory-testing/charters/ET-CHARTERS_Toolshop.md` | done | 4 |
| 8 | Exploratory testing — results | `skills/results/et-toolshop_result.md`, evidence `skills/exploratory-testing/results/evidence_toolshop_20261209/` | P1 charters ET-TS-01 · 02, 4 sessions (agent). 32 findings: normal 9 (defect candidate 3 · spec question 6), with-bugs 23 (defect candidate 21 · spec question 2). **QA decision empty** | 4–5 |
| 9 | Defect reports (Jira substitute) | `defects/TSBUG-01–34.md`, index `04_defects.md` | done 2026-12-12, with screenshots | 3 |

Not used for this case (research layer only): `input/answer-keys/`, `*_detection.md`, `et-toolshop_matches.csv`, `COMPARISON_LLM_vs_Core.md`. A real release QA has no answer key, so the report is built only from what QA observed.

## 4. Decisions

1. **Environments — decided 2026-12-11.** PC Chrome and Mac Safari are automated (Playwright Chromium / WebKit). Android and iOS are checked by mobile emulation or manually, and the QA comment says which. See the legend in `TC_Web_Toolshop_M1.xlsx`.
2. **LLM TCs merged — 2026-12-11.** 20 of 34 merged into `TC_Web_Toolshop_M1.xlsx` (now 32 TCs, sorted by feature, renumbered; QA comment keeps the source TC number). The triage in `02_llm-tc-triage.csv` is an AI proposal (`decision` column; beyond-AC expected results checked on LIVE first). The `suggestion` column is a pre-screen on design grounds only (duplicate · new partition · beyond AC · data risk). No answer key was used.
3. **Defect numbering — decided 2026-12-11.** Our own ticket IDs (`TSBUG-01` …) created from observed FAILs and ET findings, as a real QA would. Answer-key IDs are mapped only later in the research layer.
4. **Sign-off criteria — decided 2026-12-11.** Green / Amber / Red, in `01_signoff-criteria.md`.
5. **Risk classification — decided 2026-12-12** by the QA owner (avery), from AI proposals, in `06_risk-classification.xlsx` (deciders: PM, Dev lead).
6. **Status wording — decided 2026-12-12.** The report shows the status (Red) and the sign-off separately: sign-off is pending until PM and Dev lead agree the known issues; not agreed → No-Go.

## 5. Deliverables (this folder)

| File | Role |
|---|---|
| `TC_Web_Toolshop_M1.xlsx` | number source; if the report disagrees, the TC sheet wins |
| `defects/` | one defect report per ticket |
| `03_run-results.md` · `04_defects.md` · `05_automation-and-et.md` · `06_risk-classification.xlsx` | run results, defect index, automation and ET summary, risk classification |
| `release-report_Toolshop-M1_2026-12-12.md` | working version: status, risks, evidence |
| `report_Toolshop-M1_QA-complete_20261212.html` / `.pdf` | A4 3 pages, the sign-off attachment |
