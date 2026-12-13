# TSBUG-22 — Header logo image is broken (broken.png, 404)

| Field | Value |
|---|---|
| ID | TSBUG-22 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12; proposed Trivial) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Header |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-13) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome: reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Open any page

## Expected

The Toolshop logo is shown.

## Actual

The logo image src is "broken.png", which returns 404; a broken-image icon is shown.

## LIVE comparison

LIVE shows the logo.

## Evidence

**RC — broken image at the top left (from TSBUG-11)**

![RC — broken image at the top left (from TSBUG-11)](evidence/TSBUG-11_rc_menu.png)


## Notes

Severity proposal: Trivial — UI only (ET proposed Minor).
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-13).
