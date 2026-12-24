# testcase-generator — test cases from a spec (Claude Code)

> **Public edition (2026-12-24).** A Claude Code skill that turns a spec into a test-case sheet. Translated into English; product-specific checklists and examples were replaced with generic shop examples.
> The 93 LLM TCs in `output/testcases/llm-generated/` were generated on 2026-12-09 with an **earlier internal version** of this skill (CSV output), not with this edition.

Reads a spec (Google link, PDF or screenshots) and writes test cases.
- **Web**: a **Google Sheet** in the Drive folder you choose, with a Summary tab and a TC tab, one result column per environment, PASS / FAIL / N/A / N/T drop-downs and counting formulas.
- **App**: Common / Content TCs as CSV.

## Contents

| Path | Content |
|---|---|
| `SKILL.md` | Procedure and writing rules (the text Claude reads). Set the save locations in **Settings** at the top |
| `commands/testcase-generator.md` | `/testcase-generator` command file |
| `references/test_case_templates.md` | Column definitions and writing criteria |
| `references/TC_WRITING_GUIDELINE.md` | Analysis, design and verification procedure |
| `references/TC_Web_Template.xlsx` | Web TC sheet template |
| `scripts/build_tc_sheet.py` | Spec JSON → xlsx in the template layout (Python 3 + `openpyxl`) |

## Install

1. Fill in the **Settings** table at the top of `SKILL.md`.
   - **TC sheet folder**: link to the Drive folder for the sheets (`https://drive.google.com/drive/folders/<folder ID>`)
   - **Local output folder**: where copies of the xlsx and spec JSON are kept
2. In `commands/testcase-generator.md`, replace both `<testcase-generator folder path>` with the absolute path of this folder, then copy the file to `~/.claude/commands/`.
3. Connect the **Google Drive connector** to Claude (to read specs and upload sheets). Run `pip install openpyxl`.

## Use

```
/testcase-generator --web
Spec: https://docs.google.com/presentation/d/<ID>/edit
milestone : ver
Generate the TCs
```

To use another folder for one request, add `Save folder: <Drive folder link>`. It overrides the setting.

## Good to know

- Do not upload a CSV and convert it to a sheet: formulas such as COUNTIF break with `#NAME?`. That is why an xlsx is built and uploaded.
- Editing an existing sheet needs the Google Sheets connector (the Drive connector cannot change sheet contents).
- A new sheet follows the sharing settings of its folder. Share it with the team in Drive yourself.
