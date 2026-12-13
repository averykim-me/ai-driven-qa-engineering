# TSBUG-25 — Payment step shows the same Account name / Account number fields for every payment method

| Field | Value |
|---|---|
| ID | TSBUG-25 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Checkout — payment |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-12) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome after one login with the published shared account (the QA owner approved the extra login; order requests were blocked and Confirm was never clicked): reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Log in, go to the Payment step
2. Select each payment method in turn

## Expected

Method-specific fields (card number, expiry, CVV, gift card number, installments).

## Actual

Always only "Your Account name *" and "Your Account number *".

## LIVE comparison

LIVE shows the method-specific fields.

## Evidence

**RC — Credit Card selected: only Account name / Account number**

![RC — Credit Card selected: only Account name / Account number](evidence/TSBUG-25_rc_payment-credit-card-fields.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_12_payment-bnpl-shows-account-fields.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_12_payment-bnpl-shows-account-fields.png)
- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_11_payment-methods-list.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_11_payment-methods-list.png)

## Notes

Severity proposal: Major — payment.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-12).
