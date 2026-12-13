# TSBUG-13 — Contact form sends a request although First name, Last name or Email is empty (Chromium)

| Field | Value |
|---|---|
| ID | TSBUG-13 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Contact form |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Android (Chromium engine) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 27, 28, 29 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Contact
2. Fill everything except First name (message ≥ 50 characters)
3. Click Send

## Expected

The form is not sent while a required field is empty.

## Actual

A POST to /messages is sent (stopped by the test's send guard, so no data reached the server). The required message is also shown.

## LIVE comparison

**Existing on LIVE** in the same way. WebKit (Safari, iOS) does not send.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

- Not captured: the request is aborted by the send guard and nothing differs on screen. Evidence is the failed send-guard check of TC-27–29 on live-chrome / live-android in `_build/full-run_20261212.json`.

## Notes

Existing issue, not introduced by this RC. Severity proposal: Minor.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
