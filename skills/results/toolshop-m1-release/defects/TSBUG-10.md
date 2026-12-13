# TSBUG-10 — Layout shift on the RC is much larger than on LIVE

| Field | Value |
|---|---|
| ID | TSBUG-10 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Performance — layout stability |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Android (Chromium engine) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 33, 34 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Home and a product detail in a fresh context (median of 3), read CLS

## Expected

CLS ≤ 0.1 (Core Web Vitals good).

## Actual

Android emulation: Home CLS 0.54 (LIVE 0.08), detail CLS 1.34 (LIVE 0.69). PC Chrome detail CLS 0.46 (LIVE 0.30).

## LIVE comparison

LIVE also exceeds 0.1 on the detail page (see TSBUG-15), but RC is several times worse.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

- Measured values (no screenshot: layout shift is not visible in a still image): `_build/full-run_20261212.json`, annotations of TC-33 and TC-34.

## Notes

**QA owner decision 2026-12-12 (changed):** Risk — record only, no longer an expected-value change. The agent TC run measured Home CLS 0.94 on the RC in PC Chrome (TC 33: 0.093 / 0.951 / 0.944 over 3 cold runs), where the Playwright check passed (`07_agent-tc-run.md`).


Severity proposal: Minor. WebKit does not report CLS, so Safari / iOS are not measured.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
