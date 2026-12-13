# TSBUG-05 — Login: empty fields and a malformed email show only "Invalid email or password"

| Field | Value |
|---|---|
| ID | TSBUG-05 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12; proposed Major) |
| Priority | P2 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Login |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 20, 21, 22, 25 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open Sign in
2. Click Login with both fields empty
3. Enter nobody-qa@ and any password, click Login

## Expected

Field messages: "Email is required", "Password is required", "Email format is invalid"; the request is not sent.

## Actual

No field message appears; only "Invalid email or password" is shown in both cases, which is the server's login-failure message: the form appears to be submitted without client-side validation.

## LIVE comparison

LIVE shows the field messages and does not submit.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — empty fields: only "Invalid email or password"**

![RC — empty fields: only "Invalid email or password"](evidence/TSBUG-05_rc_login-empty-fields.png)

**RC — malformed email: same message**

![RC — malformed email: same message](evidence/TSBUG-05_rc_login-malformed-email.png)

**LIVE — empty fields: field messages**

![LIVE — empty fields: field messages](evidence/TSBUG-05_live_login-empty-fields.png)

**LIVE — malformed email: format message**

![LIVE — malformed email: format message](evidence/TSBUG-05_live_login-malformed-email.png)

## Notes

Severity proposal: Major — login area. Login with valid credentials works (TC 24 PASS).
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
