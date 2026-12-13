# TSBUG-12 — Contact: the Subject list contains error texts as options

| Field | Value |
|---|---|
| ID | TSBUG-12 |
| Severity | **Trivial** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Contact form |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | — (found while checking TSBUG-08 on 2026-12-12; no TC covers it) (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Contact
2. Open the Subject list

## Expected

Only real subjects.

## Actual

The list includes "Error 101: Subject not found" and "Error 202: Translation error".

## LIVE comparison

LIVE lists only real subjects.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — "Error 101: Subject not found" is a selectable subject**

![RC — "Error 101: Subject not found" is a selectable subject](evidence/TSBUG-12_rc_subject-error-option-selected.png)

- Full option list: [TSBUG-12_rc_subject-options.txt](evidence/TSBUG-12_rc_subject-options.txt)

## Notes

Severity proposal: Trivial — text in a list. Consider a TC for the option list.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
