# TSBUG-35 — LIVE footer shows the app version, build date and Angular version

| Field | Value |
|---|---|
| ID | TSBUG-35 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Security — error handling / information exposure (all pages, footer) |
| Build | LIVE only: normal build — https://practicesoftwaretesting.com. **Not on the RC** |
| Environments | PC Chrome 1280 px |
| Found | 2026-12-12, agent TC run (TC 45 on LIVE); confirmed by a screen check the same day |
| TCs | 45 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open https://practicesoftwaretesting.com/#/
2. Scroll to the footer

## Expected

TC 45: "no stack trace, framework version or server path is exposed".

## Actual

The footer reads **"v2.5 | Built 2026-11-26 | Angular 20.0.5"** — app version, build date and framework version are visible to every visitor.

## RC comparison

The RC footer shows no version text. (Both builds carry Angular's standard `ng-version="20.0.5"` attribute in the HTML; that is framework default and not counted here.)

## Evidence

- [TSBUG-35_live_footer.png](evidence/TSBUG-35_live_footer.png) · [TSBUG-35_rc_footer.png](evidence/TSBUG-35_rc_footer.png) (full page, footer at the bottom)
- Agent transcript: `_build/agent-cli/live/TC-45.jsonl`

## Notes

**QA owner decision 2026-12-12:** bug (agent TC run mismatch, TC 45 LIVE: Playwright PASS, agent FAIL). Found by the agent; the Playwright check looked only at error pages. Severity Minor confirmed by the QA owner 2026-12-12.
Not a defect of this RC: recorded so LIVE's own fix list is complete.
