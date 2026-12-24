#!/usr/bin/env python3
"""
build_tc_sheet.py — builds a TC sheet (Summary + TC tabs) as xlsx from the template. (2026-12-22, English 2026-12-24)

Template: references/TC_Web_Template.xlsx
Uploaded to Google Drive, the xlsx is converted to a Google Sheet (formats, drop-downs and formulas are kept).

Usage
  python3 build_tc_sheet.py --spec spec.json --out TC_Web_<Feature>_<Milestone>.xlsx [--template template.xlsx]

spec.json (every key is optional; without it the template value is left empty)
{
  "milestone": "M1",
  "envs": ["PC (Windows)", "PC (Mac Safari)", "MO\\n(iOS Safari)", "MO\\n(Android Chrome)"],   // result columns; default: these 4
  "summary": {
    "title": "Toolshop (Practice Software Testing)",
    "revision": [["26.12.22", "v1.0", "First TCs", "avery"]],               // date, version, description, author (max 4)
    "os": [["Windows", "Windows 11", ""]],                                  // OS, version, comment (max 4)
    "devices": [["Windows PC Chrome", "Windows 11", "-", "-", ""]],         // device, OS version, RAM, aspect ratio, comment (max 4)
    "docs_title": "3. Related specs",
    "links": [["Spec", "https://docs.google.com/..."], ["JIRA", "https://..."]],   // max 5
    "urls_title": "4. Test URLs",
    "urls": ["https://practicesoftwaretesting.com"]                         // max 4
  },
  "tcs": [
    {"d1": "Login", "d2": "Email login", "d3": "...", "pre": "", "step": "1. ...\\n2. ...",
     "expect": "...", "na": [2, 3], "comment": ""}                         // na: environments that do not apply (from 0) → "-" on grey
  ]
}

Rules of the TC tab
- TC-No is =ROW()-11 (numbered by row position)
- Result cells: PASS/FAIL/N/A/N/T drop-down, or "-" on grey where the environment does not apply
- Counts: Total = TCs × environments − "-" cells, PASS/FAIL/N/A/N/T = COUNTIF, Remaining = Total − their sum
- Row height is set from the number of text lines (so that no text is cut off)
- Formulas and drop-downs reach row 1000, so rows added in the sheet are counted too
"""
from __future__ import annotations

import argparse
import json
import math
import unicodedata
from copy import copy
from pathlib import Path

import openpyxl
from openpyxl.cell.cell import MergedCell
from openpyxl.styles import PatternFill
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation

HERE = Path(__file__).resolve().parent
DEFAULT_TEMPLATE = HERE.parent / "references" / "TC_Web_Template.xlsx"
HEADER_ROW, FIRST_ROW, LAST_ROW = 11, 12, 1000
RESULT_COL = 8  # H
RESULTS = '"PASS,FAIL,N/A,N/T"'
NA_FILL = PatternFill("solid", fgColor="FFD9D9D9")
# Summary slots: (first row, max rows, columns to write)
SLOTS = {
    "revision": (7, 4, ["B", "C", "D", "H"]),
    "os": (14, 4, ["B", "C", "E"]),
    "devices": (21, 4, ["B", "D", "E", "F", "G"]),
    "links": (29, 5, ["B", "C"]),
    "urls": (36, 4, ["B"]),
}


def set_value(cell, v):
    """Write the value and set the hyperlink (a link if it starts with http, otherwise none)."""
    cell.hyperlink = None
    cell.value = v if v not in ("", None) else None
    if isinstance(cell.value, str) and cell.value.startswith("http"):
        cell.hyperlink = cell.value


def copy_style(src, dst):
    if src.has_style:
        dst.font, dst.fill, dst.border = copy(src.font), copy(src.fill), copy(src.border)
        dst.alignment, dst.number_format, dst.protection = copy(src.alignment), src.number_format, copy(src.protection)


def clone_row_layout(ws, src_row, dst_row, c1=2, c2=9):
    """Give B–I of dst_row the same formats and merged cells as src_row."""
    for m in [m for m in ws.merged_cells.ranges if m.min_row <= dst_row <= m.max_row and m.max_col >= c1 and m.min_col <= c2]:
        ws.unmerge_cells(str(m))
    for c in range(c1, c2 + 1):
        copy_style(ws.cell(src_row, c), ws.cell(dst_row, c))
    for m in [m for m in ws.merged_cells.ranges if m.min_row == m.max_row == src_row and m.min_col >= c1 and m.max_col <= c2]:
        ws.merge_cells(start_row=dst_row, start_column=m.min_col, end_row=dst_row, end_column=m.max_col)


def fit_height(ws, r, cols, line_pt=15.0, pad=8.0):
    """Set the row height from an estimate of the lines needed (the fixed one-line height of the template would cut text off)."""
    lines = 1
    for c in cols:
        v = ws.cell(r, c).value
        if not isinstance(v, str) or v.startswith("="):
            continue
        width = max((ws.column_dimensions[L(c)].width or 13) - 2, 4)
        need = 0
        for part in v.split("\n"):
            w = sum(2 if unicodedata.east_asian_width(ch) in "WF" else 1.1 for ch in part)
            need += max(1, math.ceil(w / width))
        lines = max(lines, need)
    ws.row_dimensions[r].height = min(lines * line_pt + pad, 409)


def fill_summary(ws, s: dict):
    if "title" in s:
        ws["B3"] = s["title"]
    if "docs_title" in s:
        ws["B28"] = s["docs_title"]
    if "urls_title" in s:
        ws["B35"] = s["urls_title"]
    for key, (first, cap, cols) in SLOTS.items():
        for i in range(cap):  # clear the slots (skip merged cells)
            for col in cols:
                cell = ws[f"{col}{first + i}"]
                if not isinstance(cell, MergedCell):
                    set_value(cell, None)
        rows = s.get(key) or []
        if len(rows) > cap:
            raise SystemExit(f"summary.{key}: max {cap} rows (got {len(rows)})")
        for i, row in enumerate(rows):
            r = first + i
            if i and key == "revision":
                clone_row_layout(ws, first, r)
            vals = [row] if isinstance(row, str) else row
            for col, v in zip(cols, vals):
                set_value(ws[f"{col}{r}"], v)


def fill_tc(ws, envs: list[str], tcs: list[dict], milestone: str | None):
    tmpl_envs = 4
    n = len(envs)
    # keep the template styles (header, data): A–G fixed, result H, Jira L, QA comment M
    hdr = {k: copy(ws.cell(HEADER_ROW, c)._style) for k, c in (("base", 1), ("env", RESULT_COL), ("jira", 12), ("qa", 13))}
    dat = {c: copy(ws.cell(FIRST_ROW, c)._style) for c in range(1, 14)}
    widths = {k: (ws.column_dimensions[L(c)].width if L(c) in ws.column_dimensions else None)
              for k, c in (("env", RESULT_COL), ("jira", 12), ("qa", 13))}

    # remove old contents and drop-downs
    ws.data_validations.dataValidation = []
    for row in ws.iter_rows(min_row=FIRST_ROW, max_row=ws.max_row):
        for c in row:
            set_value(c, None)
    for c in range(RESULT_COL, RESULT_COL + max(n, tmpl_envs) + 2 + 1):
        ws.cell(HEADER_ROW, c).value = None

    jira_col, qa_col = RESULT_COL + n, RESULT_COL + n + 1
    last_res = L(RESULT_COL + n - 1)
    # header
    for i, name in enumerate(envs):
        c = ws.cell(HEADER_ROW, RESULT_COL + i, name.replace("\\n", "\n"))
        c._style = copy(hdr["env"])
        if widths["env"]:
            ws.column_dimensions[L(RESULT_COL + i)].width = widths["env"]
    for col, key, title in ((jira_col, "jira", "Jira Link"), (qa_col, "qa", "QA comment")):
        c = ws.cell(HEADER_ROW, col, title)
        c._style = copy(hdr[key])
        if widths[key]:
            ws.column_dimensions[L(col)].width = widths[key]
    for c in range(qa_col + 1, RESULT_COL + tmpl_envs + 2 + 1):  # header cells left over when there are fewer environments
        ws.cell(HEADER_ROW, c)._style = copy(ws.cell(HEADER_ROW, 26)._style)

    fit_height(ws, HEADER_ROW, range(1, qa_col + 1))

    dv = DataValidation(type="list", formula1=RESULTS, allow_blank=True)
    ws.add_data_validation(dv)
    for i, tc in enumerate(tcs):
        r = FIRST_ROW + i
        vals = ["=ROW()-11", tc.get("d1"), tc.get("d2"), tc.get("d3"), tc.get("pre"), tc.get("step"), tc.get("expect")]
        for c, v in enumerate(vals, start=1):
            cell = ws.cell(r, c)
            set_value(cell, v)
            cell._style = copy(dat[c])
        na = set(tc.get("na") or [])
        for j in range(n):
            cell = ws.cell(r, RESULT_COL + j)
            cell._style = copy(dat[RESULT_COL])
            if j in na:
                cell.value, cell.fill = "-", NA_FILL
            else:
                dv.add(cell.coordinate)
        for col, key, v in ((jira_col, 12, tc.get("jira")), (qa_col, 13, tc.get("comment"))):
            cell = ws.cell(r, col)
            set_value(cell, v)
            cell._style = copy(dat[key])
        fit_height(ws, r, [*range(2, 8), jira_col, qa_col])
    # drop-downs in the empty rows after the TCs too (for added rows)
    start = FIRST_ROW + len(tcs)
    if start <= LAST_ROW:
        dv.add(f"{L(RESULT_COL)}{start}:{last_res}{LAST_ROW}")

    # counts at the top (J3:K9 → above the last two result columns)
    lab, val = L(RESULT_COL + n - 2) if n >= 2 else "J", last_res if n >= 2 else "K"
    if (lab, val) != ("J", "K"):
        for r in range(3, 10):
            for src, dst in (("J", lab), ("K", val)):
                ws[f"{dst}{r}"].value, ws[f"{dst}{r}"]._style = ws[f"{src}{r}"].value, copy(ws[f"{src}{r}"]._style)
                ws[f"{src}{r}"].value = None
    rng = f"$H${FIRST_ROW}:${last_res}${LAST_ROW}"
    ws[f"{val}3"] = milestone or None
    ws[f"{val}4"] = f'=COUNTA($B${FIRST_ROW}:$B${LAST_ROW})*{n}-COUNTIF({rng},"-")'
    for r in range(5, 9):
        ws[f"{val}{r}"] = f"=COUNTIF({rng},{lab}{r})"
    ws[f"{val}9"] = f"={val}4-SUM({val}5:{val}8)"
    ws.freeze_panes = f"A{FIRST_ROW}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--spec", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--template", default=str(DEFAULT_TEMPLATE))
    a = ap.parse_args()
    spec = json.loads(Path(a.spec).read_text(encoding="utf-8"))
    wb = openpyxl.load_workbook(a.template)
    fill_summary(wb["Summary"], spec.get("summary") or {})
    envs = spec.get("envs") or ["PC (Windows)", "PC (Mac Safari)", "MO\n(iOS Safari)", "MO\n(Android Chrome)"]
    fill_tc(wb["TC"], envs, spec.get("tcs") or [], spec.get("milestone"))
    wb.active = wb.sheetnames.index("TC")
    wb.save(a.out)
    print(f"saved: {a.out}  ({len(spec.get('tcs') or [])} TCs, {len(envs)} environments)")


if __name__ == "__main__":
    main()
