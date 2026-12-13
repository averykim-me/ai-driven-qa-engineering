# TSBUG-03 — Cart: every line price shows $00.00

| Field | Value |
|---|---|
| ID | TSBUG-03 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P1 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart amounts |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 18, 19 (these TCs stopped earlier at the badge because of TSBUG-02; confirmed in a follow-up check on 2026-12-12) (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Add Combination Pliers ($14.15) and Pliers ($12.01) to the cart
2. Open the cart

## Expected

Line price = unit price × quantity ($14.15, $12.01); total = sum of the lines.

## Actual

Both line prices show "$00.00". The total shows $26.16, which is correct.

## LIVE comparison

LIVE shows the correct line prices.

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — line totals $00.00, cart total $26.16**

![RC — line totals $00.00, cart total $26.16](evidence/TSBUG-03_rc_cart-line-prices.png)

**LIVE — correct line totals**

![LIVE — correct line totals](evidence/TSBUG-03_live_cart-line-prices.png)

## Notes

Severity proposal: Major — cart amounts. The exploratory session of 2026-12-09 saw the same (ET-TS-01 with-bugs, "cart line total zero").
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
