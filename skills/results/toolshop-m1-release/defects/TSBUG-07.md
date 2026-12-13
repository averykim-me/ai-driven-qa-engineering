# TSBUG-07 — Sorting is reversed: Price (Low - High) and Name (A - Z) sort descending

| Field | Value |
|---|---|
| ID | TSBUG-07 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12) |
| Priority | P2 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Product list — sort |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 7, 8, 9, 10 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Home
2. Select Price (Low - High)
3. Select Name (A - Z)

## Expected

Prices ascending; names A → Z.

## Actual

Prices come high → low ($125.23, $119.24, …, $46.50); names Z → A (Wood Saw, Thor Hammer, …). The same after a search (TC 9) and across pages (TC 10).

## LIVE comparison

LIVE sorts ascending.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — Price (Low - High) starts at $125.23**

![RC — Price (Low - High) starts at $125.23](evidence/TSBUG-07_rc_sort-price-low-high.png)

**LIVE — ascending**

![LIVE — ascending](evidence/TSBUG-07_live_sort-price-low-high.png)

## Notes

Severity proposal: Minor — sorting is outside the important areas.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
