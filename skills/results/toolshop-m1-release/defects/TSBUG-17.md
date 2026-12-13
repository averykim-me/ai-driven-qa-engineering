# TSBUG-17 — Cart total is one cent short for some carts (e.g. $60.41 instead of $60.42)

| Field | Value |
|---|---|
| ID | TSBUG-17 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart amounts |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-09, ET-TS-02-08) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome: reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Add Pliers ($12.01) × 1 and Bolt Cutters ($48.41) × 1
2. Open the cart

## Expected

Total $60.42.

## Actual

Total $60.41. Also seen on 2026-12-09: $210.99 for $211.00 and $114.44 for $114.45.

## LIVE comparison

LIVE: $60.42, $211.00, $114.45.

## Evidence

**RC — Total $60.41**

![RC — Total $60.41](evidence/TSBUG-17_rc_cart-total.png)

**LIVE — Total $60.42**

![LIVE — Total $60.42](evidence/TSBUG-17_live_cart-total.png)

- Exploratory session 2026-12-09: [ET-TS-01-with-bugs-01_08_cart-total-off-by-cent.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-01-with-bugs-01_08_cart-total-off-by-cent.png)
- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_04_cart-total-114-44.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_04_cart-total-114-44.png)

## Notes

Severity proposal: Major — the amount charged would be wrong. All three wrong totals equal the floating-point sum cut off (not rounded) at the cent; a hypothesis for the developer, not verified in code.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-09, ET-TS-02-08).
