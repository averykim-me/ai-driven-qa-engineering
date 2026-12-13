# TSBUG-30 — Clicking the cart during the Payment step does not return to the cart

| Field | Value |
|---|---|
| ID | TSBUG-30 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12; proposed Minor) |
| Priority | P3 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Checkout — navigation |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-15) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome after one login with the published shared account (the QA owner approved the extra login; order requests were blocked and Confirm was never clicked): reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Payment step
2. Click the cart icon

## Expected

The cart table is shown again (as on LIVE).

## Actual

The page stays on Payment.

## LIVE comparison

LIVE shows the cart.

## Evidence

**RC — after clicking the cart: still on Payment**

![RC — after clicking the cart: still on Payment](evidence/TSBUG-30_rc_after-cart-click-in-payment.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_14_payment-error-304-option-confirm-enabled.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_14_payment-error-304-option-confirm-enabled.png)

## Notes

Severity proposal: Minor.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-15).
