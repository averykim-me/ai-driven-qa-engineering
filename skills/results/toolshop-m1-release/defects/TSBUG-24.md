# TSBUG-24 — Checkout: no "Continue as Guest" — only login is possible

| Field | Value |
|---|---|
| ID | TSBUG-24 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P2 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Checkout — sign in step |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-09) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome, logged out: reproduced. LIVE offers Continue as Guest on the same day. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Add a product, open the cart, click Proceed to checkout

## Expected

Tabs "Sign in" and "Continue as Guest" (as on LIVE).

## Actual

Only a login form; no guest option.

## LIVE comparison

LIVE offers both.

## Evidence

**RC — sign-in step: login form only**

![RC — sign-in step: login form only](evidence/TSBUG-24_rc_checkout-sign-in-step.png)

**LIVE — tabs Sign in / Continue as Guest**

![LIVE — tabs Sign in / Continue as Guest](evidence/TSBUG-24_live_checkout-sign-in-step.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_05_checkout-signin-no-guest.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_05_checkout-signin-no-guest.png)
- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_07_checkout-signin-guest-tab-baseline.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_07_checkout-signin-guest-tab-baseline.png)

## Notes

**QA owner decision 2026-12-12:** Risk — decision needed (PM, Dev lead). LIVE offers "Continue as Guest", the RC does not: **the planning team must confirm** whether guest checkout was removed on purpose for M1.


Severity proposal: Major — checkout. ET marked it a spec question: the QA owner decides whether guest checkout is required for M1.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-09).
