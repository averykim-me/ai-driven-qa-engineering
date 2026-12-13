# TSBUG-14 — No security response headers on the site and the API

| Field | Value |
|---|---|
| ID | TSBUG-14 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P2 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Security — configuration |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome (server-side check) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 40 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Home and read the response headers of the page and of an API call

## Expected

Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options: nosniff and X-Frame-Options (or CSP frame-ancestors).

## Actual

None of the four is present on the page or the API.

## LIVE comparison

**Existing on LIVE** in the same way.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

- Response headers of the page and the first API call, RC and LIVE: [TSBUG-14_response-headers.json](evidence/TSBUG-14_response-headers.json)

## Notes

Existing issue. Severity proposal: Major (security weakness).
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
