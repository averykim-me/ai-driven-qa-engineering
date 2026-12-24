# Risk classification — Toolshop M1 release (step 5, draft)

> Draft 2026-12-12 for the QA owner. **Every class below is a proposal.** The decision is made in `06_risk-classification.xlsx` (columns I–L, drop-downs);
> only decided items go into the QA completion report. Classes follow step 5 of the QA completion-report procedure.

## Summary of the proposal

| Proposed class | Items |
|---|---:|
| Risk — decision needed | 15 |
| Risk — record only | 31 |
| Not in QA scope — leave as is | 1 |
| **Total** | **47** |

- **Severity 1 (Critical): TSBUG-01.** A decider must be named before any Go (step 5 rule).
- No item is "Fixed": the targets are third-party demos.
- **Basis for the classes:** the user story AC first (`input/specs/Toolshop_USER_STORIES.md`); where no AC covers it, LIVE behaviour (a difference from LIVE is a regression unless a document says it changed); where LIVE behaves the same, the item stays a risk with a question for the PO. "Expected-value change" only with a document (spec change, ticket, confirmation).
- With the proposal as it stands, the sign-off criteria give **Red** (pass rate 34.9 % < 85 %, open Critical 1 and Major 14 on RC).

## Points that need the QA owner most

1. **TSBUG-01** — keep Critical? Name the decider.
3. **TSBUG-24** — is guest checkout required for M1? If removed on purpose → expected-value change.
4. **TSBUG-08** — raise to Major (whole contact function blocked)?
5. **TSBUG-06** — ask the developer to confirm the injection pattern.
6. **UNV-01** — re-run the Mac Safari column on a real Mac before sign-off, or record it as a limit?

## Defects found on the RC

| Item | Title | Sev. | Pri. | Proposed class | Reason / point to decide |
|---|---|---|---|---|---|
| TSBUG-01 | Mobile: the Filters button does not open, so search and sort cannot be used | Critical | P1 | Risk — decision needed | Severity 1 candidate: on mobile the search / sort flow fails at its first step. Browsing and product detail still work. **▶ Keep Critical, or Major because browsing works? A Critical needs a named decider before any Go.** |
| TSBUG-02 | Product detail: the + button does not increase the quantity | Major | P1 | Risk — decision needed | Only quantity 1 can be added from the detail page (typing a number still works). |
| TSBUG-03 | Cart: every line price shows $00.00 | Major | P1 | Risk — decision needed | Every cart line shows $00.00; the total is right. Wrong amounts on screen before payment. **▶ ET proposed Critical; Major by our scale (not a first-step failure).** |
| TSBUG-04 | Add to cart shows the error toast "Oeps, something went wrong." although the product is added | Major | P2 | Risk — decision needed | Every add shows an error although it worked; users may add twice or leave. |
| TSBUG-05 | Login: empty fields and a malformed email show only "Invalid email or password" | Major | P2 | Risk — decision needed | No field messages on login; valid login works (TC 24). |
| TSBUG-06 | Search: the keyword ' OR '1'='1 lists unrelated products | Major | P1 | Risk — decision needed | Search result pattern consistent with SQL injection; not proven (non-destructive check only). **▶ Ask the developer to confirm before release; Major or higher if confirmed.** |
| TSBUG-07 | Sorting is reversed: Price (Low - High) and Name (A - Z) sort descending | Minor | P2 | Risk — record only | Sort order reversed; products can still be found. |
| TSBUG-08 | Contact: a selected Subject is ignored, so the form can never be sent | Minor | P2 | Risk — record only | Contact form can never be sent. Minor by the area rule. **▶ Raise to Major? It blocks the whole contact function.** |
| TSBUG-09 | Search responds slower on the RC | Minor | P3 | Risk — record only | Search 2.5 s on WebKit, +27 % vs LIVE on Chrome. Single-user measurement. |
| TSBUG-10 | Layout shift on the RC is much larger than on LIVE | Minor | P3 | Risk — record only | Layout shift several times LIVE on Android emulation. |
| TSBUG-11 | Menu label typo: "Contakt" | Trivial | P3 | Risk — record only | Text only. |
| TSBUG-12 | Contact: the Subject list contains error texts as options | Trivial | P3 | Risk — record only | Text in a list. |
| TSBUG-16 | Adding a product that is already in the cart is lost: badge and quantity stay the same | Major | P1 | Risk — decision needed | Re-adding a product is silently lost. |
| TSBUG-17 | Cart total is one cent short for some carts (e.g. $60.41 instead of $60.42) | Major | P1 | Risk — decision needed | Cart total one cent short for some carts: the charged amount would be wrong. **▶ ET proposed Critical; Major by our scale.** |
| TSBUG-18 | Cart accepts quantity 0 and keeps the line after reload | Major | P2 | Risk — decision needed | Quantity 0 lines stay in the cart; with TSBUG-21 they cannot be removed. |
| TSBUG-19 | Cart quantity is silently capped at 10 | Major | P2 | Risk — decision needed | Orders above 10 are impossible, no message. |
| TSBUG-20 | Decimal cart quantity 2.5 is silently saved as 2 | Minor | P3 | Risk — record only | Unusual input, silently rounded down. |
| TSBUG-21 | Cart delete button does nothing | Major | P1 | Risk — decision needed | Cart lines cannot be removed. |
| TSBUG-22 | Header logo image is broken (broken.png, 404) | Trivial | P3 | Risk — record only | Broken logo image. |
| TSBUG-23 | Text errors: "Sorth", "Serch", "Reltded products", duplicated "Total" column header | Trivial | P3 | Risk — record only | Text errors. |
| TSBUG-24 | Checkout: no "Continue as Guest" — only login is possible | Major | P2 | Risk — decision needed | No guest checkout on RC; LIVE offers it. ET marked it a spec question. **▶ Is guest checkout required for M1? If it was removed on purpose → Expected-value change.** |
| TSBUG-25 | Payment step shows the same Account name / Account number fields for every payment method | Major | P1 | Risk — decision needed | Payment fields wrong for every method. Re-checked 2026-12-12 after login: reproduced. |
| TSBUG-26 | Bank Transfer accepts a non-numeric account number and HTML in the account name, and enables Confirm | Major | P1 | Risk — decision needed | Invalid bank data enables the final Confirm. Re-checked 2026-12-12: reproduced. |
| TSBUG-27 | Payment method "Errror 304 - Missing Payment Gateway" can be selected and Confirm is enabled | Major | P1 | Risk — decision needed | An error option is a selectable payment method with Confirm enabled. Re-checked 2026-12-12: reproduced. |
| TSBUG-28 | After login the user menu reads "User Data not found" | Minor | P3 | Risk — record only | Wrong menu text after login. Re-checked 2026-12-12: reproduced. |
| TSBUG-29 | Billing: City of spaces shows an empty red alert; the proceed button has no label | Minor | P3 | Risk — record only | Empty alert and unlabelled button. Re-checked 2026-12-12: reproduced. |
| TSBUG-30 | Clicking the cart during the Payment step does not return to the cart | Minor | P3 | Risk — record only | Cart cannot be reopened during Payment. Re-checked 2026-12-12: reproduced. |
| TSBUG-31 | Billing accepts Postcode "abc!!", State "<b>x</b>" and a 300-character address | Minor | P3 | Risk — record only | Billing fields not validated. ET marked it a spec question. Re-checked 2026-12-12: reproduced. **▶ Spec question: is per-country validation required on RC?** |

## Existing on LIVE

| Item | Title | Sev. | Pri. | Proposed class | Reason / point to decide |
|---|---|---|---|---|---|
| TSBUG-13 | Contact form sends a request although First name, Last name or Email is empty (Chromium) | Minor | P3 | Risk — record only | Existing on LIVE (Chromium); not introduced by this RC. **▶ Record only, or report to the LIVE owner?** |
| TSBUG-14 | No security response headers on the site and the API | Major | P2 | Risk — record only | Existing on LIVE; server configuration. **▶ Major, but existing: record only, or a release condition?** |
| TSBUG-15 | Product detail loads slowly and shifts layout (Chromium) | Minor | P3 | Risk — record only | Existing on LIVE (Chromium). |
| TSBUG-32 | Cart: a rejected decimal quantity still changes the line total, so the lines no longer add up to the Total | Minor | P3 | Risk — record only | Existing on LIVE; corrects itself on reload. |
| TSBUG-33 | Cart page logs many "TypeError: Cannot read properties of null (reading 'cart_items')" errors | Trivial | P3 | Risk — record only | Existing on LIVE; console only. |
| TSBUG-34 | Payment: an invalid Card Holder Name shows an empty red alert | Minor | P3 | Risk — record only | Existing on LIVE. |

## Observations and spec questions

| Item | Title | Sev. | Pri. | Proposed class | Reason / point to decide |
|---|---|---|---|---|---|
| OBS-01 | TC 39: http:// is not redirected to https:// on LIVE (RC redirects) | — | — | Not in QA scope — leave as is | LIVE-only behaviour; this RC is correct. **▶ Pass on to the LIVE owner?** |
| OBS-02 | RC on small screens shows only Previous / Next instead of page numbers (TC 2 passes via Next) | — | — | Risk — record only | Not in the user stories and differs from LIVE: treated as a regression, no document says it changed. Navigation still works. **▶ Trivial? Confirm with the PO if a mobile layout change was planned.** |
| SQ-01 | Cart delete button has no accessible name (ET-TS-01-02) | — | — | Risk — record only | Not in the user stories; LIVE behaves the same, so neither decides. **▶ PO to confirm: is accessibility in scope for M1?** |
| SQ-02 | Eco-Friendly Discount rule (5 % of the whole subtotal, threshold unclear) is not in the story (ET-TS-01-03) | — | — | Risk — record only | Not in the user stories; LIVE behaves the same (amounts correct to the cent). The rule is undocumented. **▶ PO to confirm and document the rule.** |
| SQ-03 | Billing Street of spaces is accepted (ET-TS-02-01) | — | — | Risk — record only | Not in the user stories; LIVE behaves the same. **▶ PO to confirm: should it be rejected?** |
| SQ-04 | Credit Card with all fields empty enables Check payment (ET-TS-02-03) | — | — | Risk — record only | Not in the user stories; LIVE behaves the same; other methods disable the button. **▶ PO to confirm: intended?** |
| SQ-05 | Empty or 300-character Street disables Proceed without a message (ET-TS-02-05) | — | — | Risk — record only | Not in the user stories; LIVE behaves the same. **▶ PO to confirm: should a message appear?** |

## Not verified

| Item | Title | Sev. | Pri. | Proposed class | Reason / point to decide |
|---|---|---|---|---|---|
| UNV-01 | Mac Safari column ran on Playwright WebKit under Windows, not on a MacBook | — | — | Risk — record only | The sheet legend says MacBook; real Safari may differ. **▶ Re-run on a Mac before sign-off, or record as a limit?** |
| UNV-02 | Android / iOS columns are emulation only; no real device | — | — | Risk — record only | Touch, real browsers and performance on devices not covered. |
| UNV-03 | Payment steps after login (TSBUG-25–31): re-checked on 2026-12-12 — reproduced (item closed) | — | — | Risk — record only | Re-checked with the shared account (one login approved, two used). |
| UNV-04 | Steps after Check payment / Confirm (order creation) never executed | — | — | Risk — record only | Would leave an order on the public demo (guardrail). |
| UNV-05 | Layout shift (CLS) not measured on WebKit (Safari, iOS) | — | — | Risk — record only | The browser does not report CLS. |
| UNV-06 | Performance is single-user from one network; no load or stress test | — | — | Risk — record only | Load testing a public demo is not allowed. |
