# TSBUG-21 — Cart delete button does nothing

| Field | Value |
|---|---|
| ID | TSBUG-21 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart — remove |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-14, ET-TS-02-17) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome: reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Put two products in the cart
2. Click the red delete button of the first line

## Expected

The line is removed, "Product deleted." is shown.

## Actual

Nothing happens: no message, the line stays (also after reload).

## LIVE comparison

LIVE removes the line and shows "Product deleted."

## Evidence

**RC — after clicking delete: both lines still there**

![RC — after clicking delete: both lines still there](evidence/TSBUG-21_rc_cart-after-delete-click.png)

**LIVE — one line left**

![LIVE — one line left](evidence/TSBUG-21_live_cart-after-delete-click.png)

- Exploratory session 2026-12-09: [ET-TS-01-with-bugs-01_13_cart-delete-no-effect.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-01-with-bugs-01_13_cart-delete-no-effect.png)

## Notes

Severity proposal: Major — the cart cannot be corrected before payment.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-14, ET-TS-02-17).
