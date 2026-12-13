# TSBUG-33 — Cart page logs many "TypeError: Cannot read properties of null (reading 'cart_items')" errors

| Field | Value |
|---|---|
| ID | TSBUG-33 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12; proposed Trivial) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart |
| Build | LIVE (existing): normal build — https://practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-04) |
| Re-check | Seen on 2026-12-09; not re-checked. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Open /checkout with the browser console open

## Expected

No JavaScript errors.

## Actual

Dozens to hundreds of the same TypeError per load; the page renders correctly.

## LIVE comparison

**Existing on LIVE.**

## Evidence

- Exploratory session 2026-12-09: [ET-TS-01-normal-01_05_cart-empty-state.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-01-normal-01_05_cart-empty-state.png)

## Notes

Existing issue. Severity proposal: Trivial (no visible effect).
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-04).
