# TSBUG-27 — Payment method "Errror 304 - Missing Payment Gateway" can be selected and Confirm is enabled

| Field | Value |
|---|---|
| ID | TSBUG-27 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Checkout — payment |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-14) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome after one login with the published shared account (the QA owner approved the extra login; order requests were blocked and Confirm was never clicked): reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Payment step: open the payment method list
2. Select "Errror 304 - Missing Payment Gateway", account fields with spaces only

## Expected

Only the five real methods; required fields reject spaces.

## Actual

The error option is listed (misspelled "Errror") and selectable; Confirm is enabled.

## LIVE comparison

LIVE lists five methods.

## Evidence

**RC — Errror 304 selected with spaces-only fields, Confirm enabled**

![RC — Errror 304 selected with spaces-only fields, Confirm enabled](evidence/TSBUG-27_rc_error-option-selected-confirm-enabled.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_14_payment-error-304-option-confirm-enabled.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_14_payment-error-304-option-confirm-enabled.png)

## Notes

Severity proposal: Major — payment.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-14).
