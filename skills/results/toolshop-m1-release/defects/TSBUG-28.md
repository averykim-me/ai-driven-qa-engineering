# TSBUG-28 — After login the user menu reads "User Data not found"

| Field | Value |
|---|---|
| ID | TSBUG-28 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12; proposed Minor) |
| Priority | P3 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Header — account menu |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-02-10) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome after one login with the published shared account (the QA owner approved the extra login; order requests were blocked and Confirm was never clicked): reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Log in with the shared account during checkout
2. Read the top menu

## Expected

The user's name (the page greets "Jane Doe").

## Actual

"User Data not found".

## LIVE comparison

Not compared on LIVE (would need another login).

## Evidence

**RC — menu reads User Data not found**

![RC — menu reads User Data not found](evidence/TSBUG-28_rc_menu-after-login.png)

- Exploratory session 2026-12-09: [ET-TS-02-with-bugs-01_08_menu-user-data-not-found.png](../../../exploratory-testing/results/evidence_toolshop_20261209/ET-TS-02-with-bugs-01_08_menu-user-data-not-found.png)

## Notes

Severity proposal: Minor.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-02-10).
