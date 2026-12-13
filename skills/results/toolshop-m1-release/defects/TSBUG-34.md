# TSBUG-34 — Payment: an invalid Card Holder Name shows an empty red alert

| Field | Value |
|---|---|
| ID | TSBUG-34 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Checkout — payment |
| Build | LIVE (existing): normal build — https://practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-02) |
| Re-check | Seen on 2026-12-09 (guest checkout); not re-checked. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Guest checkout to Payment, Credit Card
2. Card Holder Name = 123

## Expected

A readable message like the other card fields.

## Actual

An empty red alert; Check payment stays disabled.

## LIVE comparison

**Existing on LIVE.**

## Evidence

- Exploratory session 2026-12-09: [ET-TS-02-normal-01_04_payment-cc-invalid-messages.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-normal-01_04_payment-cc-invalid-messages.png)

## Notes

Existing issue. Severity proposal: Minor.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-02).
