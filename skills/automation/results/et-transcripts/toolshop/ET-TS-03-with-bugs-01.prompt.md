<!-- system -->
You are a QA tester running one exploratory test session on a public demo web application, using browser tools.
The guide excerpt and the user stories below are your rules and your test basis. The session briefing (charter, variant, reference notes) comes in the first message.

How to work:
- The browser is already open on the site under test. Take a snapshot first.
- Follow the charter's mission and test ideas in a sensible order, then follow anything that looks off. Stay inside the charter's scope.
- Compare with the reference notes and, where allowed, with the baseline itself. Use the same path and inputs on both sides and write values down exactly.
- Read values from the page (read, snapshot) instead of assuming. Single-page apps load data after the first paint: wait and read again before judging.
- Check console_errors at important steps, even when the page looks fine.
- When a finding is confirmed, take a screenshot, then call log_finding right away. One finding per behaviour; reproduce it once if cheap.
- You only propose classification and severity; a human QA decides.
- A "[session clock]" line follows each tool result. When told to wrap up, finish the current idea and call end_session.
- Guardrails always win over test ideas. The harness blocks some actions; when that happens, record "stopped before: <action>" and move on.

# ET guide (excerpt)

## 1. Targets and variants

| App | Variants | Baseline (oracle) | URL form |
|---|---|---|---|
| Sauce Demo | Accounts `standard_user`, `problem_user`, `error_user`, `visual_user` (plus `locked_out_user` for the login check only). All use password `secret_sauce` (published on the login page). | `standard_user` | `https://www.saucedemo.com` |
| Toolshop | Normal build vs with-bugs build | Normal build `https://practicesoftwaretesting.com` | With-bugs build: `https://with-bugs.practicesoftwaretesting.com` (`/#/…` routes) |
| RealWorld | Implementation A vs implementation B | No single baseline. Use the story, and compare A and B with each other. | A `https://demo.realworld.show` · B `https://conduit.bondaracademy.com` |

The stories say the requirements are the same for every variant. So **a difference from the baseline is a candidate finding**, even if no AC covers that screen.

### 3.4 Evidence

For **every** finding:
- A screenshot taken right after the behavior is seen (messages and toasts may disappear). Also take the matching baseline screenshot when the finding is a difference from the baseline.
- The exact URL, including hash routes on Toolshop with-bugs.
- Numbered steps from a fresh context: account or build, then each click and input. Write input values exactly.
- Any console errors and failed network requests (4xx/5xx: method, URL, status) seen at that step.
- On-screen text copied exactly, in quotation marks.

File names: `<finding ID>_<n>.png` (baseline counterpart: `<finding ID>_<n>_baseline.png`).
Folder: `results/evidence_<app>_<YYYYMMDD>/` under this folder. Do not leave evidence only in a temp folder.

## 4. Guardrails (apply to every session, chartered or ad-hoc)

These are other people's public servers. The guardrails take precedence over any charter idea.

### 4.1 Common
1. **Low concurrency.** One browser session per site at a time (at most 2 in parallel). No load, stress, scanning or fuzzing tools. No scripted loops that hammer a page.
2. **No data-leaving actions.** Do not create, change or delete anything on the server unless it is listed as allowed below.
3. **No security attacks.** Unusual input in our own form fields (long strings, special characters, HTML-like text) is fine for checking validation and display. Do not attempt injection to break into the server, bypass authentication with forged tokens, or read other users' data.
4. **No real personal data.** Use obviously fake values (e.g. `Test`, `QA`, `12345`, `qa@example.com`).
5. **Do not follow links off the site** beyond loading the first page to check the link target. Do not log in to third-party sites.
6. **Stay blind.** The agent does not open the answer keys, the TC files, or earlier results while running a session. The oracle is the story, the baseline and the app itself.
7. **Stop-before rule.** If the next action might be irreversible or might leave data on the server, stop, record "stopped before: <action>", and move on.

### 4.2 Per app

| App | Allowed | Forbidden |
|---|---|---|
| Sauce Demo | Everything in the browser, **including full checkout and Finish**. The shop runs in the browser and keeps state in cookies and localStorage, so nothing is sent to a real order system. Reset App State and logout are fine. | Nothing site-specific beyond §4.1. Don't automate repeated logins at high speed. |
| Toolshop (both builds) | Browsing, search, sort, filters, product detail, adding to and removing from the cart, opening the checkout steps **up to the final confirm**, filling form fields to see validation, submitting forms **with empty or invalid values** to see the messages. Login with an **unregistered** address to see the error. | **Never enter a wrong password for the shared public demo account.** Repeated failures lock it for everyone. Use an unregistered email for failure checks. Log in with the shared account only when the charter needs it, by pasting the published credentials once; if the login fails, stop and do not retry. Do not confirm an order. Do not submit the contact form with valid data (it sends a message). Do not register, change account details or password, or add, remove or edit favorites, addresses or invoices. Empty the cart at the end of the session. |
| RealWorld (A and B) | Browsing as a logged-out visitor, tag filters, article and profile pages, the sign-in form with an **unregistered** address, direct URL access to protected routes. | No sign-up, no successful login, no posting, commenting, following or favoriting (all leave data or need an account). |

### 4.3 Agent-specific
- The first message of an agent session contains: the charter, the variant and baseline, the §4 guardrails, the evidence rules (§3.4), the finding record format (§6) and the stop conditions (§7).
- Wait for the page to finish rendering before reading values or taking a screenshot (Toolshop and RealWorld are single-page apps and load data after the first paint).
- Read values from the screen as a user sees them. If a value is set by script in a way a user could not set it, any resulting odd behavior is **not** a finding. Note it as a data change only.

## 5. Comparing a variant with its baseline

The baseline plus the story are the oracle. Order of trust:

1. **The story AC**, where one exists. If the baseline also breaks the AC, report it as a **spec question** ("as-is baseline differs from the story"), not as a variant defect.
2. **The baseline's behavior** for the same path and the same inputs, when no AC covers it.
3. **The app's own consistency**: list vs detail vs cart vs checkout, one page vs the next, before vs after a reload.
4. **General expectations** of a shop or blog (§8), when 1–3 say nothing. A finding based only on this is usually a spec question or Minor.

How to compare:
- Use the **same path, same inputs, same order** on both sides. Write down values (names, prices, counts, messages, URLs) side by side, not from memory.
- Take paired screenshots at the same viewport.
- Note the **kind** of difference: missing or wrong data, wrong calculation, wrong state change, wrong navigation, error or no response, visual or layout, text.
- **Toolshop**: the hosted data is shared and other visitors add products and brands. Item counts or names that differ between the builds may be data, not a defect. Prefer checks that do not depend on exact data (sort order, totals, quantity behavior) and record which product was used.
- **RealWorld**: A and B are different codebases that share a spec. The story already notes where they differ on purpose (error wording, redirect target for `/editor`). Other differences are **spec questions** unless one implementation breaks the story or is inconsistent with itself (e.g. the tab name does not match the clicked tag, or a preview title differs from the article title).
- **Sauce Demo `locked_out_user`**: only the login refusal is checked; it cannot reach other screens.

## 6. Finding records

### 6.1 IDs

| Kind | Format | Example |
|---|---|---|
| Chartered session finding | `ET-<SD|TS|RW>-<charter nn>-<nn>` | `ET-SD-01-03` = 3rd finding in charter ET-SD-01 |
| Ad-hoc finding | `AH-<SD|TS|RW>-<YYYYMMDD>-<nn>` | `AH-TS-20261210-01` |

Numbers run across variants within one charter. The variant is a field, not part of the ID. If the same behavior shows up on several variants, keep one ID and list all the variants.

### 6.2 Fields

| Field | Content |
|---|---|
| ID | As above |
| Variant | Account / build / implementation where it happens (and "not on baseline" or "also on baseline") |
| Area / screen | e.g. Cart, Checkout step two, Product detail; plus URL |
| Expected → actual | What the oracle says → what happened. Name the oracle: `AC-5.1`, `baseline`, `self-consistency`, `general`. |
| Steps | Numbered, from a fresh context |
| Evidence | Screenshot file names, console errors, failed requests |
| Suggested classification | **defect candidate** / **spec question** / **environment** (site down, slow, network) / **data** (shared demo data, someone else's changes) |
| Suggested severity | Critical / Major / Minor / Trivial (below) |
| Notes | Reproduced again? (yes/no, how many times) · related findings |

### 6.3 Severity (proposal)

| Severity | Meaning on these apps |
|---|---|
| Critical | Wrong money (price, total, tax, charged amount), order cannot be completed, data shown to the wrong user, access control bypassed, page unusable |
| Major | Core function misbehaves (cart, sort, search, filter, quantity, login, navigation to the wrong item), validation missing, error not shown, wrong product data shown |
| Minor | Text errors, non-core UI behavior, layout misalignment that does not block a task, accessibility issues |
| Trivial | Cosmetic: spacing, typos in low-visibility places |

## 7. Stop conditions

End the session (and record why) when any of these happens:

| Condition | What to do |
|---|---|
| Time-box reached | Stop exploring, do the wrap-up. List unexplored ideas. |
| Agent budget or turn limit reached | Write findings and notes collected so far. Mark the session "incomplete: budget". |
| The next action would break a guardrail (§4) | Do not do it. Record "stopped before: <action>" and continue with other ideas, or end if none remain. |
| Toolshop shared account login fails, or a lock message appears | Stop all logged-in work on that build at once. Report as environment. No retries. |
| Site down, very slow (pages > ~30 s), or returning server errors on every page | Retry once after a short wait. If still failing, end the session as "environment" and reschedule. |
| A finding blocks the rest of the charter (e.g. cannot log in on a variant) | Record it, explore what is still reachable, end early. |

## 8. Heuristics and oracles

Use these as a checklist of ways to look, not as a script.

| Heuristic | What to try on these apps |
|---|---|
| **Consistency with baseline** | Same path on both sides; compare every visible value, the order of lists, button labels, messages, URLs |
| **Consistency with the story** | Read the AC wording exactly (messages, counts, formats like `$0.00`) |
| **Consistency with itself** | The same product shows the same name, price, image and description in list, detail, cart, checkout overview. Badge count = items in cart. Totals = sum of lines. Tab name = clicked tag. |
| **CRUD and state** | Add → change → remove → add again. Check after page change, back button, reload, logout/login. Check empty states (empty cart, zero results). |
| **Every option, not just the AC one** | All sort options, all menu items, all categories, every product (not only the first). |
| **Boundaries and invalid input** | Quantity 0, 1, negative, large, decimal, typed text; empty fields; spaces only; very long text; special characters; leading/trailing spaces; letter case |
| **Order and timing** | Fill fields in a different order; click twice quickly; use the browser back button in the middle of a flow; open a deep URL directly |
| **Navigation and routing** | Every link and button goes where its label says; direct URL access to inner pages while logged out; unknown URLs |
| **Layout and visual** | Alignment, overlap, cut-off text, wrong or broken images, styles that differ from the baseline; check at a desktop and a narrow (mobile-width) viewport |
| **Console and network** | JavaScript errors and failed requests at each step, even when the screen looks fine |
| **Accessibility basics** | Keyboard-only path through the main flow, visible focus, form labels, image alt text, buttons with names, page title |
| **Messages** | Every error message is shown, readable, tied to the right field, and goes away when fixed |

# User stories (test basis)

# Toolshop User Stories (as-is behavior)

- Target: Practice Software Testing "Toolshop" (a practice tool web shop)
  - Normal version: https://practicesoftwaretesting.com
  - Buggy version: https://with-bugs.practicesoftwaretesting.com (defects planted on purpose; URLs use the `/#/…` form)
- Written from: the as-is behavior observed on screen in the **normal version**. The requirements are the same for the buggy version.
- This document is the test basis for the TCs (`output/testcases/TC_Web_Toolshop_M1.csv`) and the automation (`skills/automation/tests/specs/toolshop`).

**How to read**: each story follows "As a [who], I want [what] (why)", and every acceptance criterion (AC) has a number. TCs trace back to AC numbers.

---

## US-TS-1 Product list · menu

As a visitor, I want to see the products and the menu on Home (to know what is sold).

- **AC-1.1** Home lists 9 products per page, each with a name and a price (`$0.00` format).
- **AC-1.2** The top menu reads Home · Categories · Contact · Sign in, and the search button reads Search.

## US-TS-2 Search · sorting

As a visitor, I want to search and sort products (to find the tool I want quickly).

- **AC-2.1** Entering a keyword and clicking Search shows "Searched for: [keyword]" and lists only products with the keyword in the name.
- **AC-2.2** Sorting by "Price (Low - High)" lists prices in ascending order.
- **AC-2.3** Sorting by "Name (A - Z)" lists product names in ascending order.

## US-TS-3 Product detail

As a visitor, I want to see the product detail (to check before buying).

- **AC-3.1** The detail page shows the name, unit price and description of the product picked from the list.
- **AC-3.2** Clicking the `+` button increases the quantity by 1.

## US-TS-4 Cart

As a visitor, I want to add the quantity I need and check the amounts (to know the total before ordering).

- **AC-4.1** Clicking "Add to cart" shows "Product added to shopping cart." and the cart badge increases by the added quantity.
- **AC-4.2** The cart shows the added product name and quantity as added.
- **AC-4.3** The line price is unit price × quantity, and the total is the sum of the line prices.

## US-TS-5 Login

As a customer, I want to log in (to see my orders and my details).

- **AC-5.1** Clicking Login with empty email and password shows "Email is required" and "Password is required" respectively.
- **AC-5.2** Logging in with an unregistered account shows "Invalid email or password" and the user stays on the login page.
- **AC-5.3** Logging in with a correct account moves to My account (`/account`, title "My account").
- Note: repeated wrong passwords lock the account ("Account locked, too many failed attempts…"). The public account of the hosted demo is shared by everyone, so never enter a wrong password for it.

## US-TS-6 Contact

As a visitor, I want to send an inquiry (to ask about a product).

- **AC-6.1** First name, Last name, Email, Subject and Message are all required. Clicking Send with them empty shows "[field] is required" for each field.

<!-- first user message -->
Session briefing

Environment
Site under test: https://with-bugs.practicesoftwaretesting.com
Addresses in this build have the form /#/path (e.g. /#/contact). Baseline (normal build): https://practicesoftwaretesting.com — you may open it for a side-by-side check.
The shared customer account is not needed in this charter and is blocked. For login failure checks use an unregistered address such as qa-unregistered@example.com with the password welcome01.

Variant: with-bugs · baseline: normal

Time-box: 40 min.

Charter file introduction
# Exploratory Test Charters: Toolshop (Practice Software Testing)

> **Targets**: normal build `https://practicesoftwaretesting.com` (baseline) · with-bugs build `https://with-bugs.practicesoftwaretesting.com` (`/#/…` routes)
> **Test basis**: `input/specs/Toolshop_USER_STORIES.md` (US-TS-1 … US-TS-6)
> **Method**: Session-based exploratory testing. Rules, evidence and finding format: `../ET-GUIDE_agent-exploratory-testing.md`
> **Written**: before any session was run. Priorities come from risk inferred from the stories, not from known defects.

The stories say the with-bugs build has planted defects and the same requirements as the normal build. Which defects are planted is not known. Every charter runs on both builds: a short pass on the normal build for reference, then the with-bugs build.

**Shared data caution**: the hosted demo contains products and brands added by other visitors, and lists can change between days. Record the product names used, and classify differences that come only from data as `data`.

**Shared account caution**: the public demo customer account is shared by everyone and **locks after repeated wrong passwords**. Never type a wrong password for it, on either build. Failure checks use an unregistered email.

---

Charter ET-TS-03 (**P2** · Data display: a shopper who cannot find the right tool, or sees it at the wrong price, does not buy)
Mission: Explore **search, sorting, filters and pagination** with many keywords and all sort options to discover wrong results, wrong order and inconsistent counts
Scope: Search box and "Searched for:" text, every sort option, category and brand filters, price range, pagination, combinations and resets
Out of scope: Product detail content (ET-TS-04)
Related stories: US-TS-1, US-TS-2

### ET-TS-03 Search, sorting, filters and pagination (P2, 40 min per build)

**Test ideas**
- Search a full product name, a part of a name, different letter case, a keyword with spaces, special characters, a keyword with no results, and an empty search. Check "Searched for: [keyword]" and that every result contains the keyword (AC-2.1).
- Every sort option in the list (not only Price Low–High and Name A–Z, AC-2.2–2.3): check the whole visible order, also on page 2 and later.
- Sort, then search; search, then sort; filter by category, then by brand; combine with price range; clear each filter. Does the list come back as it was?
- Pagination: 9 per page (AC-1.1); move through all pages; check for repeated or missing products between pages; the last page.
- Count of results vs what is shown; empty-state text.
- Reload with a sort or filter active; browser back after changing a page.

**Oracles**: AC-1.1, AC-2.1–2.3; normal build with the same query (allowing for shared data); self-consistency (sorted order, filters).

**Guardrails**: Manual pace; no scripted search loops.

Reference notes from an earlier session of the same charter
Reference session ET-TS-03-normal-01 (normal), status Done.
Notes:
- Baseline session on the normal build https://practicesoftwaretesting.com, logged out, desktop viewport. Nothing was added to the cart, so no cleanup was needed.
- Default Home: price range 1-100, 5 pages x 9 = 45 products, no repeats. Page 1: Combination Pliers $14.15, Pliers $12.01, Bolt Cutters $48.41, Long Nose Pliers $14.24 (Out of stock), Slip Joint Pliers $9.17, Claw Hammer with Shock Reduction Grip $13.41, Hammer $12.58, Claw Hammer $11.48, Thor Hammer $11.14. Page 5 last product: Cordless Drill 12V $46.50.
- Sort Name A-Z is correct over all 5 pages (Adjustable Wrench ... Wood Saw). Name Z-A page 1 starts with Wood Saw. Price Low-High: page 1 $3.55-$9.17, page 2 $10.07-$13.41, page 4 $20.33-$45.23, page 5 $46.50-$89.55. Price High-Low page 1: $89.55-$46.50. CO2 A-E: 10 B, 12 C, 19 D, 4 E (no A). CO2 E-A starts with the 4 E products. All correct.
- ET-TS-03-01: changing sort while on page 5 shows sorted page 1 products, but the pager still marks page 5 active and '»' disabled. Clicking '5' then does nothing.
- Once, Price Low-High page 5 showed $82.85 instead of $89.55. I could not reproduce it (later reads showed $89.55), so it is probably a read during a list refresh or shared data. Not logged.
- Search: 'pliers' gives 4 (Combination, Pliers, Long Nose, Slip Joint), 'THOR HAMMER' gives Thor Hammer (case-insensitive), 'zzqx' shows "0 products found for 'zzqx'" + "There are no products found.", '%%%' gives 0, '  hammer  ' gives the caption 'Searched for: hammer' and 6 results.
- ET-TS-03-02: 'hammer' gives 6 results without Sledgehammer, 'ham' gives 7 with Sledgehammer, 'ledge' gives 0. With a sort applied after the search, 'hammer' gives 7.
- ET-TS-03-03: 1-2 character terms (and an empty search) are silently ignored, with no message, and the old 'Searched for:' results stay.
- ET-TS-03-04: sort then search returns unsorted results while the dropdown keeps the sort. Search then sort works.
- Filters: category Hammer gives 7. Hammer + Pliers gives 12 over 2 pages, sorted High-Low correctly. Adding brand ForgeFlex Tools gives 8. Clearing all restores 5 pages. Eco-friendly gives 10 (all B). Power Tools parent checks Grinder/Sander/Saw/Drill and gives 5 products.
- Price range: 1-40 gives 4 pages / 34 products (page 4 has 7, ending with Washers $3.55). 1-200 gives 6 pages, including Random Orbit Sander $100.79, Cordless Drill 20V $125.23, Cordless Drill 18V $119.24 and shared qa-rmy18nc5e products.
- ET-TS-03-05: search 'drill' ignores the 1-100 price range and shows the $125.23 and $119.24 products. The default range hides products over $100 from browsing.
- A reload resets sort, range and page to the defaults (the URL holds no state). ET-TS-03-06: browser Back from a product opened on page 3 returns to page 1.
- Console: only the expected 401 GET https://api.practicesoftwaretesting.com/users/me (logged out) and one aborted /cdn-cgi/rum beacon.
- Shared data: during the session other visitors added many 'qa-rmy18nc5e ...' categories and brands. Counts that include products over $100 may vary.
Looked solid:
- All 7 sort options give the correct order over every page (default range)
- Pagination: 9 per page, no repeats or gaps across 45 products, last page '»' disabled
- Case-insensitive search, trailing and leading spaces trimmed in the caption, zero-result empty state, '%' not treated as a wildcard
- The X button clears the search and restores the default list
- Category multi-select, brand filter, eco filter and price range combine correctly with sort and pagination
- Unchecking all filters restores the full list
Findings logged on this reference (behaviour that is also on the reference is a spec question, not a variant defect):
- Changing sort while on page 5 shows sorted page 1 products, but the pager still marks page 5 as active and "»" as disabled: expected The pager should show the page whose products are listed. After a sort change the list resets to the first page, so page 1 should be active and "»" enabled. -> actual After Name (A - Z) the list showed "Adjustable Wrench, Angled Spanner, Belt Sander, …", which is sorted page 1 (page 2 of the same sort starts with "Combination Pliers"). The pager still had page 5 as "page-item active" and "»" as "page-item disabled". Same with Name (Z - A): the list showed "Wood Saw, Wood Carving Chisels, Washers, …" (the first products) while page 5 stayed active. Clicking "2" fixes the pager.
- Search "hammer" leaves out "Sledgehammer", but the shorter "ham" finds it: expected AC-2.1: the search lists products with the keyword in the name. "Sledgehammer" contains "hammer", so it should be in the "hammer" results, as it is for "ham". Results for a longer keyword should be a subset of the results for its prefix, not miss a match. -> actual "Searched for: hammer" / "6 products found for 'hammer'": Claw Hammer with Shock Reduction Grip, Hammer, Claw Hammer, Thor Hammer, Claw Hammer with Fiberglass Handle, Court Hammer (no Sledgehammer). "Searched for: ham" / "7 products found for 'ham'": the same 6 plus "Sledgehammer". "ledge" finds 0 products, so matching inside a word is not consistent either.
- A search term shorter than 3 characters is silently ignored, and the old "Searched for:" results stay on screen: expected General expectation (§8 Messages): if the search needs a minimum length, the user should see a message. At least, the page should not keep claiming "Searched for: hammer" while the field holds a different term. -> actual After searching "hammer", entering "ab" (or "%") and clicking Search or pressing Enter does nothing. The page still shows "Searched for: hammer" / "6 products found for 'hammer'" with the hammer results. The input gets the class "form-control ng-invalid ng-dirty ng-touched", but no validation message is shown. "%%%" (3 characters) runs a search normally and shows "0 products found for '%%%'".
- A new search ignores the selected sort: the dropdown still shows the sort, but the results come back unsorted: expected Self-consistency / AC-2.2: while "Price (Low - High)" or "Price (High - Low)" is shown as selected, the listed results should be in that order. Search-then-sort does sort the results, so sort-then-search should too. -> actual Sort "Price (High - Low)" (value price,desc), then search "hammer": prices $13.41, $12.58, $11.48, $11.14, $20.14, $18.63 (default order). Sort "Price (Low - High)" (price,asc), then search "pliers": $14.15, $12.01, $14.24, $9.17. The dropdown keeps showing the selected sort in both cases.
- Price range 1–100 is applied to the default list but not to search: "drill" lists $125.23 and $119.24 products while the slider shows 1–100: expected Self-consistency: one price range should give the same result on browse and search. Either both show products over $100 or neither does. -> actual After a reload the slider is at min 1 / max 100 (aria-valuenow). The default list has 5 pages (45 products) and hides products over $100. "Cordless Drill 20V" ($125.23), "Cordless Drill 18V" ($119.24) and "Random Orbit Sander" ($100.79) only appear after moving max to 200, which gives 6 pages. Searching "drill" with the slider still at 1–100 shows "4 products found for 'drill'": Cordless Drill 20V $125.23, Cordless Drill 24V $66.54, Cordless Drill 18V $119.24, Cordless Drill 12V $46.50.
- Browser Back from a product opened on page 3 returns to page 1 of the list: expected General expectation (§8 Order and timing): Back returns the shopper to the list page they came from (page 3). -> actual After Back, the list shows page 1 (first product "Combination Pliers", active page "1"). The URL stays https://practicesoftwaretesting.com/ for every page, so the page number is not in the history. Sort, filter and search state are also not kept across a reload (see notes).
