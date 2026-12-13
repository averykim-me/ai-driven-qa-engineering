# TSBUG-06 — Search: the keyword ' OR '1'='1 lists unrelated products

| Field | Value |
|---|---|
| ID | TSBUG-06 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P1 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Search · security |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome (server-side check) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 42 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Home
2. Search for: ' OR '1'='1

## Expected

The keyword is treated as text: no product, or only products whose name contains it.

## Actual

9 unrelated products are listed (e.g. Cordless Drill 12V, Bolt Cutters, Mini Screwdriver). No error is shown.

## LIVE comparison

LIVE lists no product for the same keyword.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — 9 products for ' OR '1'='1**

![RC — 9 products for ' OR '1'='1](evidence/TSBUG-06_rc_search-sql-meta-characters.png)

**LIVE — no products**

![LIVE — no products](evidence/TSBUG-06_live_search-sql-meta-characters.png)

## Notes

Severity proposal: Major — the pattern is consistent with SQL injection in the search query. **Not proven**: only this non-destructive check was done (approved scope), no further probing.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
