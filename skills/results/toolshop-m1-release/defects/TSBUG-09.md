# TSBUG-09 — Search responds slower on the RC

| Field | Value |
|---|---|
| ID | TSBUG-09 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Expected-value change (not a real FAIL) |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Performance — search |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 35, 38 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Home in a fresh browser context
2. Search for Hammer and measure until the list is shown (median of 3)

## Expected

≤ 2 s; RC not more than 20% slower than LIVE.

## Actual

Mac Safari (WebKit) median 2.5 s. PC Chrome RC 1094 ms vs LIVE 858 ms (+27%).

## LIVE comparison

LIVE within both limits.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

- Measured values (no screenshot: timings are not visible on screen): `_build/full-run_20261212.json`, annotations of TC-35 and TC-38.

## Notes

Severity proposal: Minor (performance default). Single-user measurement from one network.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
