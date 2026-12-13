# TSBUG-31 — Billing accepts Postcode "abc!!", State "<b>x</b>" and a 300-character address

| Field | Value |
|---|---|
| ID | TSBUG-31 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12; proposed Minor) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Checkout — billing |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-16) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome after one login with the published shared account (the QA owner approved the extra login; order requests were blocked and Confirm was never clicked): reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Billing Address step
2. Postcode abc!!, State <b>x</b>, Address of 300 characters

## Expected

Postcode checked per country; long address rejected (as on LIVE).

## Actual

No message; proceed enabled. Country is free text.

## LIVE comparison

LIVE validates the postcode per country.

## Evidence

**RC — Postcode abc!!, State <b>x</b>: no message, proceed enabled**

![RC — Postcode abc!!, State <b>x</b>: no message, proceed enabled](evidence/TSBUG-31_rc_billing-invalid-values-accepted.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_10_billing-city-spaces-empty-alert.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_10_billing-city-spaces-empty-alert.png)

## Notes

Severity proposal: Minor. ET marked it a spec question (the RC form differs from LIVE).
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-16).
