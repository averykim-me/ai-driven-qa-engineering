# TSBUG-23 — Text errors: "Sorth", "Serch", "Reltded products", duplicated "Total" column header

| Field | Value |
|---|---|
| ID | TSBUG-23 |
| Severity | **Minor** (confirmed by the QA owner 2026-12-12; proposed Trivial) |
| Priority | P3 (proposal) |
| QA decision | Risk — record only |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | Product list · product detail · cart |
| Build | RC: with-bugs build — https://with-bugs.practicesoftwaretesting.com |
| Environments | PC Chrome 1280 px |
| Found | Exploratory session 2026-12-09 (ET-TS-01-06 (header), ET-TS-02-14 (Errror), ET suggestion list) |
| Re-check | Re-checked 2026-12-12 (KST) on PC Chrome: reproduced. |
| TCs | — (no TC covers it) |

## Steps to reproduce

1. Home: read the sidebar headings and the search button
2. Product detail: read the heading under the product
3. Cart: read the table header

## Expected

"Sort", "Search", "Related products", one "Total" column.

## Actual

"Sorth", "Serch", "Reltded products"; the cart header reads "Item | Quantity | Price | Total | Total".

## LIVE comparison

LIVE shows the correct texts.

## Evidence

**RC — "Sorth" and "Serch" (from TSBUG-07)**

![RC — "Sorth" and "Serch" (from TSBUG-07)](evidence/TSBUG-07_rc_sort-price-low-high.png)

**RC — "Reltded products" (from TSBUG-02)**

![RC — "Reltded products" (from TSBUG-02)](evidence/TSBUG-02_rc_quantity-after-one-plus-click.png)

**RC — header "Total Total" (from TSBUG-03)**

![RC — header "Total Total" (from TSBUG-03)](evidence/TSBUG-03_rc_cart-line-prices.png)


## Notes

Severity proposal: Trivial. "Contakt" is TSBUG-11; "Errror 304" is part of TSBUG-27.
- Source: `skills/results/et-toolshop_result.md` (ET-TS-01-06 (header), ET-TS-02-14 (Errror), ET suggestion list).
