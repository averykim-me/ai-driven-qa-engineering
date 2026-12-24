---
description: Generate TCs from a spec (Google link, PDF, screenshots) — web as a Google Sheet, app as CSV
argument-hint: [--web | --app] spec link or file, milestone, (save folder link)
---

# Testcase Generator

Read `<testcase-generator folder path>/SKILL.md` first and follow its procedure exactly.
Relative paths in SKILL.md (`references/`, `scripts/`) are relative to `<testcase-generator folder path>/`.

- `--web` → web mode: read the spec from its Google link, build an xlsx in the TC layout with `scripts/build_tc_sheet.py`, and upload it as a Google Sheet to the **TC sheet folder** in the SKILL.md settings. The result is the sheet link.
- `--app` → app mode: write Common / Content TCs as CSV.
- If no mode is given, ask first whether it is app or web.

Request: $ARGUMENTS
