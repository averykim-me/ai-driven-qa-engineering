# TSBUG-16 — Adding a product that is already in the cart is lost: badge and quantity stay the same

| Field | Value |
|---|---|
| ID | TSBUG-16 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart — add |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-08, ET-TS-02-07) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome: reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Open Pliers
2. Click Add to cart twice
3. Open the cart

## Expected

Badge 2, cart quantity 2 (as on LIVE).

## Actual

Badge 1, cart quantity 1. The second add is silently lost (the error toast of TSBUG-04 is shown each time).

## LIVE comparison

LIVE: badge 2, quantity 2.

## Evidence

**RC — after adding Pliers twice: badge 1, quantity 1**

![RC — after adding Pliers twice: badge 1, quantity 1](evidence/TSBUG-16_rc_cart-after-adding-pliers-twice.png)

**LIVE — badge 2, quantity 2**

![LIVE — badge 2, quantity 2](evidence/TSBUG-16_live_cart-after-adding-pliers-twice.png)

- Exploratory session 2026-12-09: [ET-TS-01-with-bugs-01_07_repeat-add-qty-stays-1.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-01-with-bugs-01_07_repeat-add-qty-stays-1.png)

## Notes

Severity proposal: Major — cart quantity.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-08, ET-TS-02-07).
