# TSBUG-11 — Menu label typo: "Contakt"

| Field | Value |
|---|---|
| ID | TSBUG-11 |
| Severity | **Trivial** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Navigation |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 3 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Home
2. Read the top menu

## Expected

"Contact"

## Actual

"Contakt"

## LIVE comparison

LIVE shows "Contact".

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — "Contakt"**

![RC — "Contakt"](evidence/TSBUG-11_rc_menu.png)

**LIVE — "Contact"**

![LIVE — "Contact"](evidence/TSBUG-11_live_menu.png)

## Notes

Severity proposal: Trivial — text only, the link works.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
