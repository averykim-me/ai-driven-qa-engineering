# Run results — Toolshop M1 release QA (steps 1–2)

> Run 2026-12-12 KST (00:07 start), automated on Windows 11 with Playwright 1.61.1.
> Numbers come from the workspace counting tool `tc_xlsx_results.py` (not included) on `TC_Web_Toolshop_M1.xlsx`; nothing is counted by hand.
> **The classification below is a proposal from the run data. Risk classification (step 5) is the QA owner's.**

## 1. What ran

| Item | Content |
|---|---|
| RC | with-bugs build, 45 TCs × 4 environment columns (180 cells, 15 N/A by design) |
| LIVE baseline | normal build, the same 45 TCs in the same 4 environments (not written to the sheet; used to tell RC regressions from existing issues) |
| Environments | PC Chrome = Chromium desktop · Mac Safari = Playwright WebKit, Desktop Safari profile (**on Windows, not on a MacBook**) · Android = Pixel 7 emulation · iOS = iPhone 15 emulation (WebKit) |
| Raw results | `_build/full-run_20261212.json` (all 360 tests), `_build/rerun_20261212.json` and `_build/rerun2_20261212.json` (re-runs after script fixes; later files override) |
| HTML report | `skills/automation/playwright-report-toolshop-m1/` (last re-run only) |
| Shared account | TC 24 ran once per environment with the published password: PASS in all 8 projects, no failed attempt |

## 2. Numbers (RC)

| | Result |
|---|---|
| TC rows | 45 — **FAIL 28 · BLOCK 2 · PASS 15** |
| Completion (cells not blank) | 165 / 165 = **100%** |
| Pass rate (rows) | 15 / 43 = **34.9%** (PASS / (PASS + FAIL)) |
| Cells | FAIL 89 · BLOCK 8 · PASS 68 · N/A 15 |
| By environment | PC Chrome FAIL 23 · PASS 22 / Mac Safari FAIL 20 · PASS 20 / Android FAIL 24 · BLOCK 4 · PASS 12 / iOS FAIL 22 · BLOCK 4 · PASS 14 |

Against `01_signoff-criteria.md` the pass rate is below 85%, so the numbers alone point to **Red**. The final status waits for step 5 (classification) and step 3 (defects with severity).

## 3. RC failures compared with LIVE

97 RC cells failed in the run (89 FAIL + 8 later set to BLOCK). In the same environment on LIVE:

- **87 cells fail on RC only** → RC regression candidates (TCs 3–10, 13, 15–22, 25, 27–29, 31, 35, 36, 38, 41, 42)
- **10 cells fail on LIVE too** → existing issues, not caused by this RC (TCs 27–29 on Chromium, 33–34 on Android / Chrome, 40)

### 3.1 RC-only failures, grouped by symptom (draft for the defect reports in step 3)

| # | Symptom on RC | TCs | Environments |
|---|---|---|---|
| A | Menu label reads "Contakt" instead of "Contact" | 3 | all |
| B | On mobile the **Filters button does not open**, so search and sort cannot be reached (LIVE opens it) | 4–6 and the mobile cells of 7–10; BLOCK in 35, 36, 38, 41 | Android, iOS |
| C | Sorting by price and by name returns a wrong order (also after a search, and across pages) | 7–10 | all |
| D | The **+ button does not increase the quantity** (stays 1) | 13, 15; also why 17–19 end with badge 1 | all |
| E | Adding a second product shows an **error toast** (red) instead of "Product added to shopping cart." | 16 | all |
| F | Login required / format messages are missing (`email-error`, `password-error` not shown) | 20–22, 25 | all |
| G | Contact form: a selected Subject is ignored — "Subject is required" appears although a subject was picked | 27–29, 31 | all |
| H | Search with `' OR '1'='1` lists 9 unrelated products (LIVE lists none). The pattern is consistent with injection, not proven | 42 | PC Chrome (server-side) |
| I | Search response slower: 2.5 s median on Mac Safari (limit 2 s); RC search 1094 ms vs LIVE 858 ms on PC Chrome (> 20% slower) | 35, 38 | Mac Safari, PC Chrome |

### 3.2 Existing issues (LIVE fails the same way)

| Symptom | TCs | Note |
|---|---|---|
| Contact form sends a request although First name, Last name or Email is empty (the send guard stopped it) | 27–29 | Chromium only (PC Chrome, Android); WebKit blocks it |
| Product detail LCP > 2.5 s and CLS > 0.1 (Chromium); Home LCP > 2.5 s on Android emulation (LIVE 3.2 s, RC 4.0 s) | 33, 34 | Fails on Chromium only. WebKit (Safari, iOS) reports LCP within 2.5 s and does not report CLS, so only LCP is checked there. **RC is worse than LIVE in layout shift**: Android Home CLS RC 0.54 vs LIVE 0.08, detail CLS RC 1.34 vs LIVE 0.69 |
| No security response headers (HSTS, CSP, nosniff, frame options) on page or API | 40 | server-side |
| http:// is not redirected to https:// | 39 | **LIVE only** — RC redirects, so TC 39 passes on RC |

### 3.3 Observations (not failures; QA owner to decide)

- RC on small screens hides the page numbers and shows only Previous / Next (LIVE shows numbers). TC 2 passes on RC mobile by using Next.
- The hosted stock changes during the day: the first two LIVE products went out of stock during this run. TCs use the first in-stock product (sheet legend).

## 4. Changes made while running (script or TC, not product)

| Change | Why |
|---|---|
| TCs 27–30 test data: message of at least 50 characters | LIVE rejects shorter messages ("Message must be minimal 50 characters"); the LLM TC data was too short |
| TCs 4, 9: "contains Hammer" checked case-insensitively | Search is case-insensitive (TC 6), e.g. Sledgehammer matches |
| "First product" = first in-stock product | Hosted stock changed during the run |
| Mobile: open the Filters panel before search / sort; RC pagination markup; exact product-name match in the cart; waits for the badge and the quantity controls | Script defects found on the LIVE baseline |
| Results 35, 36, 38, 41 on RC mobile = BLOCK | The check could not be made because of symptom B |

## 5. Limits of this run

- Mac Safari column ran on Playwright WebKit on Windows. To match the sheet legend ("on a MacBook"), re-run `npm run m1 -- --project=rc-safari --project=live-safari` on a Mac.
- Android and iOS are emulation only (viewport, touch, user agent; WebKit for iOS). No real device was used.
- Performance is single-user from one network; no load or stress test. Security is non-destructive checks only.
