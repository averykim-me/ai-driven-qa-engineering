# TSBUG-02 — Product detail: the + button does not increase the quantity

| Field | Value |
|---|---|
| ID | TSBUG-02 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12; proposed Major) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Product detail · cart quantity |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 13, 15; causes the badge results in 17, 18, 19 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open the first in-stock product from Home
2. Click + once

## Expected

The quantity becomes 2.

## Actual

The quantity stays 1 (field `min=1 max=99`, value unchanged). Only quantity 1 can be added from the detail page.

## LIVE comparison

LIVE: 1 → 2 → 3 → 4 on each click.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — after one click on +: still 1**

![RC — after one click on +: still 1](evidence/TSBUG-02_rc_quantity-after-one-plus-click.png)

**LIVE — after one click on +: 2**

![LIVE — after one click on +: 2](evidence/TSBUG-02_live_quantity-after-one-plus-click.png)

## Notes

Severity proposal: Major — cart quantity is an important area.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
