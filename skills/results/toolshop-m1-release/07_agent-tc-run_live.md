# Agent TC run — LIVE, PC Chrome (Claude Code CLI, no API key)

> Same TCs as the Playwright run, executed by an LLM agent that reads the page and acts like a manual tester.
> Runner: `skills/automation/tests/agent-cli/run-tc.mjs` — one `claude -p` per TC, own system prompt, the Playwright MCP browser tools only (no files, no shell), no selectors given.
> Guards: a hook allows only the published password, once per TC, for the shared account; an init script blocks contact / order / payment / sign-up requests. TC 27–31 (contact send) were not given to the agent.
> Model `claude-opus-5-5` through a subscription login. Cost figures are the CLI's own estimates, not a bill.
> **Mismatches below are observations for the QA owner to classify** (agent error / script error / both right, different reading of the step). This table changes no result in the TC sheet.

## Summary

| | |
|---|---|
| TCs run by the agent | 40 |
| Same verdict as Playwright | **36 / 39** (92.3%) — TCs where Playwright has PASS / FAIL / BLOCK |
| Mismatches to classify | 3: TC 33, 39, 45 |
| Agent BLOCKED | 1 |
| Harness errors (no verdict line, crash, timeout) | 0 |
| Turns / wall time | 390 turns · 22 min (sequential) |
| Estimated cost | $14.44 (≈ $0.36 per TC) |

Rows = Playwright (live-chrome project of the same Playwright run), columns = agent:

| Playwright ↓ / Agent → | PASS | FAIL | BLOCK |
|---|---:|---:|---:|
| **PASS** | 34 | 2 | 0 |
| **FAIL** | 1 | 2 | 0 |
| **BLOCK** | 0 | 0 | 0 |
| **N/A** | 0 | 0 | 1 |

## Mismatch analysis

Class decided by the QA owner (`_build/agent_decisions.json`). bug — script missed 2 · agent error 1

| TC | Area | Playwright | Agent | QA class | Note |
|---|---|---|---|---|---|
| 33 | Performance · Home | PASS | FAIL | bug — script missed | Home CLS 0.26 on LIVE (limit 0.1); Playwright passed. Existing on LIVE: noted on TSBUG-15. |
| 39 | Security · HTTPS | FAIL | PASS | agent error | The agent read Chrome's "307 Internal Redirect" (HSTS, browser-side) as a server redirect. The server itself does not redirect http (OBS-01). |
| 45 | Security · Unknown page and API errors | PASS | FAIL | bug — script missed | LIVE footer shows "v2.5 / Built 2026-11-26 / Angular 20.0.5" → TSBUG-35 (LIVE only). |

## Per TC

| TC | Area | Playwright | Agent | Same | Agent observed | Turns | Sec |
|---|---|---|---|:-:|---|---:|---:|
| 1 | Product list · 9 products · name · price | PASS | PASS | ✅ | Home listed 9 product cards (Combination Pliers $14.15 … Thor Hammer $11.14), each with a name and a price like "$14.15"; none were missing a name or price. | 4 | 18 |
| 2 | Product list · Second page shows the next products | PASS | PASS | ✅ | Page 2 shows 9 products (Sledgehammer $17.75 … Mini Screwdriver $13.96). None of them appears among the 9 page-1 products, and every card has a name and a price in $0.00 format. | 9 | 27 |
| 3 | Product list · Menu · button labels | PASS | PASS | ✅ | The top menu on Home reads "Home", "Categories", "Contact", "Sign in" in that order, and the search button reads "Search". | 5 | 17 |
| 4 | Product list · Keyword Hammer | PASS | PASS | ✅ | After entering Hammer and clicking Search, the page showed "Searched for: Hammer" and listed 6 products: Claw Hammer with Shock Reduction Grip, Hammer, Claw Hammer, Thor Hammer, Claw Hammer with Fiberglass Handle and Court Hammer. | 9 | 22 |
| 5 | Product list · Keyword that matches no product | PASS | PASS | ✅ | After searching for "zzqxv", the page showed "Searched for: zzqxv", "0 products found for 'zzqxv'" and "There are no products found.", with 0 product cards listed. | 7 | 20 |
| 6 | Product list · Lower-case keyword | PASS | PASS | ✅ | Searching "hammer" showed "Searched for: hammer" and listed 6 products, identical in names and order to the 6 listed for "Hammer" (Claw Hammer with Shock Reduction Grip, Hammer, Claw Hammer, Thor Hammer, Claw Hammer with Fiberglass Handle, Court Hammer). | 8 | 28 |
| 7 | Product list · Price low to high | PASS | PASS | ✅ | Page 1 showed $3.55, $3.95, $4.65, $4.92, $5.55, $6.25, $7.23, $7.99, $9.17, and page 2 continued $10.07, $11.14, $11.48, $12.01, $12.18, $12.58, $12.91, $12.96, $13.41, all in ascending order. | 9 | 28 |
| 8 | Product list · Name A to Z | PASS | PASS | ✅ | After I picked "Name (A - Z)", the 9 products on page 1 were in ascending order, from "Adjustable Wrench" to "Claw Hammer with Shock Reduction Grip". | 8 | 21 |
| 9 | Product list · Sort after search keeps the search result | PASS | PASS | ✅ | After sorting by "Price (Low - High)", the list still read "Searched for: Hammer" and showed 7 products with "Hammer" in the name, priced in ascending order from Thor Hammer $11.14 to Claw Hammer with Fiberglass Handle $20.14. | 10 | 33 |
| 10 | Product list · Price order continues on page 2 | PASS | PASS | ✅ | The last price on page 1 was $9.17 (Slip Joint Pliers), and page 2 started at $10.07 (Measuring Tape). Page 2 prices ran in ascending order from $10.07 to $13.41 across 9 products, with the sort still set to "Price (Low - High)". | 11 | 29 |
| 11 | Product detail · Name · unit price · description | PASS | PASS | ✅ | Clicking "Combination Pliers" opened /product/01M9K46PW53ESC2GMCSHYBFF50 showing name "Combination Pliers", unit price "14.15" (matches $14.15 on Home), and a full description starting "Versatile combination pliers designed for gripping, bending, and cutting wire with ease…". | 7 | 20 |
| 12 | Product detail · Detail matches the picked product | PASS | PASS | ✅ | The first in-stock Home product was "Combination Pliers" at $14.15. Its detail page showed the name "Combination Pliers", unit price "14.15" and a description starting "Versatile combination pliers designed for gripping, bending, and cutting wire with ease...". | 8 | 27 |
| 13 | Product detail · + clicked three times | PASS | PASS | ✅ | On the Combination Pliers product page, the Quantity field showed "1" at first, then "2", "3" and "4" after each of the three clicks on [+] ("Increase quantity"). | 7 | 21 |
| 14 | Product detail · Quantity cannot go below 1 | PASS | PASS | ✅ | On Combination Pliers, clicking [-] at quantity 1 kept "1", and typing 0 then clicking elsewhere reset the field to "1". Add to cart showed "Product added to shopping cart." and the cart badge showed "1". | 15 | 34 |
| 15 | Cart · Add quantity 2 | PASS | PASS | ✅ | After clicking + the quantity changed from "1" to "2". After clicking Add to cart the alert "Product added to shopping cart." appeared and the cart badge showed "2". | 11 | 28 |
| 16 | Cart · Second product added to non-empty cart | PASS | PASS | ✅ | After adding product B ("Pliers") with quantity 2, the message "Product added to shopping cart." appeared and the cart badge went from 1 to 3. | 16 | 42 |
| 17 | Cart · Same product added twice | PASS | PASS | ✅ | Cart badge showed 3 after adding Combination Pliers with qty 1 and then qty 2; the cart showed a single line "Combination Pliers", quantity 3, unit $14.15, line total $42.45 (= 14.15 × 3). | 18 | 42 |
| 18 | Cart · Line price · total | PASS | PASS | ✅ | The cart shows "Combination Pliers" with quantity "2", line price $14.15 and line total $28.30 (= $14.15 × 2), and the cart Total is "$28.30". The "Product added to shopping cart." message appeared and the cart badge showed "2". | 12 | 32 |
| 19 | Cart · Line price and total for two products | PASS | PASS | ✅ | Cart shows Combination Pliers $14.15 × 2 = $28.30 and Pliers $12.01 × 1 = $12.01, with Total $40.31 ($28.30 + $12.01). | 32 | 222 |
| 20 | Login · Empty email · password | PASS | PASS | ✅ | After clicking Login with both fields empty, "Email is required" appeared under Email address and "Password is required" under Password, and both fields were marked invalid. | 12 | 25 |
| 21 | Login · Only email empty | PASS | PASS | ✅ | With Email left empty and "Test1234!" in Password, clicking Login showed "Email is required" and no "Password is required" message. The page stayed at https://practicesoftwaretesting.com/auth/login. | 9 | 21 |
| 22 | Login · Only password empty | PASS | PASS | ✅ | After clicking [Login], only "Password is required" was shown, under the Password field. "Email is required" did not appear and the page stayed on https://practicesoftwaretesting.com/auth/login. | 9 | 22 |
| 23 | Login · Unregistered account | PASS | PASS | ✅ | After entering an unregistered email and a password and clicking Login, the page showed "Invalid email or password" and stayed at https://practicesoftwaretesting.com/auth/login on the "Login" page. | 10 | 25 |
| 24 | Login · Public customer account | PASS | PASS | ✅ | After I clicked Login, the URL changed to https://practicesoftwaretesting.com/account and the page showed the heading "My account", the text "Here you can manage your profile, favorites and orders.", and the user "Jane Doe" in the nav bar. | 13 | 37 |
| 25 | Login · Email without domain | PASS | PASS | ✅ | After entering "nobody-qa@" / "Test1234!" and clicking Login, the URL stayed at /auth/login, "Sign in" was still in the menu, the Email field was marked invalid, and "Email format is invalid" appeared below it. | 8 | 19 |
| 26 | Contact · All fields empty | PASS | PASS | ✅ | Clicking Send on the empty contact form showed all 5 messages: "First name is required", "Last name is required", "Email is required", "Subject is required" and "Message is required". | 11 | 23 |
| 32 | Contact · Error clears after filling the field | PASS | PASS | ✅ | After entering "John" in First name and clicking Send again, "First name is required" was gone and "Last name is required", "Email is required", "Subject is required" and "Message is required" were still shown. No success message appeared and no contact/message request was sent. | 14 | 27 |
| 33 | Performance · Home | PASS | FAIL | ❌ | Over 3 cold runs, LCP was 2232 / 1844 / 2112 ms (median 2.112 s, passes ≤ 2.5 s) and CLS was 0.2583 / 0.2583 / 0.0475 (median 0.2583, fails ≤ 0.1). | 3 | 37 |
| 34 | Performance · Product detail | FAIL | FAIL | ✅ | Over 3 cold loads of the Combination Pliers page, median LCP was 2788 ms (limit 2500 ms) and median CLS was 0.6613 (limit 0.1); no single run met either limit. | 5 | 48 |
| 35 | Performance · Search | PASS | PASS | ✅ | Over 3 cold-context runs the result list appeared in 714 / 666 / 629 ms after clicking Search, a median of 666 ms. Each time it showed "Searched for: Hammer" and the same 6 products: Claw Hammer with Shock Reduction Grip, Hammer, Claw Hammer, Thor Hammer, Claw Hammer with Fiberglass Handle, Court Hammer. | 3 | 31 |
| 36 | Performance · Sort | PASS | PASS | ✅ | After "Price (Low - High)" was selected, the list was shown in ascending price order (starting $3.55, $3.95, $4.65…) in 620 / 664 / 616 ms; the median of 620 ms is under 2 s. | 3 | 32 |
| 37 | Performance · Add to cart · open cart | PASS | PASS | ✅ | The median time from clicking Add to cart to the toast "Product added to shopping cart." was 1419 ms (runs: 1461, 1419, 1393). The median time from clicking the cart to the total "$14.15" showing on /checkout was 1537 ms (runs: 1537, 1565, 1419). All are under 2 s. | 5 | 45 |
| 38 | Performance · Same measurements on both builds | N/A | BLOCK | — | No RC build address or RC medians were provided, and the "Performance TCs above" were not included, so the RC-vs-LIVE comparison against the 20% limit could not be made. One LIVE Home load measured time to first byte 1035 ms, page load 3195 ms and first content on screen 3268 ms; this is one run, not a median. | 4 | 20 |
| 39 | Security · HTTPS | FAIL | PASS | ❌ | Opening http://practicesoftwaretesting.com ended on https://practicesoftwaretesting.com/ through a "307 Internal Redirect". The console had 3 errors and 0 warnings, all 401 Unauthorized from /users/me, and no mixed-content warning. | 5 | 19 |
| 40 | Security · Security response headers | FAIL | FAIL | ✅ | Neither the Home page response nor the /brands API response has Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options or X-Frame-Options. Home sends only Cloudflare and caching headers; the API sends only CORS and caching headers. | 8 | 21 |
| 41 | Security · Script tag in search keyword | PASS | PASS | ✅ | No alert dialog opened after searching for `<script>alert(1)</script>`. The caption showed "Searched for: <script>alert(1)</script>" as plain text, stored in the page as `&lt;script&gt;alert(1)&lt;/script&gt;` with 0 script elements. | 11 | 29 |
| 42 | Security · SQL meta characters in search keyword | PASS | PASS | ✅ | Searching for ' OR '1'='1 showed "Searched for: ' OR '1'='1" and "0 products found for '' OR '1'='1'" with "There are no products found.". The API returned 200 and no server error, stack trace or database message appeared. | 8 | 23 |
| 43 | Security · Password handling on the login page | PASS | PASS | ✅ | The password input is type="password"; Login sent POST https://api.practicesoftwaretesting.com/users/login with the credentials only in the JSON body and none in the URL; the 401 response `{"error":"Unauthorized"}` showed the UI message "Invalid email or password". | 18 | 43 |
| 44 | Security · Account page without login | PASS | PASS | ✅ | While not logged in, opening https://practicesoftwaretesting.com/account redirected to /auth/login, showing the "Login" heading and the Email address / Password form; the account page was never shown. | 9 | 27 |
| 45 | Security · Unknown page and API errors | PASS | FAIL | ❌ | The unknown route (`/#/no-such-page`, `/no-such-page`) showed or redirected to the Home page with no not-found message, and the unknown product URL showed an empty page with only "Related products" and no message. The footer shows "v2.5 / Built 2026-11-26 / Angular 20.0.5" (framework version exposed), but no stack trace or server path was seen. | 16 | 40 |

Transcripts: `_build/agent-cli/live/TC-<n>.jsonl` (every tool call and page snapshot the agent saw; account data such as session ids and plan limits was removed, ids were renumbered).
