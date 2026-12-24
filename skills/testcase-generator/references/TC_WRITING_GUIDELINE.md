# TC Writing Guideline

> Procedure and rules for writing **web QA test cases** from a spec (PDF, screenshots, reverse-engineered spec) or existing TCs.
> First-time users and new services can follow the same order. Examples use public practice apps (Toolshop, Sauce Demo) or an imaginary shop.
> This document supplements `SKILL.md` (the rules) and `references/test_case_templates.md` (the formats). If they disagree, SKILL.md wins.

---

## 0. At a glance

| Step | What to do | Output |
|---|---|---|
| 1. Collect | Gather specs, screenshots, existing TCs and spec documents | List of input files |
| 2. Set the scope | Target areas, exclusions (not offered / disabled), countries and environments | Scope note |
| 3. Analyse | Read screen by screen and pick out what to verify | Coverage matrix |
| 4. Design | Choose the 1 · 2 · 3 Depth structure and techniques (EP, BVA, ...) | TC outline |
| 5. Write | Write the TCs in the template | CSV |
| 6. Merge and tidy | Remove duplicates, resolve conflicts, mark open questions | Tidied CSV |
| 7. Verify | Check format and gaps automatically, compare with the spec again | Verification result |
| 8. Hand over | Save the file, xlsx with tabs if needed | Final file + summary |

---

## 1. Before you start

### 1-1. Input material and order of trust

| Material | Nature | Order of trust |
|---|---|---|
| Latest spec or reverse-engineered spec (written from the production code) | The reference for current behaviour | 1 |
| Source code analysis | The reference for the implementation. Useful for branches you cannot see on screen | 2 |
| Existing TCs (manual regression and so on) | Field experience. May be out of date | 3 |

- If sources disagree, **follow the one higher in the order** and note why in the QA comment: `Differs from manual TC: ...`.
- **Never invent** a value that is not in the spec and cannot be checked. Leave `To confirm: ...` in the QA comment. (e.g. a discount rate, a temporary link, the text shown for 0 results)
- If you have to enter a value you calculated, write the calculation in the QA comment.

### 1-2. Scope questions (answer them before you start)

1. Are these TCs for a **new feature**, a **full regression**, or an **addition to existing TCs**?
2. Which **platform**? (web PC / mobile, app Common / Content) → decides the mode (`--web` / `--app`).
3. Must **countries or environments** be separated? (e.g. country A / country B / global) → see section 5
4. Which features are **currently not offered**? → leave them out of the normal TCs and, if needed, keep separate `Disabled check` TCs.
5. Save location, file name, milestone?

### 1-3. Saving rules

- File name: `TC_Web_<Feature>_<Milestone>.csv` (e.g. `TC_Web_Toolshop_Cart_M1.csv`)
- Save to `output/testcases/` of the project. (If the path in SKILL.md differs from the real folder, use the real folder and report the difference.)
- Never overwrite an existing file. Save an extended version under a new name (`_v2`, `_Regression`, ...).
- Use the `utf-8-sig` encoding (so that Excel shows non-ASCII text correctly).

---

## 2. Analysis: find what to verify in the spec

### 2-1. Read screen by screen

Go through **every page and every numbered item** of the spec, line by line, and fill in this table.

| Screen / page | Number (①②③…) | Summary | What to verify | TC number |
|---|---|---|---|---|

- A numbered item without any TC is a gap.
- If a feature spans several screens, such as **list → create → detail (edit / delete)**, check each screen separately.

> **A common gap:** writing TCs only for the one core behaviour and missing the list, create and detail screens (input rules, required fields, buttons). Mapping every numbered item prevents this.

### 2-2. Questions to ask for every item

- **Who** sees it? (logged out / logged in / eligible account / admin)
- **When** is it shown? (period, start and end boundaries, server time)
- **What** is shown? (text, format, position, count)
- **Where** does a click lead? (URL, new tab or not, kind of pop-up)
- What are the **input rules**? (required, length, format, duplicates, editable or not)
- **What if it fails?** (error text, retry, block)
- Does it **differ by environment**? (PC / mobile, country, login state)

### 2-3. Checkpoints that are often missed

| Area | What to check |
|---|---|
| Access control | A logged-out visitor is sent to login and then back to the original path (redirect); a logged-in user who opens login / sign-up is sent to Home |
| Redirects | Addresses no longer in use lead to the new address |
| Login / sign-up | Unregistered account, expired and resent verification, required terms not ticked, account already registered, page after sign-up |
| Purchase / payment | Product variants, amounts and discounts that match (buy button / payment / completion page), coupons applied, repeated and expired, retry after a failed payment |
| States | Display of each state, such as order received / shipping / completed / cancelled, or discount available / expired |
| Global policies | Server time, country detection, cookie consent, UTM, session kept after a reload |
| Error pages | 404, and the buttons on the error page |
| Notifications | Email and text message wording, variable values, link targets |
| Admin | List, create, edit, delete, required fields, format checks, saved values shown in the service |
| Disabled check | Features that are not offered are **not shown** (section 7) |

---

## 3. Design: structure and techniques

### 3-1. Depth structure

| Column | Meaning | Example |
|---|---|---|
| 1 Depth | Top level (menu, page, feature) | Home, Login / Sign-up, Product detail, Cart, Product management (Admin) |
| 2 Depth | Middle level (feature, element) | Create product > Product code |
| 3 Depth | Lowest level (scenario, condition) | 10 characters allowed / 11 not allowed |

- Keep rows with the same 1 and 2 Depth together.
- Order: **normal flow → error handling → boundary values → edge cases**
- The 3 Depth alone should tell the reader **what is verified**.

### 3-2. Using black-box techniques

| Technique | Where | Example |
|---|---|---|
| Equivalence partitioning (EP) | Kinds of input | Lower case only / digits only / mixed allowed; upper case, special and non-Latin characters not allowed |
| Boundary value analysis (BVA) | Length, count, date | Product code of 10 characters allowed, 11 not; quantity 1 allowed, 0 not; shown at 23:59 on the last day, not at 00:00 the next day |
| Decision table | Combinations of conditions | Logged in or not × products in the cart or not → checkout button shown / behaviour |
| State transition | Flows that change state | Logged out → logged in → sign-up completed → purchase |
| Use case | User journey | Search for a product → detail → cart → reach checkout |
| Error guessing | Experience | Duplicate code, wrong URL parameter, expired coupon |

### 3-3. Size of a TC

- **One TC = one purpose.**
- Group trivial variants on the same screen (such as checking that 3 buttons are shown) as a numbered list `1. 2. 3.` in the expected result.
- Merge the same behaviour that differs only by product or country, but keep TCs separate when the values differ. (e.g. different wording for each product group)
- **Separate** normal and error cases. Do not mix correct and wrong answers in one TC.

---

## 4. Writing rules (web)

### 4-1. File structure (web template)

```
(rows 1–2) empty
(row 3) ,,,,,,,Milestone,<milestone>,
(row 4) ,,,,,,,Total T.C,<count>,
(rows 5–8) PASS / FAIL / N/A / N/T, each 0
(row 9)  ,,,,,,,Remaining TC,<count>,
(row 10) TC-No,1 Depth,2 Depth,3 Depth,Pre-condition,Test Step,Expect result,Test Result,Jira Link,QA comment
(row 11 on) TC data
```

- TC-No runs **from 1 without gaps**. Renumber after removing or inserting a TC.
- Leave Test Result and Jira Link **empty** (the tester fills them in). Keep Jira links that already exist in old TCs.
- Write multi-line text as real line breaks inside CSV double quotes.

### 4-2. Rules by column

**Pre-condition** — **empty** by default.
- Use it for: login or account state (standard, admin), prepared data (products in the cart), steps done beforehand, environment conditions (PC / mobile, region, server time)
- Do not use it for: "logged out" (the default on the web) or "open the page" → write that as **Test Step 1**.

**Test Step** — always numbered.
- `1. action` / `2. action`, one action per line
- Exact button names: `Click` ✗ → `Click the [Login] button` ✓
- Real example values: `test@example.com`, `Hammer`, `abcdefghij (10 characters)`
- Give the URL if an address is needed.

**Expect result** — write it so that it can be judged by eye.
- ✗ `Works correctly`, `Moves correctly`, `Shows an error`
- ✓ `Moves to /account and the title "My account" is shown`
- ✓ `The error "Email format is invalid" is shown below the input field`
- Use a numbered list if there are several things to check. Include position, wording, colour and format if the spec gives them.
- Quote UI text **exactly as in the spec**, in its original language. (e.g. `Add to cart`, `Searched for: Hammer`)

**QA comment** — empty by default. Write a short note only for:
- `To confirm: ...` — a value that neither the spec nor the code settles
- `Differs from manual TC: ...` — sources that disagree
- `Spec p.N: ...` — where it comes from (only when needed)

### 4-3. Keep implementation details out of the TC

- **Leave out** source file paths, environment variable names, internal function names and `TBD`. Describe only behaviour visible on screen.
- If a detail must be kept, move it to the QA comment.

### 4-4. Good and bad TCs

| Bad | Good |
|---|---|
| Step: `Log in` | `1. Open /login 2. Enter test@example.com as the email and Test1234! as the password 3. Click the [Login] button` |
| Expect: `Login works` | `Moves to Home (/) and the user name is shown in the top menu` |
| 3 Depth: `Test 1` | `An 11-character product code cannot be saved` |
| 10 checks in one TC | Split by purpose; group only trivial variants |

---

## 5. Splitting by country or environment

Use this when one service runs in several countries or as several products. For a new service, change only the **axis**.

### 5-1. Classification

1. First choose the **axis** (country, product, environment).
2. Judge each TC by the **region marks** in its pre-condition, test data and steps (e.g. language code, URL path `/a`, `/b`).
3. If it belongs to one value of the axis, put it in that area.
4. For a product that is run separately, a TC with **the product name in 2–3 Depth goes to that product's area**.
5. If one TC mixes several regions → keep it under **Common / multi-region**, or take out each country's case and put it in its area.
6. For a region that fits nowhere (e.g. global), **create a new area**. Do not force it into an existing one.

### 5-2. Files and tabs by area

- Split **CSV** files by area. (`TC_Web_<Service>_<Area>_Regression.csv` …)
- If you need **tabs**, use one xlsx with a sheet per area (section 8).
- Fix the **borders** between areas in advance. e.g. the behaviour of product X itself belongs to X; "the product X tab is not shown on the country A page" belongs to country A.
- Write values that differ by country (amounts, wording, services offered) **separately in each area**. Do not mix them in one TC.

---

## 6. Merging, duplicates and conflicts

The order for combining several sources (manual regression + code-based + latest spec) into one set:

1. **Find the same behaviour.** Merge TCs with the same screen, action and expected result.
2. When merging, **keep the checks of both sources**. Prefer the more specific expected result.
3. **Delete** TCs that differ only in wording.
4. Resolve **conflicts** by the order of trust in 1-1 and note the reason in the QA comment.
5. **Delete a TC without a source, or mark it `To confirm`.** Do not invent one.
6. If a manual TC has a long cumulative path and numbered expected results, move the path into the steps and **keep only the last thing verified as the expected result**.
7. Finally, check for **anything lost from the originals**. (Every check in the originals must be somewhere in the new TCs)

> It is fine if the number of TCs does not drop much. A few duplicates are better than a missing check. Still, look again at simple variants that differ only by product: can they be one TC?

---

## 7. Features that are disabled (not offered)

Handle features that are **not offered** in production in two ways.

- **Leave them out** of the normal TCs. (Testing a feature that does not exist always fails)
- If needed, add compact TCs under the 1 Depth `Disabled check` that verify it is **"not shown"**. Group related items in one TC as a numbered list.

Examples:
- A button or area that must **not be on the screen** → `No payment item shows a cancel or refund button`
- An old address that must **lead to the new one** → `Opening /old-shop moves to /shop`
- A feature turned off under a condition → `Visitors from country A do not see the cookie banner` + a separate TC that it is shown elsewhere

Write **how to judge it** in the QA comment, such as `Disabled check. It is a problem if this is shown in production`, so that the tester is not confused.

---

## 8. Output formats

### 8-1. CSV (default)
Use the structure in section 4 as it is.

### 8-2. xlsx (when tabs by area are needed)
- Sheets: `Summary` and one per area (e.g. Common / Country A / Country B)
- Each sheet: 10 header rows (the first 9 for milestone, counts and results), 10 columns, filter and frozen panes (first 4 columns)
- Use **formulas** for the counts: `Total=COUNTA`, `PASS/FAIL/N/A/N/T=COUNTIF`, `Remaining=Total−the rest` → they update when the tester enters results.
- Use a drop-down (`PASS, FAIL, N/A, N/T`) in the Test Result column, with colours for PASS / FAIL
- Summary sheet: TCs per tab, items to confirm, TCs per 1 Depth
- Formula values are calculated only when the file is opened in Excel or Google Sheets. (They may look empty in a preview)

---

## 9. Verification checklist

### 9-1. Automatic checks (every time)

Read the CSV again and check:

- [ ] Every row has the same number of columns (10)
- [ ] The column header matches the template
- [ ] TC-No runs from 1 without gaps
- [ ] `Total T.C` at the top equals the real count
- [ ] Every Test Step starts with `1.`
- [ ] No Expect result is empty
- [ ] No vague expected result such as `Works correctly / Moves correctly / Shows an error`
- [ ] No implementation detail such as `src/`, environment variable names or `TBD` in the TC
- [ ] No repeated 1 · 2 · 3 Depth (check similar TC pairs separately)

A script with Python's `csv` module that reads from row 10 on can count all of these.

### 9-2. Human checks

- [ ] Every numbered item of the spec is mapped to a TC (table in 2-1)
- [ ] There are boundary values (minimum, maximum, just before, just after)
- [ ] Places where values differ by login state, environment (PC / mobile) or country are separated
- [ ] Excluded items (features not offered) are not mixed into the normal TCs
- [ ] `To confirm` items are in the QA comments and listed in the final report
- [ ] Calculated values show how they were calculated

---

## 10. When several people (or agents) share the work

When areas are written in parallel, give each writer a brief with their **scope, input, rules and output**.

The brief must contain:

1. The area and its **borders** (where does it end?)
2. The **paths** of the input files (non-ASCII file names may not open directly because of Unicode normalisation; tell the writer to find the file in the folder by part of its name)
3. The order of trust and how to handle conflicts
4. The writing rules (a summary of section 4) + where SKILL.md is
5. Output file name and location, and files that must not be changed
6. The **checks** (9-1) and what to report (final count; number edited, deleted and added; count per 1 Depth; main differences between sources; number of items to confirm)

When the results arrive, **do not trust the report: open the files again and run 9-1 yourself**. Also check for duplicates between areas (e.g. the same TC in country A and Common).

---

## 11. Starting on a new service

1. Read this document, `SKILL.md` and `test_case_templates.md`.
2. Answer the scope questions in 1-2. Fix the **axis** and the **exclusions** first.
3. Arrange the spec in the table in 2-1. If there is no spec, first write a reverse-engineered one from the running screens and the code.
4. Write **5–10 trial TCs** for one core flow (e.g. login) and have the team review them. This fixes the rules (wording style, Depth names).
5. Extend area by area. If there are many TCs, divide the work as in section 10.
6. Verify as in section 9, then save and share.
7. Enter the results in Test Result, and report them with the project's QA completion report procedure.

### Preparation list for a new service

- [ ] Axis defined (service, country, product)
- [ ] Target environments defined (PC / mobile, browsers)
- [ ] List of exclusions (not offered)
- [ ] Naming rules for Depth (candidates for 1 Depth)
- [ ] Glossary (button names, menu names, original UI text in other languages)
- [ ] How to prepare test accounts and data
- [ ] Whether the server time can be changed (for period TCs)
- [ ] Save location, file name rule, milestone

---

## 12. Common mistakes

| Mistake | What to do |
|---|---|
| TCs missing for some screens of the spec | Check screens and numbers with the mapping table in 2-1 |
| Values without a source | Leave `To confirm`; never guess |
| Features not offered included in normal TCs | Remove them or move them to `Disabled check` (section 7) |
| Vague expected results such as "works correctly" | State the page, wording and position |
| Several purposes in one TC | Split by purpose (group only trivial variants) |
| Implementation details (file paths, environment variables) in the TC | Rewrite as behaviour visible on screen |
| Values of different areas mixed | Write them separately in each area |
| TCs renumbered but the total not updated | Recount with the 9-1 script just before saving |
| A non-ASCII file name does not open | List the folder and find the file by part of its name (macOS may store decomposed characters) |
| Template or save path differs from the real one | Use the real location and tell the user |
| Handing over on the word of an agent's report | Read the files again and verify them yourself |

---

## Appendix A. TC examples

```csv
TC-No,1 Depth,2 Depth,3 Depth,Pre-condition,Test Step,Expect result,Test Result,Jira Link,QA comment
1,Product management (Admin),Create product > Product code,Length boundary: 10 characters allowed / 11 not allowed,"Logged in as an admin
The create product page is open","1. Enter abcdefghij (10 characters) as the product code and fill in the other required fields
2. Click the [Save] button
3. On the create product page, enter abcdefghijk (11 characters) as the product code and click the [Save] button","1. The 10-character code is saved and the product list opens
2. The 11-character code cannot be entered, or an error is shown and it is not saved",,,
2,Disabled check,Redirect,/old-shop leads to /shop,,"1. Enter /old-shop in the address bar","Moves to /shop automatically and the old page is not shown",,,Disabled check. It is a problem if the old page is shown
```

## Appendix B. Pattern for period and boundary TCs

For features with a period (events, promotions), make a table of **start and end boundaries × eligibility** and turn it into TCs.

| Time | Eligible account | Not eligible |
|---|---|---|
| Just before the start (23:59 the day before) | Not shown | Not shown |
| Just after the start (00:00 on the first day) | Shown | Not shown |
| During the period | Shown | Not shown |
| At the end (23:59 on the last day) | Shown | Not shown |
| Just after the end (00:00 the next day) | Not shown | Not shown |

- You need a test environment where the server time (e.g. UTC) can be changed. If there is none, write that limit in the pre-condition and the QA comment.
- Add one TC that the judgement follows **the server or a fixed time zone**, whatever the time zone of the device.
- If the application period and the display period are **different**, write separate TCs that tell them apart.
