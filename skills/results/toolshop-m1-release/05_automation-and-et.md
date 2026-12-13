# Automation and exploratory testing — Toolshop M1 release (step 4)

> Written 2026-12-12. Automation numbers are Playwright's own (`_build/*.json`), merged so that a later re-run replaces the earlier result of the same test.
> ET findings and their suggested classes are the agent's proposals. **The QA owner classifies them in step 5.**

## 1. Automation

### 1.1 What ran

| Item | Content |
|---|---|
| Suite | `skills/automation/tests/specs/toolshop-m1/` — 45 TCs (functional 1–32, performance 33–38, security 39–45) |
| Config | `playwright.config.toolshop-m1.ts`, retries 0, 2 workers; `npm run m1` |
| Projects | rc-chrome · rc-safari · rc-android · rc-ios (written to the TC sheet) and live-* of the same four (baseline, not written to the sheet) |
| Runs | full run 2026-12-12 00:07 KST, 33.0 min, 360 tests · re-run 00:41 KST, 6.9 min, 56 tests (after script fixes) · re-run 00:49 KST, 1.0 min, 8 tests (RC mobile pagination) |
| Raw results | `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json` |
| HTML report | `skills/automation/playwright-report-toolshop-m1/` holds **only the last re-run** (8 tests). `pw_report_summary.py` on it gives 6 passed · 2 failed. The merged numbers below come from the JSON files |

### 1.2 Result per project (merged, 45 tests each)

| Project | Passed | Failed | Skipped | Skip reason |
|---|---:|---:|---:|---|
| rc-chrome | 22 | 23 | 0 | |
| rc-safari | 20 | 20 | 5 | N/A: server-side check, PC Chrome only |
| rc-android | 12 | 28 | 5 | same |
| rc-ios | 14 | 26 | 5 | same |
| live-chrome | 38 | 6 | 1 | N/A: the RC-vs-LIVE comparison (TC 38) runs on RC only |
| live-safari | 39 | 0 | 6 | server-side (5) + TC 38 |
| live-android | 34 | 5 | 6 | same |
| live-ios | 39 | 0 | 6 | same |
| **Total** | **218** | **108** | **34** | all 34 skips are N/A by design — no test was skipped for lack of time or a blocked step |

- RC failed 97 times: 89 are FAIL in the sheet; 8 became **BLOCK*** (TC 35, 36, 38, 41 on Android and iOS, because the Filters panel does not open — TSBUG-01). That makes the sheet RC result FAIL 28 · BLOCK 2 · PASS 15 rows.
- The 11 LIVE failures are existing issues: TC 27–29 (send attempt, TSBUG-13), 33–34 (load metrics, TSBUG-15), 39 (http not redirected, LIVE only), 40 (headers, TSBUG-14).
- Not automated: no step needed manual replacement. The mobile columns are emulation only, and the Mac Safari column ran on WebKit under Windows (`03_run-results.md` §5).

### 1.3 Script problems found and fixed during the run

These were failures of the scripts, not of the product, and were fixed before the re-runs (details in `03_run-results.md` §4): TC data too short for LIVE's 50-character rule, case-sensitive search check, out-of-stock first product, hidden mobile filters, RC pagination markup, substring match of product names, timing of the badge and the send guard.

## 2. Exploratory testing (2026-12-09)

### 2.1 Sessions

| Charter | Build | Time-box / actual | Findings |
|---|---|---|---:|
| ET-TS-01 Cart and its amounts | LIVE (normal) | 40 / 4.9 min | 4 |
| ET-TS-01 | RC (with-bugs) | 40 / 7.2 min | 10 |
| ET-TS-02 Checkout up to the final confirm | LIVE | 40 / 7.2 min | 5 |
| ET-TS-02 | RC | 40 / 8.6 min | 13 |
| **Total** | | 160 / 27.9 min | **32** |

Run by an agent (claude-opus-5-5) with Playwright browser tools, 1280 × 720 Chromium. The final order confirm and payment checks were never clicked. Source: `skills/results/et-toolshop_result.md`; screenshots in `skills/exploratory-testing/results/evidence_toolshop_20261209/`.

ET covers what the TCs do not: cart editing (quantity, delete, totals) and the checkout steps. M1 TCs stop at the cart.

### 2.2 Findings → tickets

| ET finding | Build | ET suggestion | Ticket | Re-check 2026-12-12 |
|---|---|---|---|---|
| ET-TS-01-05, ET-TS-02-07 | RC | defect, Major | TSBUG-04 (and 16) | reproduced (TC run) |
| ET-TS-01-06, ET-TS-02-06 | RC | defect, **Critical** | TSBUG-03 (Major), header text → 23 | reproduced |
| ET-TS-01-07 | RC | defect, Major | TSBUG-02 | reproduced (TC run) |
| ET-TS-01-08 | RC | defect, Major | TSBUG-16 | reproduced |
| ET-TS-01-09, ET-TS-02-08 | RC | defect, **Critical** | TSBUG-17 (Major) | reproduced ($60.41 for $60.42) |
| ET-TS-01-10, ET-TS-02-18 | RC | defect, Major | TSBUG-18 | reproduced |
| ET-TS-01-11 | RC | defect, Major | TSBUG-19 | reproduced |
| ET-TS-01-12 | RC | defect, Minor | TSBUG-20 | reproduced |
| ET-TS-01-13 | RC | defect, Minor | TSBUG-22 (Trivial) | reproduced |
| ET-TS-01-14, ET-TS-02-17 | RC | defect, Major | TSBUG-21 | reproduced |
| ET-TS-02-09 | RC | spec question, Major | TSBUG-24 | reproduced; LIVE offers guest checkout the same day |
| ET-TS-02-10 | RC | defect, Minor | TSBUG-28 | reproduced (after one login) |
| ET-TS-02-11 | RC | defect, Minor | TSBUG-29 | reproduced (after one login) |
| ET-TS-02-12 | RC | defect, Major | TSBUG-25 | reproduced (after one login) |
| ET-TS-02-13 | RC | defect, Major | TSBUG-26 | reproduced (after one login) |
| ET-TS-02-14 | RC | defect, Major | TSBUG-27 | reproduced (after one login) |
| ET-TS-02-15 | RC | defect, Minor | TSBUG-30 | reproduced (after one login) |
| ET-TS-02-16 | RC | spec question, Minor | TSBUG-31 | reproduced (after one login) |
| ET-TS-01-01, ET-TS-02-04 | LIVE | defect / spec question, Minor | TSBUG-32 (existing) | LIVE still keeps 2.5 after the message |
| ET-TS-01-04 | LIVE | defect, Trivial | TSBUG-33 (existing) | not re-checked |
| ET-TS-02-02 | LIVE | defect, Minor | TSBUG-34 (existing) | not re-checked |

- 32 findings → 26 distinct issues. **18 on RC**: 3 were already tickets from the TC run (TSBUG-02, 03, 04), 15 are new (TSBUG-16–31 except 23). **8 on LIVE**: 3 tickets (TSBUG-32–34) and 5 spec questions (§2.3).
- TSBUG-23 (text errors "Sorth", "Serch", "Reltded products", "Total Total") was seen in the evidence captures; ET only mentioned the texts as suggestions.
- **Severity differs from the ET suggestion in three places.** ET called the $00.00 line totals and the one-cent totals Critical; by our scale Critical means the first step of a flow fails, so both are Major (amounts). The broken logo is a UI issue → Trivial.
- The login-only steps (TSBUG-25–31) were re-checked on 2026-12-12 after the QA owner approved one more login with the published shared account. The token lives in sessionStorage, so the saved state could not be reused and the check took two correct-password logins in total that day besides TC 24. No order request was sent; Confirm was never clicked.

### 2.3 Spec questions (no ticket, for the PO / QA owner)

| ET finding | Question |
|---|---|
| ET-TS-01-02 | The cart delete button has no accessible name (icon only). Is accessibility in scope for M1? |
| ET-TS-01-03 | Eco-Friendly Discount (5% of the whole subtotal, threshold unclear) is not in the user story. What is the rule? |
| ET-TS-02-01 | Billing Street of spaces only is accepted. Should it be rejected? |
| ET-TS-02-03 | Credit Card with all fields empty enables Check payment (other methods do not). Intended? |
| ET-TS-02-05 | An empty or 300-character Street disables Proceed with no message. Should a message appear? |

### 2.4 Not explored (from the session notes)

Second tab during checkout, mobile checkout layout, keyboard-only checkout, the step after Check payment / Confirm, eco discount on RC, out-of-stock add on RC. Suggested next sessions are in `et-toolshop_result.md` §6.
