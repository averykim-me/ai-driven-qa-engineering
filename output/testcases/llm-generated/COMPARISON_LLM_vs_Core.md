# LLM-generated TCs vs core TCs (2026-12-09)

README "Next steps" #4: feed the stories to an LLM, generate TCs, and compare them with the core TCs.

> **Both sets were written by AI (Claude).** This is not an AI-versus-human comparison. It compares two ways of generating TCs: a small core set drafted in the interactive project session, and a larger set generated blind from the stories.

- **LLM TCs**: `TC_Web_<App>_M1_LLM.csv` in this folder. They were generated with the `testcase-generator` skill (web mode) by Claude Opus 5.5, run as a subagent. The subagent read only the skill, the template, the TC guideline and the 3 story files, as listed in `GENERATION_NOTES.md`. It did not see the answer keys, the core TCs or the live sites.
- **Core TCs**: `../TC_Web_<App>_M1.csv`. Drafted by AI (Claude Code, interactive session). That session was not blind, unlike the LLM TC run.
- **Coverage method**: for each confirmed defect in `input/answer-keys/*_defects.json`, the question is: *if this TC were executed exactly as written on the defect variant, would its expected result fail?* This is the same rule the answer keys use for their `tcs` field for the core TCs.
  - **These are predictions. No LLM TC has been executed yet.**
  - The mapping was done by the same AI that wrote the answer keys (Claude Code, with the keys in view). A human must review it before it is quoted.

## 1. Size and overlap

| App | Core TCs | LLM TCs | Core TCs with an LLM equivalent | LLM TCs beyond any AC |
|---|---:|---:|---:|---:|
| Sauce Demo | 12 | 39 | 12 / 12 | 9 |
| Toolshop | 12 | 34 | 12 / 12 | 6 |
| RealWorld | 7 | 20 | 7 / 7 | 3 |
| **Total** | **31** | **93** | **31 / 31** | **18** |

- Every core TC has a semantically equivalent LLM TC. Equivalent means the same AC and the same check, even where step details differ (Toolshop core TC 7 uses quantity 2, LLM TC 17 uses quantity 3).
- The LLM set is 3× larger. Most of the extra TCs are decision-table splits of the same AC: Toolshop contact form 6 TCs vs 1, Sauce Demo checkout fields 6 vs 1, RealWorld login button 5 vs 1. Boundary variants make up the rest (1 product / 6 products, + clicked 3 times).
- Techniques recorded by the generator: Sauce Demo EP 9 · BVA 5 · DT 6 · ST 2 · UC 8 · EG 9; Toolshop EP 8 · BVA 4 · DT 10 · ST 2 · UC 6 · EG 4; RealWorld EP 4 · DT 4 · ST 4 · UC 5 · EG 3.

## 2. Answer-key coverage (confirmed defects only)

> Counted on the key of 2026-12-09. On 2026-12-24 one Toolshop defect was added (T-26, broken logo; no TC covers it), so the totals are now 20 and 42.

| Variant | Defects | Covered by core TCs | Covered by LLM TCs | Covered by either |
|---|---:|---:|---:|---:|
| Sauce Demo `problem_user` | 8 | 4 | 5 | 5 |
| Sauce Demo `error_user` | 8 | 4 | 6 | 6 |
| Sauce Demo `visual_user` | 6 | 2 | 2 | 2 |
| Toolshop `with-bugs` | 19 | 8 | 9 | 9 |
| **Total** | **41** | **18 (44%)** | **22 (54%)** | **22 (54%)** |

RealWorld has no answer key; it compares two implementations, not a buggy build.

### 2.1 Defects only the LLM TCs cover

| Defect | Covering LLM TC | Why the core TCs miss it |
|---|---|---|
| P-03 / E-02 Add to cart does nothing for 3 products | SD 18 (add all 6 products) | The core TC adds only the Backpack |
| E-06 Last Name required check missing | SD 24 (empty Last Name) | The core TC checks only empty First Name |
| T-14 "Subject is required" although a subject is selected | TS 29–31, 33 (one field empty, the rest filled) | The core TC submits only an empty form |

### 2.2 Defects whose coverage got stronger

| Defect | Core | LLM |
|---|---|---|
| V-02 Backpack shows the wrong image | SD-9 checks only that the 6 images differ, so it **missed V-02** in the scripted run | SD 12 also expects "each image matches its product name", which would catch it, but it needs a visual judgement. An agent can do that; a script cannot without a reference image |
| V-01 Wrong prices on the list | SD-5 (sort order), indirect | SD 15 compares list prices with cart prices; SD 28 compares list prices with Item total |

### 2.3 Defects neither set covers (19)

| Area | Defects | Pattern |
|---|---|---|
| Sauce Demo product detail page | P-05, P-06, E-04 | No story covers the detail page, so no TC goes there |
| Menu / links | P-08 (About → 404), T-06 (Categories "UNDEFINED") | Navigation outside the ACs |
| Layout / visual | V-03, V-04, V-05, V-06, T-07 (broken image), T-11 (duplicate column) | No AC states the layout |
| Labels / typos outside the AC text | T-03 "Sorth", T-12 "Blliling Adress", T-16 missing login labels | Only labels quoted in an AC are checked (T-01 and T-02 are covered) |
| Validation the stories do not specify | T-15 (contact email format), T-18 (login email format, see note), T-19 (forgot password) | Not specified, or the page is not in any story |
| Data in dropdowns | T-13 (error entries in subject list) | TCs say "pick any subject" |
| Runtime errors | E-08 (uncaught JS errors) | No TC uses the console as an oracle |

- Note on T-18: LLM TS 27 (email without domain) expects "an error message about the email". The buggy build shows "Invalid email or password". Whether that passes depends on who reads it, so it is not counted as covered. The TC needs a precise expected message.

## 3. What this means for the experiment

1. **Generating 3× more TCs from the same stories raised coverage from 18 to 22 of 41 (+10 percentage points).** Most added TCs re-test ACs the core TCs already cover. The gain comes from a few well-aimed splits: all products instead of one, each required field instead of the first, one field empty instead of all.
2. **The remaining 19 defects are outside the stories.** Detail pages, menus, layout, unquoted labels and the console have no AC, so they are out of reach of any AC-traced TC, whichever way it was generated. This is the gap the exploratory sessions (`skills/exploratory-testing/`) are meant to measure.
3. **Execution cost grows with TC count.** 93 TCs over the same variants is about 3× the agent-run cost of the core set; about $0.36 per TC in the agent TC run of the release case. A sensible next step is to add only the TCs from §2.1 and §2.2 to the core set (about 6 TCs) and re-score, rather than run all 93.
4. **Bias to disclose.** The stories were written from the baseline behaviour by the same AI (Claude Code) as the answer keys. The generator was blind, but the stories it read were not written blind.
