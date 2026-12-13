# TSBUG-04 — Add to cart shows the error toast "Oeps, something went wrong." although the product is added

| Field | Value |
|---|---|
| ID | TSBUG-04 |
| Severity | **Major** (confirmed by the QA owner 2026-12-12) |
| Priority | P2 (proposal) |
| QA decision | Risk — decision needed — decider: PM, Dev lead |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Cart — add |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome · Mac Safari (WebKit) · Android (Pixel 7 emulation) · iOS (iPhone 15 emulation) |
| Found | 2026-12-12 (KST), Toolshop M1 release QA run |
| TCs | 15, 16 (`TC_Web_Toolshop_M1.xlsx`) |

## Steps to reproduce

1. Open the first in-stock product
2. Click Add to cart
3. Open a second product and click Add to cart

## Expected

"Product added to shopping cart." is shown each time.

## Actual

A red toast "Oeps, something went wrong." is shown each time, while the cart badge does increase (1, then 2) and the products are in the cart.

## LIVE comparison

LIVE shows "Product added to shopping cart."

## Evidence

Captured 2026-12-12 (KST) with `_build/capture_evidence.cjs`; red outlines mark the issue. PC Chrome 1280 px unless stated.

**RC — red toast "Oeps, something went wrong."**

![RC — red toast "Oeps, something went wrong."](evidence/TSBUG-04_rc_toast-after-add-to-cart.png)

**LIVE — "Product added to shopping cart."**

![LIVE — "Product added to shopping cart."](evidence/TSBUG-04_live_toast-after-add-to-cart.png)

## Notes

Severity proposal: Major — the user is told the add failed and may add the product again or leave.
- Raw results: `_build/full-run_20261212.json`, `_build/rerun_20261212.json`, `_build/rerun2_20261212.json`. Re-run with `npm run m1 -- -g "TC-<n>:"` to get a trace and screenshot.
