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
Shared public customer account: customer@practicesoftwaretesting.com / welcome01. Paste exactly, log in at most once; if the login fails, stop all logged-in work (guide §7). Empty the cart at the end.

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

Charter ET-TS-02 (**P1** · Money and order integrity: amounts or items that change between cart and payment)
Mission: Explore the **checkout steps up to the final confirm** with the cart from ET-TS-01 to discover lost items, changed amounts and broken step validation
Scope: Checkout step navigation, sign-in step (guest option if offered), billing address fields and validation, payment method choice and its fields
Out of scope: **Confirming the order**; saving addresses to the account
Related stories: US-TS-4 (adjacent), US-TS-5

### ET-TS-02 Checkout up to the final confirm (P1, 40 min per build)

**Test ideas**
- Start from a known cart (2–3 products, mixed quantities). At each checkout step compare items, quantities and amounts with the cart.
- Sign-in step: if a guest option is shown, use it with fake data. If only login is possible, log in once with the published shared demo account by pasting the credentials; if it fails, stop (see guardrails).
- Billing address: leave each field empty, use unusual values, check messages and whether "next" is blocked.
- Payment step: try each payment method in the list and look at the fields each one shows; leave fields empty or invalid to see validation. Stop before the final confirm.
- Go back one step and forward again: are entered values and amounts kept?
- Change the cart in another tab during checkout, then continue: what amount and items are shown?

**Oracles**: Cart values from ET-TS-01; normal build; self-consistency across steps.

**Guardrails**: **Never press the final confirm.** Never type a wrong password for the shared account; if the login fails or a lock message appears, stop all logged-in work on this build and record it as environment. Do not save addresses or payment data to the account. Empty the cart at the end.

Reference notes from an earlier session of the same charter
Reference session ET-TS-02-normal-01 (normal), status Done.
Notes:
- Baseline session ET-TS-02 on the normal build https://practicesoftwaretesting.com, logged out, guest checkout. Used about 7 of 40 min. Ended early at the harness wrap-up signal.
- Cart: Combination Pliers $14.15 x2 = $28.30; Bolt Cutters $48.41 x1 = $48.41; Hammer $12.58 x3 = $37.74; Total $114.45; badge 6. Toast "Product added to shopping cart." each time. Product IDs: 01M9D0GJJ5JCD72H0ZGQ1N1DC7, 01M9D0GJJEAA41V4J8566N3358, 01M9D0GJJQ1CMBSXE7H3BCK1B7.
- The stepper shows Cart 1 · Sign in 2 · Billing Address 3 · Payment 4. All steps stay on URL /checkout. The stepper items can't be clicked. Browser Back leaves checkout and goes to the previous product page.
- Sign in step has tabs 'Sign in' and 'Continue as Guest'. Guest with empty fields: 'Email is required', 'First name is required', 'Last name is required'. Email 'qa@': 'Email format is invalid'. Valid entry shows 'Continuing as guest: Test QA (qa@example.com)' and a Proceed to checkout button.
- Sign in tab with empty fields: 'Email is required', 'Password is required'.
- Billing: Country starts empty and Proceed is disabled. NL 1234AB + 42 autofills Street 'Gerritsenstraat', City 'Oosthuizen', State 'Groningen'. DE 10115 + 42 autofills 'Eckertplatz', 'Heidenheim an der Brenz', 'Rheinland-Pfalz'. Postal '<b>x</b>' for DE: 'The postal code format is not valid for the selected country.' House number '-1' is accepted. Editing House number runs the autofill again and overwrites a Street the user typed ('Teststrasse' became 'Eckertplatz'). Noted only, because the form says it fills fields automatically.
- Payment methods: Bank Transfer (Bank Name, Account Name, Account Number), Cash on Delivery (no fields, Check payment enabled), Credit Card (Credit Card Number, Expiration Date, CVV, Card Holder Name), Buy Now Pay Later (Monthly Installments 3/6/9/12), Gift Card (Gift Card Number, Validation Code). Messages: 'Bank name can only contain letters and spaces.', 'Account name can contain letters, numbers, spaces, periods, apostrophes, and hyphens.', 'Account number must be numeric.', 'Invalid card number format.', 'Invalid date format. Use MM/YYYY.', 'CVV must be 3 or 4 digits.', 'Please enter a valid gift card number: exactly 16 letters and/or digits.', 'Please enter a valid validation code: exactly 4 letters and/or digits.' Values in each method's fields are kept when switching between methods.
- The Billing and Payment steps show no order summary or total, so amounts can't be compared after step 1.
- Cart quantity boundaries: 2 gives 'Product quantity updated.', total $101.87; 0 is clamped to 1; -3 is clamped to 1; 999 is clamped to 99 with 'Product quantity updated. You can order at most 99 of this product.' (line $1,245.42, total $1,322.13, badge 102); 2.5 gives 'The quantity field must be an integer.' (see ET-TS-02-04). After a quantity update, Total and badge lag the line total by about 1–2 s.
- Guest and billing data are not kept when /checkout is opened again. Clicking the cart badge during the Payment step shows the cart table again.
- Console on every page: 401 GET https://api.practicesoftwaretesting.com/users/me (logged out, expected). On /checkout: repeated 'TypeError: Cannot read properties of null (reading 'cart_items')' at chunk-4MSJTYQJ.js. This is on the baseline, with no visible effect. Recorded as reference for the with-bugs comparison.
- Findings: ET-TS-02-01 (Street of spaces only accepted), -02 (empty red alert for invalid Card Holder Name), -03 (Credit Card with all fields empty enables Check payment), -04 (decimal quantity: line total and Total disagree, AC-4.3), -05 (silent block for an empty or very long Street). All are on the baseline: spec questions or reference.
- Cart emptied at the end: 'The cart is empty. Nothing to display.'
Looked solid:
- Cart line and total math for the mixed cart, and after changing quantities (2, 99)
- Clamping of quantity 0, negative and >99, with the badge staying in sync
- Guest form validation (required fields, email format)
- Checkout Sign in tab required-field messages
- Postal code format validation per country
- Bank Transfer and Gift Card field validation messages and disabled state
- Buy Now Pay Later needs an installment choice
- Payment field values kept when switching methods
- Removing items empties the cart, with the toast 'Product deleted.'
Findings logged on this reference (behaviour that is also on the reference is a spec question, not a variant defect):
- Billing Address accepts a Street made only of spaces and lets the user continue to Payment: expected General expectation for a shop: a required address field (Street, shown with placeholder "Your Street *") rejects whitespace-only input, the same way an empty Street keeps "Proceed to checkout" disabled. -> actual If Street is empty, "Proceed to checkout" is disabled and no inline message appears. If Street holds "   " (3 spaces), "Proceed to checkout" turns enabled. Clicking it opens the "Payment" step and the Street value stays "   ".
- Invalid Card Holder Name shows an empty red error alert with no message text: expected Self-consistency: the other Credit Card fields show a readable message for invalid input ("Invalid card number format.", "Invalid date format. Use MM/YYYY.", "CVV must be 3 or 4 digits."). Card Holder Name should explain its rule the same way. -> actual If Card Holder Name = "123", an element with class "alert alert-danger" appears under the field with empty text (""), and "Check payment" stays disabled. If Card Holder Name = "Test QA", the alert goes away.
- With Credit Card selected and all card fields empty, "Check payment" is enabled and no message is shown: expected Self-consistency with the other methods: with empty fields, Bank Transfer (Bank Name, Account Name, Account Number) and Gift Card (Gift Card Number, Validation Code) keep "Check payment" disabled, and so does Buy Now Pay Later with no installment chosen. Credit Card should also block "Check payment" until Credit Card Number, Expiration Date, CVV and Card Holder Name are filled. -> actual With Credit Card selected and Credit Card Number, Expiration Date, CVV and Card Holder Name all empty, "Check payment" is enabled and no alert appears. The inputs have no required attribute. Invalid non-empty values do disable the button ("Invalid card number format." etc.).
- Decimal cart quantity is rejected, but the line total is still calculated with it, so the line totals no longer add up to the Total: expected AC-4.3: "The line price is unit price × quantity, and the total is the sum of the line prices." When a quantity is rejected, the line should go back to the stored quantity, or the line and the Total should agree. -> actual After typing 2.5 in "Quantity for Hammer", the toast says "The quantity field must be an integer." The field keeps "2.5" and the Hammer line shows "$31.45" (12.58 × 2.5). "Total" stays "$89.29" and the badge stays 4. The lines add up to $28.30 + $48.41 + $31.45 = $108.16, which is not $89.29. After a reload, Hammer shows 1 / $12.58 and Total $89.29.
- Billing Address disables "Proceed to checkout" for an empty or very long Street without showing any message: expected General (§8 Messages): every validation error is shown, readable, and tied to the field. The Postal code field does this: "The postal code format is not valid for the selected country." -> actual If Street is empty, or holds a 300-character value "AAAA…A", "Proceed to checkout" is disabled and no alert or feedback text appears anywhere on the form (no element with class alert or invalid-feedback). The input has no maxlength.
