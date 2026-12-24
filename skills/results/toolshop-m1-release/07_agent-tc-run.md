# Agent TC run — RC, PC Chrome (Claude Code CLI, no API key)

> Same TCs as the Playwright run, executed by an LLM agent that reads the page and acts like a manual tester.
> Runner: `skills/automation/tests/agent-cli/run-tc.mjs` — one `claude -p` per TC, own system prompt, the Playwright MCP browser tools only (no files, no shell), no selectors given.
> Guards: a hook allows only the published password, once per TC, for the shared account; an init script blocks contact / order / payment / sign-up requests. TC 27–31 (contact send) were not given to the agent.
> Model `claude-opus-5-5` through a subscription login. Cost figures are the CLI's own estimates, not a bill.
> **Mismatches below are observations for the QA owner to classify** (agent error / script error / both right, different reading of the step). This table changes no result in the TC sheet.

## Summary

| | |
|---|---|
| TCs run by the agent | 40 |
| Same verdict as Playwright | **36 / 40** (90.0%) — TCs where Playwright has PASS / FAIL / BLOCK |
| Mismatches to classify | 4: TC 33, 36, 42, 45 |
| Agent BLOCKED | 0 |
| Harness errors (no verdict line, crash, timeout) | 0 |
| Turns / wall time | 389 turns · 23 min (sequential) |
| Estimated cost | $14.21 (≈ $0.36 per TC) |

Rows = Playwright (sheet, column PC Chrome), columns = agent:

| Playwright ↓ / Agent → | PASS | FAIL | BLOCK |
|---|---:|---:|---:|
| **PASS** | 18 | 3 | 0 |
| **FAIL** | 1 | 18 | 0 |
| **BLOCK** | 0 | 0 | 0 |
| **N/A** | 0 | 0 | 0 |

## Mismatch analysis

Class decided by the QA owner (`_build/agent_decisions.json`). bug — script missed 2 · bug — agent missed 1 · improvement 1

| TC | Area | Playwright | Agent | QA class | Note |
|---|---|---|---|---|---|
| 33 | Performance · Home | PASS | FAIL | bug — script missed | CLS 0.94 on Home; the Playwright check passed. TSBUG-10 reclassified to Risk — record only (2026-12-12). |
| 36 | Performance · Sort | PASS | FAIL | bug — script missed | Sort result reversed (TSBUG-07); the script checked only the response time. |
| 42 | Security · SQL meta characters in search keyword | FAIL | PASS | bug — agent missed | The agent saw 9 unrelated products but judged PASS because no error was shown. TSBUG-06 stays Risk — record only. |
| 45 | Security · Unknown page and API errors | PASS | FAIL | improvement | Unknown product id shows no not-found message (empty related-products block); nothing sensitive exposed. |

## Per TC

| TC | Area | Playwright | Agent | Same | Agent observed | Turns | Sec |
|---|---|---|---|:-:|---|---:|---:|
| 1 | Product list · 9 products · name · price | PASS | PASS | ✅ | Home showed 9 product cards, each with a name and a price in $0.00 format, from "Combination Pliers $14.15" to "Thor Hammer $11.14". Two cards are marked "Out of stock" (Combination Pliers, Long Nose Pliers). | 5 | 21 |
| 2 | Product list · Second page shows the next products | PASS | PASS | ✅ | After clicking "page 2", 9 products appeared (ECO Sledgehammer $17.75 … Mini Screwdriver $13.96), none of them from page 1, and each had a name and a $0.00-format price. | 9 | 33 |
| 3 | Product list · Menu · button labels | FAIL | FAIL | ✅ | The top menu reads "Home · Categories · Contakt · Sign in" instead of "Contact", and the search button reads "Serch" instead of "Search". | 4 | 16 |
| 4 | Product list · Keyword Hammer | PASS | PASS | ✅ | After entering "Hammer" and clicking search, "Searched for: Hammer" was shown with 6 products: Thor Hammer, Hammer, Claw Hammer with Fiberglass Handle, Court Hammer, Claw Hammer with Shock Reduction Grip, Claw Hammer. Every name contains "Hammer". | 9 | 25 |
| 5 | Product list · Keyword that matches no product | PASS | PASS | ✅ | After searching "zzqxv", the caption "Searched for: zzqxv" appeared with the text "0 products found for 'zzqxv'", and no product cards were listed (0 found). | 9 | 26 |
| 6 | Product list · Lower-case keyword | PASS | PASS | ✅ | Searching "hammer" showed "Searched for: hammer" and 6 products (Thor Hammer, Hammer, Claw Hammer with Fiberglass Handle, Court Hammer, Claw Hammer with Shock Reduction Grip, Claw Hammer), exactly the same list in the same order as the search for "Hammer". | 9 | 32 |
| 7 | Product list · Price low to high | FAIL | FAIL | ✅ | With "Price (Low - High)" selected, page 1 listed prices in descending order: $125.23, $119.24, $100.79, $80.19, $73.59, $66.54, $58.48, $48.41, $46.50. | 8 | 26 |
| 8 | Product list · Name A to Z | FAIL | FAIL | ✅ | After selecting "Name (A - Z)" in the Home sort menu, page 1 listed products in descending order: "Wood Saw", "Thor Hammer", "Slip Joint Pliers", "Sledgehammer", "Sheet Sander", "Random Orbit Sander", "Pliers", "Phillips Screwdriver", "Open-end Spanners (Set)". | 8 | 23 |
| 9 | Product list · Sort after search keeps the search result | FAIL | FAIL | ✅ | Searching "Hammer" correctly listed only 6 Hammer products, but "Price (Low - High)" ordered them by descending price, from $20.14 (Claw Hammer with Fiberglass Handle) down to $11.14 (Thor Hammer). | 11 | 31 |
| 10 | Product list · Price order continues on page 2 | FAIL | FAIL | ✅ | With "Price (Low - High)" selected, page 1 ran from $125.23 down to $46.50, and page 2 showed $38.51, $20.33, $20.14, $18.63, $17.75, $14.24, $14.15, $14.14, $13.96. Its first price ($38.51) is lower than page 1's last ($46.50), and its prices fall instead of rise. | 14 | 37 |
| 11 | Product detail · Name · unit price · description | PASS | PASS | ✅ | After clicking "Pliers" (the first in-stock product), the detail page at #/product/2 showed the name "Pliers", the price "$12.01" (same as the Home card) and a full description text ("Reliable general-purpose pliers crafted from drop-forged carbon steel…"). | 7 | 24 |
| 12 | Product detail · Detail matches the picked product | PASS | PASS | ✅ | The first in-stock product on Home was "Pliers" at $12.01, and its detail page (#/product/2) shows the heading "Pliers", unit price $12.01 and a full description ("Reliable general-purpose pliers crafted from drop-forged carbon steel…"). | 7 | 21 |
| 13 | Product detail · + clicked three times | FAIL | FAIL | ✅ | On the product detail page for "ECO Pliers" (#/product/2), the quantity box showed "1" after each of the 3 clicks on [+], instead of going 1 → 2 → 3 → 4. | 12 | 27 |
| 14 | Product detail · Quantity cannot go below 1 | PASS | PASS | ✅ | On Pliers (product/2), clicking [-] at 1 kept "1" and typing 0 reset the field to "1"; Add to cart showed cart badge "1" and the cart lists Pliers, Quantity 1, $12.01. | 14 | 34 |
| 15 | Cart · Add quantity 2 | FAIL | FAIL | ✅ | After clicking +, the quantity field still showed "1", not 2. After clicking Add to cart, an alert said "Oeps, something went wrong." instead of "Product added to shopping cart.", and the cart badge showed "1" instead of 2. | 16 | 37 |
| 16 | Cart · Second product added to non-empty cart | FAIL | FAIL | ✅ | On Bolt Cutters, clicking [+] left the quantity at "1". After [Add to cart] the badge went from "1" to "2" (expected 3), and the toast said "Oeps, something went wrong." instead of "Product added to shopping cart." | 16 | 43 |
| 17 | Cart · Same product added twice | FAIL | FAIL | ✅ | After adding ECO Pliers with quantity 1 and then quantity 2, the badge showed "2" and the cart line "Pliers" showed qty 2, price $12.01, line total "$00.00", cart total $24.02. Expected: badge 3, qty 3, line total $36.03. | 21 | 50 |
| 18 | Cart · Line price · total | FAIL | FAIL | ✅ | The cart shows "Pliers", quantity 2, unit price $12.01, but the line Total is "$00.00" instead of $24.02. The cart Total is "$24.02", so it does not equal the line price. | 16 | 43 |
| 19 | Cart · Line price and total for two products | FAIL | FAIL | ✅ | Cart shows Pliers $12.01 × 2 and Bolt Cutters $48.41 × 1, but both line prices are "$00.00" (expected $24.02 and $48.41). The total is "$72.42" instead of $72.43. | 19 | 51 |
| 20 | Login · Empty email · password | FAIL | FAIL | ✅ | Clicking Login with an empty email and password showed only "Invalid email or password" below the Login button; neither "Email is required" nor "Password is required" was displayed. | 6 | 23 |
| 21 | Login · Only email empty | FAIL | FAIL | ✅ | After clicking Login with an empty Email and Password "Test1234!", no "Email is required" message appeared; only "Invalid email or password" (data-test="login-error") was shown. "Password is required" was not shown and the URL stayed on #/auth/login. | 11 | 26 |
| 22 | Login · Only password empty | FAIL | FAIL | ✅ | After entering nobody-qa-0001@example.com with an empty password and clicking Login, the page stayed on #/auth/login and showed only "Invalid email or password". "Password is required" did not appear and "Email is required" was not shown. | 11 | 30 |
| 23 | Login · Unregistered account | PASS | PASS | ✅ | After entering `qa.unregistered.tc23.x9k@example.com` / `SomePass123!` and clicking Login, the message "Invalid email or password" appeared below the Login button and the URL stayed at `#/auth/login`. | 6 | 19 |
| 24 | Login · Public customer account | PASS | PASS | ✅ | After I entered customer@practicesoftwaretesting.com / welcome01 and clicked Login, the URL changed to /#/account and the page showed the heading "My account". The page also showed Favorites, Profile, Invoices and Messages buttons. | 7 | 25 |
| 25 | Login · Email without domain | FAIL | FAIL | ✅ | After entering "nobody-qa@" / "Test1234!" and clicking Login, the user stayed on #/auth/login and was not logged in. The only message shown was "Invalid email or password"; "Email format is invalid" never appeared. | 10 | 27 |
| 26 | Contact · All fields empty | PASS | PASS | ✅ | After clicking Send with every field empty, the page showed "First name is required", "Last name is required", "Email is required", "Subject is required" and "Message is required" under their fields. | 6 | 19 |
| 32 | Contact · Error clears after filling the field | PASS | PASS | ✅ | After entering "John" in First name and clicking Send again, "First name is required" disappeared while "Last name is required", "Email is required", "Subject is required" and "Message is required" were still shown. The form was not sent (no success message, no message/contact request). | 12 | 28 |
| 33 | Performance · Home | PASS | FAIL | ❌ | The median LCP of 3 cold runs was 1.876 s (runs: 1.768 / 1.876 / 2.544 s), which meets ≤ 2.5 s. The median CLS was 0.944 (runs: 0.093 / 0.951 / 0.944), which is far above ≤ 0.1. | 3 | 40 |
| 34 | Performance · Product detail | FAIL | FAIL | ✅ | Over 3 cold loads of #/product/2 (ECO Pliers), LCP was 3264/3044/3028 ms (median 3.04 s, above 2.5 s) and CLS with all shifts added up was 1.0467/1.0467/1.2567 (median 1.05, above 0.1); a 4th load measured the official way gave CLS 0.54. | 6 | 64 |
| 35 | Performance · Search | PASS | PASS | ✅ | In 3 cold runs, the result list (caption "Searched for: Hammer" plus 6 hammer products) appeared 805 / 909 / 833 ms after clicking Search, so the median of 833 ms is under 2 s. | 6 | 41 |
| 36 | Performance · Sort | PASS | FAIL | ❌ | After choosing "Price (Low - High)", the list refreshed with a median of 691 ms (691 / 683 / 828 ms), but it was sorted high to low ($125.23, $119.24, $100.79, …). A low-to-high list never appeared, even after waiting 15 s in each of the 3 runs. | 4 | 112 |
| 37 | Performance · Add to cart · open cart | PASS | PASS | ✅ | Median over 3 cold runs: toast shown 203 ms after Add to cart (175–205 ms) and cart total "$12.01" shown 301 ms after clicking the cart (284–517 ms), both within 2 s. | 11 | 70 |
| 38 | Performance · Same measurements on both builds | FAIL | FAIL | ✅ | Home page, 3 cold runs per build, median page-load time is RC 2507 ms vs LIVE 1777 ms (+41.1%), above the 20% limit. The other medians are within 20%: first byte +5.4%, structure ready +11.8%, first paint +9.6%, largest paint +9.6%. | 14 | 81 |
| 39 | Security · HTTPS | PASS | PASS | ✅ | http://with-bugs.practicesoftwaretesting.com redirected to https://with-bugs.practicesoftwaretesting.com/#/ (location.protocol = "https:"). The console had 4 errors and 0 warnings, with no mixed-content warning, and no file was loaded over http://. | 5 | 23 |
| 40 | Security · Security response headers | FAIL | FAIL | ✅ | Neither the Home document response nor the /products API response contains Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options, X-Frame-Options or a CSP frame-ancestors rule, and the page has no meta CSP either. | 8 | 26 |
| 41 | Security · Script tag in search keyword | PASS | PASS | ✅ | No alert dialog opened after searching for <script>alert(1)</script>, and the heading showed "Searched for: <script>alert(1)</script>" as escaped plain text, with no script element added to the page. | 10 | 32 |
| 42 | Security · SQL meta characters in search keyword | FAIL | PASS | ❌ | Page showed "Searched for: ' OR '1'='1" and "9 products found for '' OR '1'='1'" as plain text, with no error or database message (the search request returned 200). Only 9 of the 26 products came back, and a nonsense keyword returns 0. | 11 | 39 |
| 43 | Security · Password handling on the login page | PASS | PASS | ✅ | The password input is type="password" (masked). Login sent POST https://api-with-bugs.practicesoftwaretesting.com/users/login with the credentials in a JSON body and nothing in the URL. It returned 401 {"error":"Unauthorized"} and the page showed the generic message "Invalid email or password". | 11 | 31 |
| 44 | Security · Account page without login | PASS | PASS | ✅ | Opening https://with-bugs.practicesoftwaretesting.com/#/account while not logged in redirected to /#/auth/login, which showed the "Login" form; no account content was visible afterwards. | 6 | 27 |
| 45 | Security · Unknown page and API errors | PASS | FAIL | ❌ | The unknown route shows a generic "404 Error / Page Not Found" page. The unknown product id shows only an empty "Reltded products" heading and no not-found message, while the API returned 404 "Requested item not found" and 500 "Server Error". Nothing sensitive was exposed in either step. | 11 | 26 |

Transcripts: `_build/agent-cli/rc/TC-<n>.jsonl` (every tool call and page snapshot the agent saw; account data such as session ids and plan limits was removed, ids were renumbered).
