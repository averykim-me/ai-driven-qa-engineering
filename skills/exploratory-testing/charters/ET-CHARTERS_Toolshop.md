# Exploratory Test Charters: Toolshop (Practice Software Testing)

> **Targets**: normal build `https://practicesoftwaretesting.com` (baseline) · with-bugs build `https://with-bugs.practicesoftwaretesting.com` (`/#/…` routes)
> **Test basis**: `input/specs/Toolshop_USER_STORIES.md` (US-TS-1 … US-TS-6)
> **Method**: Session-based exploratory testing. Rules, evidence and finding format: `../ET-GUIDE_agent-exploratory-testing.md`
> **Written**: before any session was run. Priorities come from risk inferred from the stories, not from known defects.

The stories say the with-bugs build has planted defects and the same requirements as the normal build. Which defects are planted is not known. Every charter runs on both builds: a short pass on the normal build for reference, then the with-bugs build.

**Shared data caution**: the hosted demo contains products and brands added by other visitors, and lists can change between days. Record the product names used, and classify differences that come only from data as `data`.

**Shared account caution**: the public demo customer account is shared by everyone and **locks after repeated wrong passwords**. Never type a wrong password for it, on either build. Failure checks use an unregistered email.

---

## 1. Session plan

| Item | Value |
|---|---|
| Charters | 7 |
| Time-box | Per charter **per build**; sum for one build = 240 min |
| Sessions | 7 charters × 2 builds = 14 sessions |
| Total | 240 × 2 = 480 min (8 h), plus debriefs |
| Order | By priority (P1 first). Within a charter: normal build (reference), then with-bugs |
| Debrief | After each P1 charter, and once after all charters |

## 2. Charter table

| ID | Mission | Scope | Out of scope | Variant(s) | Time-box | Priority · risk reason | Related stories |
|---|---|---|---|---|---|---|---|
| ET-TS-01 | Explore the **cart and its amounts** with several products and quantities to discover wrong line prices, totals, quantities or badge counts | Add to cart from detail, toast message, badge, cart page lines, quantity change and removal in the cart, empty cart, totals | Checkout steps after the cart (ET-TS-02) | Normal, with-bugs | 40 | **P1** · Money: the cart total is what the customer is asked to pay | US-TS-4, US-TS-3 |
| ET-TS-02 | Explore the **checkout steps up to the final confirm** with the cart from ET-TS-01 to discover lost items, changed amounts and broken step validation | Checkout step navigation, sign-in step (guest option if offered), billing address fields and validation, payment method choice and its fields | **Confirming the order**; saving addresses to the account | Normal, with-bugs | 40 | **P1** · Money and order integrity: amounts or items that change between cart and payment | US-TS-4 (adjacent), US-TS-5 |
| ET-TS-03 | Explore **search, sorting, filters and pagination** with many keywords and all sort options to discover wrong results, wrong order and inconsistent counts | Search box and "Searched for:" text, every sort option, category and brand filters, price range, pagination, combinations and resets | Product detail content (ET-TS-04) | Normal, with-bugs | 40 | **P2** · Data display: a shopper who cannot find the right tool, or sees it at the wrong price, does not buy | US-TS-1, US-TS-2 |
| ET-TS-04 | Explore **product detail pages** for many products with quantity controls to discover mismatches with the list and quantity bugs | Name, price, description, image, category/brand labels, quantity `+`/`−` and typed quantity, related products, out-of-stock items, links back | Favorites (need login and leave data) | Normal, with-bugs | 30 | **P2** · Data display and quantity: the detail page is where the buying decision and quantity are set | US-TS-3, US-TS-1 |
| ET-TS-05 | Explore **login and account surfaces** without risking the shared account to discover wrong validation, wrong messages and access-control gaps | Login form validation, unregistered-email login, register and forgot-password forms (validation only, no submit with valid data), direct URL to account pages while logged out; one careful login with the shared account to view account pages read-only | Changing any account data; wrong password on the shared account; registering | Normal, with-bugs | 35 | **P2** · Auth/access: customer data and orders behind login | US-TS-5 |
| ET-TS-06 | Explore the **contact form** with empty, invalid and unusual inputs to discover missing or wrong validation | All fields, required messages, email format, subject list, message length, attachment field, message placement | **Sending a valid message** | Normal, with-bugs | 25 | **P3** · A broken form loses inquiries; no money involved | US-TS-6 |
| ET-TS-07 | Explore **navigation, menus, other pages and layout** to discover dead links, wrong destinations, broken layouts and accessibility basics | Top menu (AC-1.2), Categories submenu, footer, language switch (if shown), rentals or other pages reachable from the menu, unknown routes, back/forward, narrow viewport, keyboard | External sites | Normal, with-bugs | 30 | **P3** · Navigation and usability; affects every visit but rarely money | US-TS-1 |

---

## 3. Charters

### ET-TS-01 Cart and amounts (P1, 40 min per build)

**Test ideas**
- Add one product with quantity 1; then the same product again; then a different product with quantity 3 set with `+`. Check the toast "Product added to shopping cart." and that the badge grows by the added quantity each time (AC-4.1).
- Cart page: each product name and quantity as added (AC-4.2). Line price = unit price × quantity; total = sum of lines (AC-4.3). Recalculate by hand to the cent.
- Change the quantity in the cart (up, down, typed value, 0, negative, decimal, very large); remove a line; remove all lines. Do totals and badge follow?
- Compare the unit price in the cart with the unit price on the detail page and the list.
- Reload the cart page; open it in a new tab; navigate away and back: is the cart kept as on the normal build?
- Products with long names or high prices: formatting of `$0.00` amounts, thousands separators.
- Double-click "Add to cart".

**Oracles**: AC-4.1–4.3; hand calculation; normal build for the same products and quantities; self-consistency detail ↔ cart.

**Guardrails**: Empty the cart at the end of the session.

---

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

---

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

---

### ET-TS-04 Product detail pages (P2, 30 min per build)

**Test ideas**
- Open at least 6 products from different pages, categories and sort orders. Name, unit price and description match what was picked on the list (AC-3.1); the image matches the product.
- Quantity: `+` adds 1 (AC-3.2); `−` at 1; typing 0, negative, decimal, letters, a very large number; then Add to cart and check what was added.
- Related products: open them; do they belong with this product (as on the normal build)?
- Out-of-stock or rental products, if shown: can they be added?
- Open a product URL directly, reload it, and use the browser back button to the list (is page/sort kept?).
- Category and brand labels on the detail vs the filter they were found under.

**Oracles**: AC-3.1–3.2; list values; normal build.

**Guardrails**: Do not add favorites. Empty the cart at the end.

---

### ET-TS-05 Login and account surfaces (P2, 35 min per build)

**Test ideas**
- Login with both fields empty (AC-5.1), with only one field, with a badly formed email, with an **unregistered** email (AC-5.2). Read each message exactly and where it is placed.
- Register and forgot-password forms: open them, submit empty or invalid values to see validation. Do not submit valid data.
- While logged out, open account URLs directly (account, profile, favorites, invoices, messages): what is shown?
- One login with the shared demo account (pasted credentials) to check AC-5.3 (`/account`, title "My account"). Look at account pages **read-only**: names, menu, lists. Log out and check that account URLs are closed again and the back button does not show account data.

**Oracles**: AC-5.1–5.3; normal build; general access-control expectations.

**Guardrails**: **Never a wrong password for the shared account** — no password guessing, no letter-case or typo tests on its password. If its login fails or a lock message appears, stop logged-in work and record environment. No edits, no registration, no password changes.

---

### ET-TS-06 Contact form (P3, 25 min per build)

**Test ideas**
- Send with everything empty: "[field] is required" for First name, Last name, Email, Subject and Message (AC-6.1). Read each message exactly.
- Fill fields one at a time and resubmit; are messages cleared for fixed fields only?
- Email format variants; spaces only; very long values; short message; special characters.
- Subject dropdown: every option; default value.
- Attachment field (if shown): what types and sizes it says it accepts; pick nothing.
- When logged in vs logged out (only if already logged in from ET-TS-05): are name and email prefilled?

**Oracles**: AC-6.1; normal build.

**Guardrails**: **Never submit with all fields valid** (it sends a message). Stop before the last valid field if that would make Send succeed. Do not upload real files.

---

### ET-TS-07 Navigation, menus, other pages and layout (P3, 30 min per build)

**Test ideas**
- Top menu text Home · Categories · Contact · Sign in, and Search button text (AC-1.2). Each item and each Categories entry goes to the right page.
- Footer and any other links; language switch, if shown — does the text change consistently and back?
- Other pages reachable from menus (e.g. rentals, if listed): load, list, detail.
- Unknown routes, direct deep links, reload on inner pages, back/forward.
- Narrow (mobile) viewport: menu collapses and still works; no overlap.
- Keyboard-only through search and add to cart; labels, alt text, page titles; console errors.
- Compare screenshots page by page with the normal build.

**Oracles**: AC-1.2; normal build; general layout and accessibility.

**Guardrails**: Do not browse external sites beyond the first page.

---

## 4. Not chartered

- Order confirmation, registration, profile changes, favorites, invoices downloads that create data: forbidden on the hosted demo. If needed later, run them on a self-hosted copy.
- Performance or load: forbidden on a public demo.
