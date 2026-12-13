# Defects — Toolshop M1 release

> 35 defect reports in `defects/`. TSBUG-01–15 come from the TC run (2026-12-12), TSBUG-16–34 from the exploratory session of 2026-12-09, re-checked on 2026-12-12, TSBUG-35 from the agent TC run (2026-12-12, `07_agent-tc-run_live.md`).
> **Severity and class are the QA owner's decisions** (`06_risk-classification.xlsx`, 2026-12-12); "(was …)" shows the first proposal where it changed.
> Status is "Reported" for all: the targets are third-party demos, so nothing can be fixed or re-tested as fixed.
> Screenshots: `defects/evidence/` (RC and LIVE side by side) and the ET evidence folder linked from each ticket.

## Count (confirmed severity)

| | Critical | Major | Minor | Trivial | Total |
|---|---:|---:|---:|---:|---:|
| **RC — open** (decision needed + record only) | 0 | 17 | 8 | 2 | 27 |
| of which decision needed | 0 | 14 | 1 | 0 | 15 |
| RC — expected-value change (not counted as open) | 0 | 0 | 1 | 0 | 1 |
| Existing on LIVE too (record only) | 0 | 2 | 4 | 0 | 6 |
| LIVE only — not in this RC (record only) | 0 | 0 | 1 | 0 | 1 |

## List

| ID | Title | Severity | Class | Found in | Source |
|---|---|---|---|---|---|
| [TSBUG-01](defects/TSBUG-01.md) | Mobile: the Filters button does not open, so search and sort cannot be used | Major (was Critical) | decision needed | RC only | TC run |
| [TSBUG-02](defects/TSBUG-02.md) | Product detail: the + button does not increase the quantity | Minor (was Major) | decision needed | RC only | TC run |
| [TSBUG-03](defects/TSBUG-03.md) | Cart: every line price shows $00.00 | Major | decision needed | RC only | TC run |
| [TSBUG-04](defects/TSBUG-04.md) | Add to cart shows the error toast "Oeps, something went wrong." although the product is added | Major | decision needed | RC only | TC run |
| [TSBUG-05](defects/TSBUG-05.md) | Login: empty fields and a malformed email show only "Invalid email or password" | Minor (was Major) | record only | RC only | TC run |
| [TSBUG-06](defects/TSBUG-06.md) | Search: the keyword ' OR '1'='1 lists unrelated products | Major | record only | RC only | TC run |
| [TSBUG-07](defects/TSBUG-07.md) | Sorting is reversed: Price (Low - High) and Name (A - Z) sort descending | Minor | record only | RC only | TC run |
| [TSBUG-08](defects/TSBUG-08.md) | Contact: a selected Subject is ignored, so the form can never be sent | Major (was Minor) | record only | RC only | TC run |
| [TSBUG-09](defects/TSBUG-09.md) | Search responds slower on the RC | Minor | expected-value change | RC only | TC run |
| [TSBUG-10](defects/TSBUG-10.md) | Layout shift on the RC is much larger than on LIVE | Minor | record only | RC only | TC run |
| [TSBUG-11](defects/TSBUG-11.md) | Menu label typo: "Contakt" | Trivial | record only | RC only | TC run |
| [TSBUG-12](defects/TSBUG-12.md) | Contact: the Subject list contains error texts as options | Trivial | record only | RC only | TC run |
| [TSBUG-13](defects/TSBUG-13.md) | Contact form sends a request although First name, Last name or Email is empty (Chromium) | Minor | record only | Existing (LIVE too) | TC run |
| [TSBUG-14](defects/TSBUG-14.md) | No security response headers on the site and the API | Major | record only | Existing (LIVE too) | TC run |
| [TSBUG-15](defects/TSBUG-15.md) | Product detail loads slowly and shifts layout (Chromium) | Minor | record only | Existing (LIVE too) | TC run |
| [TSBUG-16](defects/TSBUG-16.md) | Adding a product that is already in the cart is lost: badge and quantity stay the same | Major | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-17](defects/TSBUG-17.md) | Cart total is one cent short for some carts (e.g. $60.41 instead of $60.42) | Major | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-18](defects/TSBUG-18.md) | Cart accepts quantity 0 and keeps the line after reload | Minor (was Major) | record only | RC only | ET 2026-12-09 |
| [TSBUG-19](defects/TSBUG-19.md) | Cart quantity is silently capped at 10 | Major | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-20](defects/TSBUG-20.md) | Decimal cart quantity 2.5 is silently saved as 2 | Major (was Minor) | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-21](defects/TSBUG-21.md) | Cart delete button does nothing | Major | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-22](defects/TSBUG-22.md) | Header logo image is broken (broken.png, 404) | Minor (was Trivial) | record only | RC only | ET 2026-12-09 |
| [TSBUG-23](defects/TSBUG-23.md) | Text errors: "Sorth", "Serch", "Reltded products", duplicated "Total" column header | Minor (was Trivial) | record only | RC only | ET 2026-12-09 |
| [TSBUG-24](defects/TSBUG-24.md) | Checkout: no "Continue as Guest" — only login is possible | Major | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-25](defects/TSBUG-25.md) | Payment step shows the same Account name / Account number fields for every payment method | Major | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-26](defects/TSBUG-26.md) | Bank Transfer accepts a non-numeric account number and HTML in the account name, and enables Confirm | Major | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-27](defects/TSBUG-27.md) | Payment method "Errror 304 - Missing Payment Gateway" can be selected and Confirm is enabled | Major | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-28](defects/TSBUG-28.md) | After login the user menu reads "User Data not found" | Major (was Minor) | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-29](defects/TSBUG-29.md) | Billing: City of spaces shows an empty red alert; the proceed button has no label | Minor | record only | RC only | ET 2026-12-09 |
| [TSBUG-30](defects/TSBUG-30.md) | Clicking the cart during the Payment step does not return to the cart | Major (was Minor) | decision needed | RC only | ET 2026-12-09 |
| [TSBUG-31](defects/TSBUG-31.md) | Billing accepts Postcode "abc!!", State "<b>x</b>" and a 300-character address | Major (was Minor) | record only | RC only | ET 2026-12-09 |
| [TSBUG-32](defects/TSBUG-32.md) | Cart: a rejected decimal quantity still changes the line total, so the lines no longer add up to the Total | Major (was Minor) | record only | Existing (LIVE too) | ET 2026-12-09 |
| [TSBUG-33](defects/TSBUG-33.md) | Cart page logs many "TypeError: Cannot read properties of null (reading 'cart_items')" errors | Minor (was Trivial) | record only | Existing (LIVE too) | ET 2026-12-09 |
| [TSBUG-34](defects/TSBUG-34.md) | Payment: an invalid Card Holder Name shows an empty red alert | Minor | record only | Existing (LIVE too) | ET 2026-12-09 |
| [TSBUG-35](defects/TSBUG-35.md) | LIVE footer shows the app version, build date and Angular version | Minor | record only | LIVE only | Agent TC run 2026-12-12 |

## Not ticketed

- **http → https redirect** (TC 39): fails on LIVE only; the RC redirects correctly (out of scope, OBS-01).
- **RC mobile pagination shows only Previous / Next**: expected-value change by the QA owner (OBS-02).
- **Five spec questions** on LIVE behaviour (SQ-01–05): `06_risk-classification.xlsx`; SQ-04 is decision needed.
