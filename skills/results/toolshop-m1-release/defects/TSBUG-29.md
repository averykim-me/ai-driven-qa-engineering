# TSBUG-29 — Billing: City of spaces shows an empty red alert; the proceed button has no label

| Field | Value |
|---|---|
| ID | TSBUG-29 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Checkout — billing |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-11) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome after one login with the published shared account (the QA owner approved the extra login; order requests were blocked and Confirm was never clicked): reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Billing Address step
2. City = three spaces

## Expected

A readable message; the button labelled "Proceed to checkout".

## Actual

An empty red alert; the proceed button has no text.

## LIVE comparison

LIVE labels the button.

## Evidence

**RC — City of spaces: empty red alert, unlabelled button**

![RC — City of spaces: empty red alert, unlabelled button](evidence/TSBUG-29_rc_billing-city-spaces.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_10_billing-city-spaces-empty-alert.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_10_billing-city-spaces-empty-alert.png)

## Notes

Severity proposal: Minor.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-11).
