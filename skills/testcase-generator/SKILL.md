# Testcase Generator Skill

---

## ⚙️ Settings (edit once for your environment)

| Item | Value | Description |
|---|---|---|
| TC sheet folder | `<link to the Drive folder for TC sheets>` | e.g. `https://drive.google.com/drive/folders/<folder ID>` — the part after `folders/` is the folder ID |
| Local spec folder | `<path to the local spec folder>` | Only needed when specs come as files (optional) |
| Local output folder | `<path to the local output folder>` | Copies of the xlsx and spec JSON, and app CSV files |

- If the request includes a folder link, use that folder first.
- If the TC sheet folder is still `<...>` and the request has no link, ask the user for a Drive folder link before generating TCs.
- First check that new files can be created in the folder (`canAddChildren` in `get_file_metadata`).

---

## Activation

- `/testcase-generator --web` → web mode (**creates a Google Sheet**)
- `/testcase-generator --app` → app mode (Common / Content, creates CSV)
- `/testcase-generator` → if no mode is given, ask whether it is app or web

---

## Template references

Always read these files first and apply them (paths are relative to this SKILL.md):

- `references/test_case_templates.md` — column definitions and writing criteria
  - `--app` mode: apply the `## App template` section
  - `--web` mode: apply the writing criteria of the `## Web template` section (the sheet layout follows the xlsx template below)
- `references/TC_WRITING_GUIDELINE.md` — analysis, design and verification procedure
- `references/TC_Web_Template.xlsx` — web TC sheet layout (Summary tab + TC tab, one result column per environment)

---

## Common workflow

### Phase 1: Analyze
1. Read the template reference files
2. Read the spec
   - **Google link** (docs.google.com / drive.google.com): take the file ID from the URL and read it with `read_file_content` of the Google Drive connector.
     - If screen designs (images) in the slides or document matter, get a PDF with `download_file_content` (exportMimeType `application/pdf`) and look at the page images too.
     - For a PDF over 80 pages, `read_file_content` returns only the first 80 → get the whole file with `download_file_content`.
   - **Local file** (PDF / image): read it from the input folder below.
3. Decide the 1 Depth / 2 Depth / 3 Depth hierarchy
4. Derive Pre-condition, Test Step and Expect Result
5. (Web) Fix the environments of the result columns — default `PC (Windows)` · `PC (Mac Safari)` · `MO (iOS Safari)` · `MO (Android Chrome)`. For a TC that applies only to some environments, mark the others as `na`

### Phase 2: Generate
- Leave Test Result, Jira Link and QA Comment empty
- Order: normal flow → error handling → boundary values → edge cases
- Web: write the TCs as the spec JSON described in "Web output (Google Sheet)" below
- App: write them in the CSV structure of `references/test_case_templates.md`

### Phase 3: Output
- Web: create the Google Sheet as described in "Web output (Google Sheet)" and return the **sheet link**
- App: save a CSV file and return its path

---

## 📁 Paths

### Input
- **Google link** (recommended): take the spec link as it is. No download needed.
- **Local folder**: the **local spec folder** in Settings — PDF specs or screenshots (.png, .jpg). If no file name is given, use the newest file in the folder

### Output
- **Web (Google Sheet)**: the **TC sheet folder** in Settings (Drive)
  - Sheet name: `TC_Web_<Feature>_<Milestone>`
  - Local copies (xlsx, spec JSON): the **local output folder** in Settings
- **App (CSV)**: `TC_App_<Feature>_<Milestone>.csv` in the **local output folder**

---

## Web output (Google Sheet)

1. **Write the spec JSON** — see the top of `scripts/build_tc_sheet.py` for the format. In short:
   - `milestone`, `summary` (title, revision, test environment, devices, spec links, test URLs), `tcs` (d1, d2, d3, pre, step, expect, na)
   - Put the Google link of the spec in the spec entry of `summary.links`.
   - Do not invent values the spec does not give (such as device OS versions) → leave them empty or ask the user
2. **Build the xlsx**
   ```bash
   python3 -I scripts/build_tc_sheet.py --spec <spec.json> --out <local output folder>/TC_Web_<Feature>_<Milestone>.xlsx
   ```
3. **Upload to Drive (converted to a Google Sheet)** — `create_file` of the Google Drive connector
   - `parentId`: the folder ID taken from the **TC sheet folder** link
   - `contentMimeType`: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
   - `base64Content`: `sha256:<file sha256>:<absolute path of the xlsx>` (a file reference; do not write base64 directly)
   - `title`: `TC_Web_<Feature>_<Milestone>`
4. **Verify** — download it with `download_file_content` (exportMimeType xlsx) and check
   - the counts at the top are calculated (Total = TCs × environments − "-" cells) and there is no error such as `#NAME?`
   - TC-No runs from 1 in order, the drop-down range is right, and line breaks are kept
5. Return the sheet link to the user (the folder is private → the user shares it in Drive)

> Do not upload a CSV and convert it to a sheet. Formulas such as COUNTIF break with `#NAME?` in the conversion (confirmed 2026-12-22).
> Editing an existing sheet needs the Google Sheets connector (the Drive connector cannot change sheet contents). Without it, ask the user first instead of creating a new file.

---

## App mode (`--app`) rules

### App structure
| Type | Description | TC-ID format |
|---|---|---|
| Common | App-wide features such as onboarding, main screen, profile and settings | `TC-Common-001` |
| Content | Interactive content such as quizzes, games and tutorials | `TC-Content-001` |

### What to read from screenshots
- UI elements on the screen (buttons, texts, icons)
- Screen transitions
- Interaction elements (touch, drag, voice input, and so on)
- Feedback UI for correct / wrong answers
- UI for the completed / failed / retry states

### Pre-condition (app)
- **Empty by default**
- Write one only when the TC needs:
  - a setting ON / OFF (e.g. notifications ON in settings)
  - an account condition (e.g. standard / admin account)
  - a step done beforehand (e.g. onboarding finished)
  - a data or date condition (e.g. end of the month, resources downloading)
  - an environment condition (e.g. network offline)

### Test Step (app)
- **Common**: exact button and menu names; separate steps for pop-ups and screen changes
- **Content**: name the gesture (touch / drag / long press / voice input); separate TCs for correct and wrong answers

### Expect Result (app)
- ❌ `Displayed correctly` → ✅ `The welcome pop-up is shown in the centre of the screen`
- ❌ `Moves correctly` → ✅ `Moves to the edit profile page`
- Content, correct answer: correct-answer feedback UI + whether the next step starts
- Content, wrong answer: wrong-answer feedback UI + whether a retry is possible
- Content, completed: result (score) applied + completion screen shown

---

## Web mode (`--web`) rules

### TC-ID
- Sequential numbers (1, 2, 3 ...)

### Pre-condition (web)
- **Empty by default**
- Write one only when the TC needs:
  - a permission or role (e.g. logged in as an admin)
  - a step done beforehand (e.g. email verified)
  - prepared data (e.g. at least one product in the cart)
  - an environment condition (e.g. network offline)
- "Open the page" belongs in Test Step 1, not here

### Test Step (web)
- Always numbered: `1. action / 2. action`
- Exact button names: "Click" → "Click the Login button"
- Real example values: `test@example.com`

### Expect Result (web)
- ❌ `Works correctly` → ✅ `Moves to the main page and the user name is shown`
- ❌ `Shows an error` → ✅ `The error "Email format is invalid" is shown below the input field`

---

## Usage examples

```
/testcase-generator --web
Spec: https://docs.google.com/presentation/d/<ID>/edit
Milestone: M1
Generate the TCs
```

```
/testcase-generator --app
Spec: Common_spec.pdf
Milestone: M1
Generate the Common TCs
```

```
/testcase-generator --app
Image: quiz_screen.png
Milestone: M1
Generate the Content TCs
```

---

## Anti-patterns to avoid

| Avoid | Use instead |
|---|---|
| Running without a mode | State `--app` or `--web` |
| `Displayed correctly` in app TCs | The exact UI element and its position |
| `Works correctly` in web TCs | The exact page change or message |
| Correct and wrong answers in one Content TC | A separate TC for each |
| Common and Content in the same CSV | A separate CSV file for each |
| Saving outside the configured folders | Web: TC sheet folder / app and local copies: local output folder |
| Uploading web TCs as CSV and converting | Build an xlsx with `build_tc_sheet.py`, then upload (keeps the formulas) |
| Leaving cells empty for environments that do not apply | Mark them `na` in the spec → `-` + grey, left out of the counts |

---

## Side-effect checklist for cart and checkout changes

> When prices, discounts, the cart or the checkout flow change, check the areas below as well.
> This is an example for a general web shop (such as Toolshop or Sauce Demo). Adapt it to the project.

### Products and cart
- [ ] Product names and unit prices match on the list, detail page and cart
- [ ] Quantity changes, re-adding the same product and deleting are reflected in the badge and the cart
- [ ] Line price = unit price × quantity, and total = sum of the line prices

### Discounts
- [ ] A discount applies only when its conditions are met
- [ ] The final amount after the discount is correct, including rounding
- [ ] An expired or repeated discount shows an error message

### Checkout
- [ ] Both logged-in users and guests can reach the checkout steps
- [ ] Each payment method shows its own fields, and required values and formats are validated
- [ ] A failed payment shows an error and can be retried
- [ ] The amounts and quantities on the completion page match the ones before payment, and the cart is emptied

### Common regression
- [ ] Existing orders are unchanged
- [ ] Reloading or going back does not create a duplicate order

> Never confirm a real order on a shared demo site: it leaves data on the server.
