# Writes TSBUG-16.. from the exploratory session of 2026-12-09 (skills/results/et-toolshop_result.md)
# and the re-check on 2026-12-12. Run from _build:  python -I et_tickets.py
import json, os

D = "../defects"
ETE = "../../../exploratory-testing/results/evidence_toolshop_20261209"  # relative to defects/
RC = "with-bugs build — https://with-bugs.practicesoftwaretesting.com"
LIVE = "normal build — https://practicesoftwaretesting.com"
ENV_PC = "PC Chrome 1280 px"
RECHECK = "Re-checked 2026-12-12 (KST) on PC Chrome: reproduced."
RECHECK_LOGIN = ("Re-checked 2026-12-12 (KST) on PC Chrome after one login with the published shared account "
                 "(the QA owner approved the extra login; order requests were blocked and Confirm was never clicked): reproduced.")
NOT_RECHECKED = ("Not re-checked on 2026-12-12: this step needs a login with the shared account, "
                 "which is kept to one attempt per environment (TC 24). Evidence is from the exploratory session of 2026-12-09.")

T = [
 dict(id="16", et="ET-TS-01-08, ET-TS-02-07", title="Adding a product that is already in the cart is lost: badge and quantity stay the same",
  sev="Major", pri="P1", area="Cart — add", found="RC", check=RECHECK,
  steps=["Open Pliers", "Click Add to cart twice", "Open the cart"],
  exp="Badge 2, cart quantity 2 (as on LIVE).", act="Badge 1, cart quantity 1. The second add is silently lost (the error toast of TSBUG-04 is shown each time).",
  live="LIVE: badge 2, quantity 2.",
  ev=[("rc", "cart-after-adding-pliers-twice", "RC — after adding Pliers twice: badge 1, quantity 1"), ("live", "cart-after-adding-pliers-twice", "LIVE — badge 2, quantity 2")],
  ete=["ET-TS-01-with-bugs-01_07_repeat-add-qty-stays-1.png"],
  note="Severity proposal: Major — cart quantity."),
 dict(id="17", et="ET-TS-01-09, ET-TS-02-08", title="Cart total is one cent short for some carts (e.g. $60.41 instead of $60.42)",
  sev="Major", pri="P1", area="Cart amounts", found="RC", check=RECHECK,
  steps=["Add Pliers ($12.01) × 1 and Bolt Cutters ($48.41) × 1", "Open the cart"],
  exp="Total $60.42.", act="Total $60.41. Also seen on 2026-12-09: $210.99 for $211.00 and $114.44 for $114.45.",
  live="LIVE: $60.42, $211.00, $114.45.",
  ev=[("rc", "cart-total", "RC — Total $60.41"), ("live", "cart-total", "LIVE — Total $60.42")],
  ete=["ET-TS-01-with-bugs-01_08_cart-total-off-by-cent.png", "ET-TS-02-with-bugs-01_04_cart-total-114-44.png"],
  note="Severity proposal: Major — the amount charged would be wrong. All three wrong totals equal the floating-point sum cut off (not rounded) at the cent; a hypothesis for the developer, not verified in code."),
 dict(id="18", et="ET-TS-01-10, ET-TS-02-18", title="Cart accepts quantity 0 and keeps the line after reload",
  sev="Major", pri="P2", area="Cart quantity", found="RC", check=RECHECK,
  steps=["Put two products in the cart", "Type 0 in the quantity of the second line, press Tab", "Reload the cart"],
  exp="0 is not accepted (LIVE keeps the line at 1); removing a line is done with the delete button.", act="The line stays in the cart with quantity 0 after reload.",
  live="LIVE keeps quantity 1.",
  ev=[("rc", "cart-after-quantity-0-and-reload", "RC — Bolt Cutters with quantity 0 after reload"), ("live", "cart-after-quantity-0-and-reload", "LIVE — quantity stays 1")],
  ete=["ET-TS-02-with-bugs-01_16_cart-qty-zero-lines-remain.png"], note="Severity proposal: Major — cart quantity; with TSBUG-21 a line can never be removed."),
 dict(id="19", et="ET-TS-01-11", title="Cart quantity is silently capped at 10",
  sev="Major", pri="P2", area="Cart quantity", found="RC", check=RECHECK,
  steps=["In the cart, type 99999 in a quantity, press Tab"],
  exp='As on LIVE: capped at 99 with "You can order at most 99 of this product."', act="The field shows 10; no message.",
  live='LIVE: 99 and the message "You can order at most 99 of this product."',
  ev=[("rc", "cart-quantity-99999", "RC — 99999 becomes 10, no message"), ("live", "cart-quantity-99999", "LIVE — 99 with a message")],
  ete=["ET-TS-01-with-bugs-01_11_cart-qty-99999-clamped-10.png"], note="Severity proposal: Major — customers cannot order more than 10 and are not told."),
 dict(id="20", et="ET-TS-01-12", title="Decimal cart quantity 2.5 is silently saved as 2",
  sev="Minor", pri="P3", area="Cart quantity", found="RC", check=RECHECK,
  steps=["In the cart, type 2.5 in a quantity, press Tab"],
  exp='As on LIVE: "The quantity field must be an integer."', act="The field shows 2; no message.",
  live='LIVE shows "The quantity field must be an integer." (LIVE has its own issue with this input, TSBUG-32).',
  ev=[], ete=["ET-TS-01-with-bugs-01_12_cart-qty-decimal-truncated.png"], note="Severity proposal: Minor — unusual input."),
 dict(id="21", et="ET-TS-01-14, ET-TS-02-17", title="Cart delete button does nothing",
  sev="Major", pri="P1", area="Cart — remove", found="RC", check=RECHECK,
  steps=["Put two products in the cart", "Click the red delete button of the first line"],
  exp='The line is removed, "Product deleted." is shown.', act="Nothing happens: no message, the line stays (also after reload).",
  live='LIVE removes the line and shows "Product deleted."',
  ev=[("rc", "cart-after-delete-click", "RC — after clicking delete: both lines still there"), ("live", "cart-after-delete-click", "LIVE — one line left")],
  ete=["ET-TS-01-with-bugs-01_13_cart-delete-no-effect.png"], note="Severity proposal: Major — the cart cannot be corrected before payment."),
 dict(id="22", et="ET-TS-01-13", title="Header logo image is broken (broken.png, 404)",
  sev="Trivial", pri="P3", area="Header", found="RC", check=RECHECK,
  steps=["Open any page"], exp="The Toolshop logo is shown.", act='The logo image src is "broken.png", which returns 404; a broken-image icon is shown.',
  live="LIVE shows the logo.", ev=[("rc", "menu", "RC — broken image at the top left (from TSBUG-11)")], evfrom="11",
  ete=[], note="Severity proposal: Trivial — UI only (ET proposed Minor)."),
 dict(id="23", et="ET-TS-01-06 (header), ET-TS-02-14 (Errror), ET suggestion list", title='Text errors: "Sorth", "Serch", "Reltded products", duplicated "Total" column header',
  sev="Trivial", pri="P3", area="Product list · product detail · cart", found="RC", check=RECHECK,
  steps=["Home: read the sidebar headings and the search button", "Product detail: read the heading under the product", "Cart: read the table header"],
  exp='"Sort", "Search", "Related products", one "Total" column.', act='"Sorth", "Serch", "Reltded products"; the cart header reads "Item | Quantity | Price | Total | Total".',
  live="LIVE shows the correct texts.",
  ev=[("rc", "sort-price-low-high", 'RC — "Sorth" and "Serch" (from TSBUG-07)'), ("rc", "quantity-after-one-plus-click", 'RC — "Reltded products" (from TSBUG-02)'), ("rc", "cart-line-prices", 'RC — header "Total Total" (from TSBUG-03)')],
  evfrom={"sort-price-low-high": "07", "quantity-after-one-plus-click": "02", "cart-line-prices": "03"},
  ete=[], note='Severity proposal: Trivial. "Contakt" is TSBUG-11; "Errror 304" is part of TSBUG-27.'),
 dict(id="24", et="ET-TS-02-09", title='Checkout: no "Continue as Guest" — only login is possible',
  sev="Major", pri="P2", area="Checkout — sign in step", found="RC", check="Re-checked 2026-12-12 (KST) on PC Chrome, logged out: reproduced. LIVE offers Continue as Guest on the same day.",
  steps=["Add a product, open the cart, click Proceed to checkout"], exp='Tabs "Sign in" and "Continue as Guest" (as on LIVE).', act="Only a login form; no guest option.",
  live="LIVE offers both.", ev=[("rc", "checkout-sign-in-step", "RC — sign-in step: login form only"), ("live", "checkout-sign-in-step", "LIVE — tabs Sign in / Continue as Guest")], ete=["ET-TS-02-with-bugs-01_05_checkout-signin-no-guest.png", "ET-TS-02-with-bugs-01_07_checkout-signin-guest-tab-baseline.png"],
  note="Severity proposal: Major — checkout. ET marked it a spec question: the QA owner decides whether guest checkout is required for M1."),
 dict(id="25", et="ET-TS-02-12", title="Payment step shows the same Account name / Account number fields for every payment method",
  sev="Major", pri="P1", area="Checkout — payment", found="RC", check=RECHECK_LOGIN,
  steps=["Log in, go to the Payment step", "Select each payment method in turn"], exp="Method-specific fields (card number, expiry, CVV, gift card number, installments).",
  act="Always only \"Your Account name *\" and \"Your Account number *\".", live="LIVE shows the method-specific fields.",
  ev=[("rc", "payment-credit-card-fields", "RC — Credit Card selected: only Account name / Account number")], ete=["ET-TS-02-with-bugs-01_12_payment-bnpl-shows-account-fields.png", "ET-TS-02-with-bugs-01_11_payment-methods-list.png"], note="Severity proposal: Major — payment."),
 dict(id="26", et="ET-TS-02-13", title="Bank Transfer accepts a non-numeric account number and HTML in the account name, and enables Confirm",
  sev="Major", pri="P1", area="Checkout — payment", found="RC", check=RECHECK_LOGIN,
  steps=["Payment step, Bank Transfer", "Account name <b>x</b>, Account number abc"], exp='"Account number must be numeric." and Confirm disabled (as on LIVE).',
  act="No message; Confirm (the final order button) is enabled.", live="LIVE validates both fields.",
  ev=[("rc", "bank-transfer-invalid-confirm-enabled", "RC — <b>x</b> and abc accepted, Confirm enabled")], ete=["ET-TS-02-with-bugs-01_13_payment-invalid-account-confirm-enabled.png"], note="Severity proposal: Major — payment."),
 dict(id="27", et="ET-TS-02-14", title='Payment method "Errror 304 - Missing Payment Gateway" can be selected and Confirm is enabled',
  sev="Major", pri="P1", area="Checkout — payment", found="RC", check=RECHECK_LOGIN,
  steps=["Payment step: open the payment method list", 'Select "Errror 304 - Missing Payment Gateway", account fields with spaces only'],
  exp="Only the five real methods; required fields reject spaces.", act="The error option is listed (misspelled \"Errror\") and selectable; Confirm is enabled.",
  live="LIVE lists five methods.", ev=[("rc", "error-option-selected-confirm-enabled", "RC — Errror 304 selected with spaces-only fields, Confirm enabled")], ete=["ET-TS-02-with-bugs-01_14_payment-error-304-option-confirm-enabled.png"], note="Severity proposal: Major — payment."),
 dict(id="28", et="ET-TS-02-10", title='After login the user menu reads "User Data not found"',
  sev="Minor", pri="P3", area="Header — account menu", found="RC", check=RECHECK_LOGIN,
  steps=["Log in with the shared account during checkout", "Read the top menu"], exp="The user's name (the page greets \"Jane Doe\").", act='"User Data not found".',
  live="Not compared on LIVE (would need another login).", ev=[("rc", "menu-after-login", "RC — menu reads User Data not found")], ete=["ET-TS-02-with-bugs-01_08_menu-user-data-not-found.png"], note="Severity proposal: Minor."),
 dict(id="29", et="ET-TS-02-11", title="Billing: City of spaces shows an empty red alert; the proceed button has no label",
  sev="Minor", pri="P3", area="Checkout — billing", found="RC", check=RECHECK_LOGIN,
  steps=["Billing Address step", "City = three spaces"], exp="A readable message; the button labelled \"Proceed to checkout\".", act="An empty red alert; the proceed button has no text.",
  live="LIVE labels the button.", ev=[("rc", "billing-city-spaces", "RC — City of spaces: empty red alert, unlabelled button")], ete=["ET-TS-02-with-bugs-01_10_billing-city-spaces-empty-alert.png"], note="Severity proposal: Minor."),
 dict(id="30", et="ET-TS-02-15", title="Clicking the cart during the Payment step does not return to the cart",
  sev="Minor", pri="P3", area="Checkout — navigation", found="RC", check=RECHECK_LOGIN,
  steps=["Payment step", "Click the cart icon"], exp="The cart table is shown again (as on LIVE).", act="The page stays on Payment.",
  live="LIVE shows the cart.", ev=[("rc", "after-cart-click-in-payment", "RC — after clicking the cart: still on Payment")], ete=["ET-TS-02-with-bugs-01_14_payment-error-304-option-confirm-enabled.png"], note="Severity proposal: Minor."),
 dict(id="31", et="ET-TS-02-16", title="Billing accepts Postcode \"abc!!\", State \"<b>x</b>\" and a 300-character address",
  sev="Minor", pri="P3", area="Checkout — billing", found="RC", check=RECHECK_LOGIN,
  steps=["Billing Address step", "Postcode abc!!, State <b>x</b>, Address of 300 characters"], exp="Postcode checked per country; long address rejected (as on LIVE).",
  act="No message; proceed enabled. Country is free text.", live="LIVE validates the postcode per country.",
  ev=[("rc", "billing-invalid-values-accepted", "RC — Postcode abc!!, State <b>x</b>: no message, proceed enabled")], ete=["ET-TS-02-with-bugs-01_10_billing-city-spaces-empty-alert.png"], note="Severity proposal: Minor. ET marked it a spec question (the RC form differs from LIVE)."),
 # existing on LIVE
 dict(id="32", et="ET-TS-01-01, ET-TS-02-04", title="Cart: a rejected decimal quantity still changes the line total, so the lines no longer add up to the Total",
  sev="Minor", pri="P3", area="Cart amounts", found="LIVE", check="Re-checked 2026-12-12 (KST): LIVE keeps 2.5 in the field after the rejection message.",
  steps=["In the cart, type 2.5 in a quantity (3 before), press Tab"], exp="The line goes back to the stored quantity; lines add up to the Total.",
  act='"The quantity field must be an integer." is shown, but the field keeps 2.5 and the line total is computed with 2.5; Total and badge keep the old quantity. After reload it is consistent again.',
  live="**Existing on LIVE.**", ev=[], ete=[], ete_normal=["ET-TS-01-normal-01_02_cart-decimal-qty-line-vs-total.png"], note="Existing issue. Severity proposal: Minor."),
 dict(id="33", et="ET-TS-01-04", title="Cart page logs many \"TypeError: Cannot read properties of null (reading 'cart_items')\" errors",
  sev="Trivial", pri="P3", area="Cart", found="LIVE", check="Seen on 2026-12-09; not re-checked.",
  steps=["Open /checkout with the browser console open"], exp="No JavaScript errors.", act="Dozens to hundreds of the same TypeError per load; the page renders correctly.",
  live="**Existing on LIVE.**", ev=[], ete=[], ete_normal=["ET-TS-01-normal-01_05_cart-empty-state.png"], note="Existing issue. Severity proposal: Trivial (no visible effect)."),
 dict(id="34", et="ET-TS-02-02", title="Payment: an invalid Card Holder Name shows an empty red alert",
  sev="Minor", pri="P3", area="Checkout — payment", found="LIVE", check="Seen on 2026-12-09 (guest checkout); not re-checked.",
  steps=["Guest checkout to Payment, Credit Card", "Card Holder Name = 123"], exp="A readable message like the other card fields.", act="An empty red alert; Check payment stays disabled.",
  live="**Existing on LIVE.**", ev=[], ete=[], ete_normal=["ET-TS-02-normal-01_04_payment-cc-invalid-messages.png"], note="Existing issue. Severity proposal: Minor."),
]

out = []
for t in T:
    steps = "\n".join(f"{i}. {s}" for i, s in enumerate(t["steps"], 1))
    build = RC if t["found"] == "RC" else LIVE
    ev = ["", "## Evidence", ""]
    for b, name, cap in t["ev"]:
        src = t.get("evfrom")
        sid = src.get(name, t["id"]) if isinstance(src, dict) else (src or t["id"])
        fn = f"TSBUG-{sid}_{b}_{name}.png"
        assert os.path.exists(f"{D}/evidence/{fn}"), fn
        ev += [f"**{cap}**", "", f"![{cap}](evidence/{fn})", ""]
    for fn in t["ete"] + t.get("ete_normal", []):
        assert os.path.exists(f"{D}/{ETE}/{fn}"), fn
        ev += [f"- Exploratory session 2026-12-09: [{fn}]({ETE}/{fn})"]
    if not t["ev"] and not t["ete"] and not t.get("ete_normal"):
        ev += ["- No capture."]
    md = f"""# TSBUG-{t['id']} — {t['title']}

| Field | Value |
|---|---|
| ID | TSBUG-{t['id']} |
| Severity | **{t['sev']}** (proposal — QA owner confirms) |
| Priority | {t['pri']} (proposal) |
| Status | Reported (third-party demo: cannot be fixed by us) |
| Assignee | — |
| Area | {t['area']} |
| Build | {'RC: ' if t['found']=='RC' else 'LIVE (existing): '}{build} |
| Environments | {ENV_PC} |
| Found | Exploratory session 2026-12-09 ({t['et']}) |
| Re-check | {t['check']} |
| TCs | — (no TC covers it) |

## Steps to reproduce

{steps}

## Expected

{t['exp']}

## Actual

{t['act']}

## LIVE comparison

{t['live']}
{chr(10).join(ev)}

## Notes

{t['note']}
- Source: `skills/results/et-toolshop_result.md` ({t['et']}).
"""
    open(f"{D}/TSBUG-{t['id']}.md", "w", encoding="utf-8").write(md)
    out.append({k: t[k] for k in ("id", "title", "sev", "pri", "et", "found")} | {"recheck": t["check"].split(":")[0].split(" (")[0]})

prev = json.load(open("defects.json", encoding="utf-8"))
prev = [p for p in prev if int(p["id"]) < 16]
json.dump(prev + out, open("defects.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(out), "tickets written")
