# TSBUG-15 — Product detail loads slowly and shifts layout (Chromium)

| Field | Value |
|---|---|
| ID | TSBUG-15 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Performance — page load |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Android (Chromium engine) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 33 (Android), 34 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open a product detail page in a fresh context (median of 3)

## Expected

LCP ≤ 2.5 s, CLS ≤ 0.1.

## Actual

LIVE PC Chrome: LCP 3.3 s, CLS 0.30; LIVE Android: detail LCP 3.1 s, Home LCP 3.2 s. RC similar or worse (see TSBUG-10).

## LIVE comparison

**Existing on LIVE.** WebKit reports LCP within 2.5 s.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

- Measured values: `_build/full-run_20261212.json`, annotations of TC-33 and TC-34 (live-* projects).

## Notes

**Agent TC run 2026-12-12 (QA owner: bug):** Home CLS 0.26 on LIVE in PC Chrome (TC 33: 0.258 / 0.258 / 0.048 over 3 cold runs), where the Playwright check passed. Same kind of layout shift as this ticket, on Home as well.


Existing issue. Severity proposal: Minor.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
