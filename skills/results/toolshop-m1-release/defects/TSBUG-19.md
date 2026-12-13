# TSBUG-19 — Cart quantity is silently capped at 10

| Field | Value |
|---|---|
| ID | TSBUG-19 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P2 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart quantity |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-11) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome: reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. In the cart, type 99999 in a quantity, press Tab

## Expected

As on LIVE: capped at 99 with "You can order at most 99 of this product."

## Actual

The field shows 10; no message.

## LIVE comparison

LIVE: 99 and the message "You can order at most 99 of this product."

## Evidence

**RC — 99999 becomes 10, no message**

![RC — 99999 becomes 10, no message](evidence/TSBUG-19_rc_cart-quantity-99999.png)

**LIVE — 99 with a message**

![LIVE — 99 with a message](evidence/TSBUG-19_live_cart-quantity-99999.png)

- Exploratory session 2026-12-09: [ET-TS-01-with-bugs-01_11_cart-qty-99999-clamped-10.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-01-with-bugs-01_11_cart-qty-99999-clamped-10.png)

## Notes

Severity proposal: Major — customers cannot order more than 10 and are not told.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-11).
