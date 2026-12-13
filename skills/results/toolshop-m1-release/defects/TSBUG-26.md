# TSBUG-26 — Bank Transfer accepts a non-numeric account number and HTML in the account name, and enables Confirm

| Field | Value |
|---|---|
| ID | TSBUG-26 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Checkout — payment |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-13) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome after one login with the published shared account (the QA owner approved the extra login; order requests were blocked and Confirm was never clicked): reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Payment step, Bank Transfer
2. Account name <b>x</b>, Account number abc

## Expected

"Account number must be numeric." and Confirm disabled (as on LIVE).

## Actual

No message; Confirm (the final order button) is enabled.

## LIVE comparison

LIVE validates both fields.

## Evidence

**RC — <b>x</b> and abc accepted, Confirm enabled**

![RC — <b>x</b> and abc accepted, Confirm enabled](evidence/TSBUG-26_rc_bank-transfer-invalid-confirm-enabled.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_13_payment-invalid-account-confirm-enabled.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_13_payment-invalid-account-confirm-enabled.png)

## Notes

Severity proposal: Major — payment.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-13).
