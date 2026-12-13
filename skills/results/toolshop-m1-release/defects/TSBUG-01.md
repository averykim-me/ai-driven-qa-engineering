# TSBUG-01 — Mobile: the Filters button does not open, so search and sort cannot be used

| Field | Value |
|---|---|
| ID | TSBUG-01 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12; proposed Critical) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Product list — search · sort |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 4, 5, 6, mobile cells of 7–10; BLOCK in 35, 36, 38, 41 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Home on a phone-size screen (Pixel 7 or iPhone 15 profile)
2. Tap the Filters button above the product list

## Expected

The filter panel opens and shows the search field and the sort menu (as on LIVE).

## Actual

Nothing opens. The button stays `aria-expanded=false`; it has no `data-bs-target` (LIVE: `#filters`). Search and sort cannot be reached on mobile.

## LIVE comparison

LIVE opens the panel; search and sort work on mobile.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — after tapping Filters on Pixel 7: nothing opens**

![RC — after tapping Filters on Pixel 7: nothing opens](evidence/TSBUG-01_rc_mobile-after-tapping-filters.png)

**LIVE — the panel opens with Sort and Search**

![LIVE — the panel opens with Sort and Search](evidence/TSBUG-01_live_mobile-after-tapping-filters.png)

## Notes

Severity proposal: Critical — on mobile the user cannot get past the first step of the search / sort flow. Product browsing itself still works.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
