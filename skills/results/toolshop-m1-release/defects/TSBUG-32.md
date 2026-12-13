# TSBUG-32 — Cart: a rejected decimal quantity still changes the line total, so the lines no longer add up to the Total

| Field | Value |
|---|---|
| ID | TSBUG-32 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12; proposed Minor) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart amounts |
| Build | LIVE (existing): normal build — https://practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-01, ET-TS-02-04) |
| Re-check | Re-checked 2026-12-12 (KST): LIVE keeps 2.5 in the field after the rejection message. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. In the cart, type 2.5 in a quantity (3 before), press Tab

## Expected

The line goes back to the stored quantity; lines add up to the Total.

## Actual

"The quantity field must be an integer." is shown, but the field keeps 2.5 and the line total is computed with 2.5; Total and badge keep the old quantity. After reload it is consistent again.

## LIVE comparison

**Existing on LIVE.**

## Evidence

- Exploratory session 2026-12-09: [ET-TS-01-normal-01_02_cart-decimal-qty-line-vs-total.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-01-normal-01_02_cart-decimal-qty-line-vs-total.png)

## Notes

Existing issue. Severity proposal: Minor.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-01, ET-TS-02-04).
