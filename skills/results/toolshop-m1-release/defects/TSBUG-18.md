# TSBUG-18 — Cart accepts quantity 0 and keeps the line after reload

| Field | Value |
|---|---|
| ID | TSBUG-18 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12; proposed Major) |
| Priority | P2 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart quantity |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-10, ET-TS-02-18) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome: reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Put two products in the cart
2. Type 0 in the quantity of the second line, press Tab
3. Reload the cart

## Expected

0 is not accepted (LIVE keeps the line at 1); removing a line is done with the delete button.

## Actual

The line stays in the cart with quantity 0 after reload.

## LIVE comparison

LIVE keeps quantity 1.

## Evidence

**RC — Bolt Cutters with quantity 0 after reload**

![RC — Bolt Cutters with quantity 0 after reload](evidence/TSBUG-18_rc_cart-after-quantity-0-and-reload.png)

**LIVE — quantity stays 1**

![LIVE — quantity stays 1](evidence/TSBUG-18_live_cart-after-quantity-0-and-reload.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_16_cart-qty-zero-lines-remain.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_16_cart-qty-zero-lines-remain.png)

## Notes

Severity proposal: Major — cart quantity; with TSBUG-21 a line can never be removed.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-10, ET-TS-02-18).
