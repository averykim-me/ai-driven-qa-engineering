# Sauce Demo User Stories (as-is behavior)

- Target: https://www.saucedemo.com (a practice web shop published by Sauce Labs)
- Written from: the as-is behavior observed on screen with the baseline account `standard_user`
- This document is the test basis for the TCs (`output/testcases/TC_Web_SauceDemo_M1.csv`) and the automation (`skills/automation/tests/specs/saucedemo`).

**How to read**: each story follows "As a [who], I want [what] (why)", and every acceptance criterion (AC) has a number. TCs trace back to AC numbers.

## Accounts

These accounts are published on the login page; they all share the password `secret_sauce`.

| Account | Nature |
|---|---|
| `standard_user` | Baseline (normal behavior) |
| `locked_out_user` | Locked account — cannot log in |
| `problem_user` · `error_user` · `visual_user` | Accounts with defects the site planted on purpose. The requirements are the same as for the baseline account |

---

## US-SD-1 Login

As a shopper, I want to log in with my account (to browse and order products).

- **AC-1.1** Logging in with a valid username and password moves to the product list (`/inventory.html`) and 6 products are shown.
- **AC-1.2** A locked account is not logged in and "Sorry, this user has been locked out." is shown.
- **AC-1.3** Leaving the username empty shows "Username is required".
- **AC-1.4** If the username and password do not match, "Username and password do not match any user in this service" is shown.

## US-SD-2 Product sorting

As a shopper, I want to sort products by price and name (to find what I want quickly).

- **AC-2.1** Selecting "Price (low to high)" lists prices in ascending order.
- **AC-2.2** Selecting "Name (Z to A)" lists product names in descending order.
- **AC-2.3** Each of the 6 products shows its own image (all different).

## US-SD-3 Add to cart

As a shopper, I want to add and remove products right from the list (to order several products at once).

- **AC-3.1** Clicking "Add to cart" increases the cart badge by 1 and changes the button to "Remove".
- **AC-3.2** Clicking "Remove" decreases the badge by 1 (the badge disappears at 0) and the button returns to "Add to cart".

## US-SD-4 Customer information

As a shopper, I want to enter my name and postal code before ordering (to receive the delivery).

- **AC-4.1** First Name, Last Name and Zip/Postal Code are all required. Continuing with an empty First Name shows "First Name is required" and the flow does not move to the next step.
- **AC-4.2** An entered value stays in the field it was typed into.

## US-SD-5 Order overview · completion

As a shopper, I want to check the amounts before paying and finish the order (to avoid paying the wrong amount).

- **AC-5.1** Item total is the sum of the prices of the added products.
- **AC-5.2** Total is Item total + Tax.
- **AC-5.3** Clicking "Finish" shows "Thank you for your order!".

## US-SD-6 Logout

As a shopper, I want to log out (so nobody else can order with my account).

- **AC-6.1** Clicking Logout in the menu returns to the login page.
- **AC-6.2** Accessing `/inventory.html` directly while logged out shows "You can only access '/inventory.html' when you are logged in."
