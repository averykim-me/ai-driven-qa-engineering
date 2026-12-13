# Exploratory Test Charters: Sauce Demo

> **Target**: https://www.saucedemo.com
> **Test basis**: `input/specs/SauceDemo_USER_STORIES.md` (US-SD-1 … US-SD-6)
> **Method**: Session-based exploratory testing. Rules, evidence and finding format: `../ET-GUIDE_agent-exploratory-testing.md`
> **Variants**: `standard_user` (baseline) · `problem_user` · `error_user` · `visual_user`. `locked_out_user` is used only in ET-SD-04. Password for all: `secret_sauce` (published on the login page).
> **Written**: before any session was run. Priorities come from risk inferred from the stories, not from known defects.

The stories say the three non-baseline accounts have planted defects but the same requirements as the baseline. Which defects they have is not known. Every charter is therefore run on every variant, with a short baseline pass first for reference.

---

## 1. Session plan

| Item | Value |
|---|---|
| Charters | 7 |
| Time-box | Per charter **per variant**; sum for one variant = 230 min |
| Sessions | 7 charters × 4 variants = 28 sessions (ET-SD-04 also covers `locked_out_user` inside its time-box) |
| Total | 230 × 4 = 920 min (~15.3 h), plus debriefs |
| Order | By priority (P1 first). Within a charter: baseline, then `problem_user`, `error_user`, `visual_user` |
| Debrief | After each P1 charter, and once after all charters |

## 2. Charter table

| ID | Mission | Scope | Out of scope | Variant(s) | Time-box | Priority · risk reason | Related stories |
|---|---|---|---|---|---|---|---|
| ET-SD-01 | Explore **checkout overview and order completion** with carts of 1, several and all 6 products to discover wrong amounts, wrong items or a flow that cannot finish | Checkout step two (overview), Finish, complete page, Back Home, Cancel from overview | Customer info validation (ET-SD-03) | All 4 | 40 | **P1** · Money: the shopper pays what the overview says; wrong item total, tax or total is the costliest failure | US-SD-5, US-SD-3 |
| ET-SD-02 | Explore **cart integrity** with add/remove from the list, the product detail page and the cart page to discover badge, button-state and cart-content mismatches | Add/Remove on list and detail, badge, cart page, Continue Shopping, Remove in cart, persistence across pages, reload, logout/login, Reset App State | Amount calculation (ET-SD-01) | All 4 | 35 | **P1** · Cart integrity: what is in the cart is what gets ordered | US-SD-3 |
| ET-SD-03 | Explore the **customer information form** with empty, partial, unusual and reordered inputs to discover validation gaps and values landing in the wrong place | Checkout step one: First Name, Last Name, Zip; Continue; Cancel; error messages and their dismiss button | Overview amounts | All 4 | 30 | **P1** · An order with missing or wrong delivery data, or a form that blocks every order | US-SD-4 |
| ET-SD-04 | Explore **login, logout and access control** with valid, invalid and locked credentials and direct URLs to discover auth bypasses and wrong messages | Login form, all error messages, locked account, logout from menu, direct URL access to every inner page while logged out, back button after logout | Account creation (none exists) | All 4 + `locked_out_user` | 30 | **P2** · Auth/access: someone could order with another's account, or a user cannot get in | US-SD-1, US-SD-6 |
| ET-SD-05 | Explore the **product catalogue** (list, all 4 sort options, all 6 detail pages) to discover wrong or mismatched names, prices, descriptions, images and sort orders | Inventory list, sort dropdown (all options), product detail pages, Back to products | Cart behavior | All 4 | 35 | **P2** · Data display: wrong price or image on the list or detail misleads the purchase | US-SD-2 |
| ET-SD-06 | Explore **menus, navigation and links** to discover dead links, wrong destinations and menu states that break the flow | Burger menu (All Items, About, Logout, Reset App State), open/close, cart icon, footer social links, back/forward in the browser, page titles | Third-party sites beyond their first page | All 4 | 30 | **P3** · Navigation: an exit or a dead end costs the order, but money is not directly affected | US-SD-6 (adjacent) |
| ET-SD-07 | Explore **visual layout and accessibility basics** on every page at desktop and mobile width to discover layout breaks, misaligned or wrong elements and keyboard/label problems | All pages of the main flow, compared screenshot-to-screenshot with the baseline; keyboard-only path; alt text, labels | Pixel-perfect design review | All 4 | 30 | **P3** · Layout and usability: errors here hide buttons or mislead, but rarely change data | US-SD-2 (AC-2.3), all (adjacent) |

---

## 3. Charters

### ET-SD-01 Checkout overview and order completion (P1, 40 min per variant)

**Test ideas**
- Order 1 cheap item, 1 expensive item, 2 items, all 6 items. For each, write down each line price from the list page and compare with the cart and the overview.
- Item total = sum of line prices (AC-5.1); Total = Item total + Tax (AC-5.2). Recalculate by hand to the cent.
- Check that tax looks consistent across carts (e.g. same rate relative to item total on the baseline); compare the tax for the same cart on each variant.
- Check that the overview lists the same products, names, quantities and descriptions as the cart.
- Check payment and shipping information shown on the overview against the baseline.
- Finish: "Thank you for your order!" (AC-5.3); cart badge cleared afterwards; Back Home returns to the product list with all buttons back to "Add to cart".
- Cancel on the overview: where does it go, is the cart kept?
- Browser back from the complete page and from the overview; reload the overview.
- Try to reach the overview or complete page with an empty cart (via the normal flow and via direct URL) — what happens?
- Remove items from the cart after reaching step one, then go forward again: does the overview match the new cart?

**Oracles**: AC-5.1–5.3; hand calculation; baseline values for the same cart; self-consistency list ↔ cart ↔ overview.

**Guardrails**: Finish is allowed (browser-only shop). Use fake customer data only.

---

### ET-SD-02 Cart integrity (P1, 35 min per variant)

**Test ideas**
- Add each of the 6 products one by one from the list; badge +1 each time and button becomes "Remove" (AC-3.1). Then remove each one (AC-3.2), badge disappears at 0.
- Add from the **product detail page** instead of the list; check the list button state after going back.
- Add on the list, remove on the detail page, and the other way round.
- Open the cart: every added product is there, with the right name, price and quantity; nothing extra.
- Remove from the cart page; Continue Shopping; check that list buttons and badge agree.
- Reload the page, navigate across pages, log out and log in again: is the cart kept as on the baseline?
- Reset App State from the menu: badge and buttons both reset? Compare with baseline.
- Click Add/Remove quickly several times; add all 6 then remove all 6.
- Compare whether each button affects **its own** product (click Add on product 4, check that product 4 is the one in the cart).

**Oracles**: AC-3.1–3.2; badge count = number of items in cart page; baseline behavior for reload/logout/reset.

**Guardrails**: None beyond the common ones.

---

### ET-SD-03 Customer information form (P1, 30 min per variant)

**Test ideas**
- Continue with each field empty in turn, and with all empty; read each message exactly. AC-4.1 gives "First Name is required" for First Name; check that Last Name and Zip have their own message on the baseline and compare.
- Type in each field and check the value stays in that field (AC-4.2); type in a different order (Zip first); type, clear and retype.
- Spaces only, very long values, digits in names, letters in Zip, special characters, non-Latin letters.
- Dismiss the error message (X button) and check the field highlights.
- Cancel: where does it go, is the cart kept? Back button from step two to step one: are the values kept or cleared, as on the baseline?
- Keyboard: Tab order through the fields, Enter to submit.

**Oracles**: AC-4.1–4.2; baseline messages and behavior for the fields with no AC.

**Guardrails**: Fake values only.

---

### ET-SD-04 Login, logout and access control (P2, 30 min per variant)

**Test ideas**
- Empty username (AC-1.3), empty password, both empty, wrong password, unknown user (AC-1.4), username with spaces or different letter case.
- `locked_out_user` with the correct password (AC-1.2).
- Valid login lands on `/inventory.html` with 6 products (AC-1.1) for each variant.
- Logout from the menu (AC-6.1); then direct URL access to `/inventory.html` (AC-6.2), and to the cart, checkout step one, step two, complete and a product detail URL.
- Browser back after logout: does any inner page come back?
- Error message close button; message clears on a new attempt?
- Log in as one variant, log out, log in as another: does any state (cart, sort) carry over from the first account?

**Oracles**: AC-1.1–1.4, AC-6.1–6.2; baseline for pages with no AC.

**Guardrails**: Keep login attempts manual-speed; no scripted credential loops.

---

### ET-SD-05 Product catalogue (P2, 35 min per variant)

**Test ideas**
- Use **all four** sort options, not only the two in the ACs (AC-2.1, AC-2.2): check order of names and prices each time; switch back and forth; reload after sorting.
- Record name, price, description and image for all 6 products on the list. Each image is different (AC-2.3).
- Open each product's detail page from its **name** and from its **image**: is it the same product, with the same name, price, description and image as on the list?
- Back to products from detail: is the sort choice kept (as on baseline)?
- Compare every value with the baseline side by side.
- Look for text that is truncated, placeholder-like, or different between list and detail.

**Oracles**: AC-2.1–2.3; self-consistency list ↔ detail; baseline values.

**Guardrails**: None beyond the common ones.

---

### ET-SD-06 Menus, navigation and links (P3, 30 min per variant)

**Test ideas**
- Open and close the burger menu from every page; each item (All Items, About, Logout, Reset App State) does what its label says.
- About: note the destination; check only that it loads (do not browse the external site).
- Footer social links: targets and whether they open in a new tab.
- Cart icon from every page; Continue Shopping; Back to products; Cancel buttons in checkout.
- Browser back/forward through the whole flow; page title of each page.
- Unknown paths under the site (e.g. a typo in the inventory URL) — what is shown?

**Oracles**: Labels vs destinations; baseline destinations; self-consistency.

**Guardrails**: Do not log in to or interact with external sites.

---

### ET-SD-07 Visual layout and accessibility basics (P3, 30 min per variant)

**Test ideas**
- Take screenshots of login, list, detail, cart, step one, step two and complete pages at the same desktop viewport on baseline and variant; compare element positions, sizes, colors, fonts, images, icons and button alignment.
- Repeat at a narrow (mobile) width on the main pages.
- Check that buttons and prices sit with the right product card; nothing overlaps or is cut off.
- Keyboard-only: log in, sort, add to cart, check out; is focus visible?
- Image alt text, form labels or accessible names, buttons with names, page title.
- Console errors on each page.

**Oracles**: Baseline screenshots; general layout and WCAG basics.

**Guardrails**: None beyond the common ones.

---

## 4. Not chartered (decided by the QA lead)

- The login page also lists other accounts that the story's account table does not include. They are not chartered in this round; add a charter only if the lead decides to widen the basis.
- Performance or load: forbidden on a public demo.
