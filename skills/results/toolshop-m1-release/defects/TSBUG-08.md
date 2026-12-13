# TSBUG-08 — Contact: a selected Subject is ignored, so the form can never be sent

| Field | Value |
|---|---|
| ID | TSBUG-08 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12; proposed Minor) |
| Priority | P2 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Contact form |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 27, 28, 29, 31 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Contact
2. Select Subject = Customer service (fill the other fields or leave one empty)
3. Click Send

## Expected

No "Subject is required" message when a subject is selected.

## Actual

"Subject is required" is shown although the select holds customer-service. Every send attempt fails on this rule.

## LIVE comparison

LIVE accepts the selected subject.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — Customer service selected, "Subject is required" shown**

![RC — Customer service selected, "Subject is required" shown](evidence/TSBUG-08_rc_subject-selected-but-required.png)

**LIVE — same input (not sent: data would stay on the server)**

![LIVE — same input (not sent: data would stay on the server)](evidence/TSBUG-08_live_subject-selected-before-send.png)

## Notes

Severity proposal: Minor by the area rule (contact is not an important area). The QA owner may raise it: it blocks the whole contact function.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
