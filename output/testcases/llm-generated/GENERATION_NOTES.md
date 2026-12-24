# Generation notes — LLM-generated web TCs (M1)

- Model: Claude Opus 5.5 (`claude-opus-5-5`), run as a Claude Code subagent
- Date: 2026-12-09
- Skill: `testcase-generator`, web mode (`--web`), web template, Milestone M1, English, UTF-8 with BOM
- Generation was done from the user stories only, in one pass, with no execution on the sites.

## Inputs read (and nothing else)

- the `testcase-generator` skill of the QA workspace (the internal version of that date; a later public edition is in `skills/testcase-generator/`)
- its web TC template
- its TC writing guideline
- `input/specs/SauceDemo_USER_STORIES.md`
- `input/specs/Toolshop_USER_STORIES.md`
- `input/specs/RealWorld_USER_STORIES.md`

The answer keys (`input/answer-keys`), the core TCs (`output/testcases`), `skills/results`, `skills/automation`, README / working notes, the live websites and the web were **not** consulted.

## Format choices

- Web template as specified: 9-line header block (Milestone, Total T.C, PASS/FAIL/N/A/N/T, "Remaining TC"), then the 10-column header, then TC rows. Test Result and Jira Link are empty.
- QA comment holds the trace basis instead of being empty (experiment rule): `Basis: <story> <AC>[, ...] / Technique: <EP|BVA|DT|ST|UC|EG>`; TCs beyond the ACs add `(beyond AC: <reason>)`. A TC that combines an AC with an extra check beyond it lists the AC and the beyond-AC reason.
- One technique is recorded per TC (the dominant one), so technique counts add up to the TC count.
- Ordering is normal flow -> error handling -> boundary -> edge cases **within each feature group** (1/2 Depth kept together, as the guideline 3-1 asks), not across the whole file.

## Per-app summary and AC -> TC traceability

### Sauce Demo — `TC_Web_SauceDemo_M1_LLM.csv`

- TC count: **39**
- By technique: EP 9, BVA 5, DT 6, ST 2, UC 8, EG 9
- TCs that go beyond the ACs: **9**

| AC | TC-No |
|---|---|
| US-SD-1 AC-1.1 | 1 |
| US-SD-1 AC-1.2 | 3 |
| US-SD-1 AC-1.3 | 4, 5 |
| US-SD-1 AC-1.4 | 6, 7, 9 |
| US-SD-2 AC-2.1 | 10, 13 |
| US-SD-2 AC-2.2 | 11 |
| US-SD-2 AC-2.3 | 12 |
| US-SD-3 AC-3.1 | 13, 14, 18, 19 |
| US-SD-3 AC-3.2 | 16, 17, 19, 33 |
| US-SD-4 AC-4.1 | 21, 23, 24, 25, 26, 27 |
| US-SD-4 AC-4.2 | 22 |
| US-SD-5 AC-5.1 | 28, 31, 32, 33 |
| US-SD-5 AC-5.2 | 29, 31, 32 |
| US-SD-5 AC-5.3 | 30 |
| US-SD-6 AC-6.1 | 35, 37 |
| US-SD-6 AC-6.2 | 36, 37, 38 |

Beyond-AC TCs: 2, 8, 9, 13, 15, 20, 34, 38, 39

### Toolshop — `TC_Web_Toolshop_M1_LLM.csv`

- TC count: **34**
- By technique: EP 8, BVA 4, DT 10, ST 2, UC 6, EG 4
- TCs that go beyond the ACs: **6**

| AC | TC-No |
|---|---|
| US-TS-1 AC-1.1 | 1, 3, 11 |
| US-TS-1 AC-1.2 | 2 |
| US-TS-2 AC-2.1 | 4, 5, 6, 10 |
| US-TS-2 AC-2.2 | 8, 10, 11 |
| US-TS-2 AC-2.3 | 9 |
| US-TS-3 AC-3.1 | 12 |
| US-TS-3 AC-3.2 | 13, 14 |
| US-TS-4 AC-4.1 | 16, 17, 20, 21 |
| US-TS-4 AC-4.2 | 18 |
| US-TS-4 AC-4.3 | 19, 21 |
| US-TS-5 AC-5.1 | 23, 24, 25 |
| US-TS-5 AC-5.2 | 26 |
| US-TS-5 AC-5.3 | 22 |
| US-TS-6 AC-6.1 | 28, 29, 30, 31, 32, 33, 34 |

Beyond-AC TCs: 6, 7, 15, 21, 27, 34

### RealWorld (Conduit) — `TC_Web_RealWorld_M1_LLM.csv`

- TC count: **20**
- By technique: EP 4, BVA 0, DT 4, ST 4, UC 5, EG 3
- TCs that go beyond the ACs: **3**

| AC | TC-No |
|---|---|
| US-RW-1 AC-1.1 | 1, 2 |
| US-RW-1 AC-1.2 | 3 |
| US-RW-2 AC-2.1 | 4, 6, 7 |
| US-RW-2 AC-2.2 | 5, 6, 9 |
| US-RW-3 AC-3.1 | 8, 9, 11 |
| US-RW-3 AC-3.2 | 10 |
| US-RW-4 AC-4.1 | 2, 12, 13, 14, 15, 16 |
| US-RW-4 AC-4.2 | 17 |
| US-RW-5 AC-5.1 | 18, 19 |

Beyond-AC TCs: 7, 11, 20
## ACs judged untestable, ambiguous, or limited

| AC | Issue |
|---|---|
| US-SD-2 AC-2.3 | "all different" images: judged by eye; no oracle for "the right image for the product". TC 12 checks distinct + plausibly matching. |
| US-SD-4 AC-4.1 | Only the First Name message is quoted. Messages for empty Last Name / Zip are not given, so TCs 24-25 expect "an error saying X is required" without exact wording. Priority of messages when several fields are empty is assumed to be First Name first (TC 26 — directly follows from the AC since First Name is empty). |
| US-SD-5 AC-5.2 | Tax rate is not specified, so Tax itself cannot be checked; only Total = Item total + Tax is checked. |
| US-SD-1 (empty password) | No AC; wording unknown (TC 8 checks only "not logged in + an error"). |
| US-TS-1 AC-1.1 | "9 per page" implies pagination, but the last page may hold fewer; TC 3 uses "at most 9". The total catalog size is unknown. |
| US-TS-2 AC-2.1 | Case sensitivity of matching is undefined (TC 6 assumes case-insensitive). Empty-keyword search behavior is undefined, so no TC was written for it. The keyword `Hammer` is assumed to exist in the catalog; if not, replace it with any keyword that returns results. |
| US-TS-3 AC-3.2 | Only `+` is specified. A `-` button and the minimum quantity are not, so TC 15 accepts "stays at >= 1 or 0 is rejected". |
| US-TS-4 AC-4.2 | Whether adding the same product twice merges into one line is undefined; TC 21 only requires the total quantity to be 3. |
| US-TS-5 (lockout note) | Account lockout after repeated wrong passwords is **not tested**: it must never be triggered on the shared public account, and no other registered account is available without sign-up (out of bounds). No TC types a wrong password for a real account; failure TCs use an unregistered email. |
| US-TS-5 AC-5.3 | Needs the public demo customer credentials, which the stories do not quote. Pre-condition asks the tester to have them at hand. |
| US-TS-6 AC-6.1 | Success path (sending the form) is excluded on purpose (it would create data). Subject is assumed to be a select field ("not selected" = empty). Message wording is taken from the AC pattern "[field] is required" using the field labels as written in the story. |
| US-RW-1 AC-1.1 | Only the logged-out menu is in scope. |
| US-RW-4 AC-4.2 | Wording differs per implementation; TC 17 checks only that the message contains "invalid". |
| US-RW-5 AC-5.1 | Redirect target undefined (A login page / B Home); TCs 18-19 accept either. |

## Assumptions

1. Sauce Demo TCs are account-agnostic: Pre-condition says "the account under test (any account other than locked_out_user)". The same TC set is meant to be run per account; no defect-specific expectations were written.
2. Sauce Demo button names `Checkout`, `Continue`, `Finish`, `Add to cart`, `Remove`, `Logout` and the menu button are used as named in or implied by the stories; `Checkout` is not quoted in the story and is assumed.
3. Sauce Demo: cart contents are expected to persist across reload (TC 20) and to be cleared after Finish (TC 34); `/cart.html` is expected to be protected like `/inventory.html` (TC 39) — all beyond-AC risk checks.
4. Usernames are assumed case-sensitive (Sauce Demo TC 9).
5. Toolshop TCs are written against the normal version URL; the same TCs apply to the buggy version (`/#/…` URLs).
6. Toolshop: adding to the cart is treated as acceptable on the public server (it is an AC); placing an order, signing up and sending the contact form are not done. The contact TCs always leave at least one field empty.
7. RealWorld TCs are written once for both implementations; Pre-condition names the implementation under test and `<base URL>` stands for its root. Only behavior common to both is expected. The Sign in button is never clicked with a registered account.
8. Test data such as `nobody-qa-0001@example.com` / `Test1234!` is assumed to be unregistered.
9. No values were invented where the story is silent: where wording is unknown, the expected result describes the observable outcome without exact text.
