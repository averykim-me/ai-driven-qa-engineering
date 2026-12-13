# TSBUG-20 — Decimal cart quantity 2.5 is silently saved as 2

| Field | Value |
|---|---|
| ID | TSBUG-20 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12; proposed Minor) |
| Priority | P3 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart quantity |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-12) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome: reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. In the cart, type 2.5 in a quantity, press Tab

## Expected

As on LIVE: "The quantity field must be an integer."

## Actual

The field shows 2; no message.

## LIVE comparison

LIVE shows "The quantity field must be an integer." (LIVE has its own issue with this input, TSBUG-32).

## Evidence

- Exploratory session 2026-12-09: [ET-TS-01-with-bugs-01_12_cart-qty-decimal-truncated.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-01-with-bugs-01_12_cart-qty-decimal-truncated.png)

## Notes

Severity proposal: Minor — unusual input.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-12).
