"""Build the campaign TC execution sheet (xlsx) from the human TC CSV.

Layout follows the workspace TC sheet: summary block above, one header row with 'TC-No',
environment result columns between 'Expect result' and 'Jira Link' (read by tc_xlsx_results.py).
"""
import csv
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

src, out = sys.argv[1], sys.argv[2]
rows = list(csv.reader(open(src, encoding="utf-8-sig")))
hdr_idx = next(i for i, r in enumerate(rows) if r and r[0] == "TC-No")
src_hdr = rows[hdr_idx]
data = [r for r in rows[hdr_idx + 1:] if r and r[0].strip()]
col = {name: src_hdr.index(name) for name in src_hdr}

ENVS = [
    ("PC Chrome\n(Auto)", "Automated — Playwright Chromium, Windows/macOS desktop 1280x720"),
    ("Mac Safari\n(Auto)", "Automated — Playwright WebKit on a MacBook (WebKit engine, not the Safari app itself)"),
    ("Android\n(Emul / Manual)", "Chrome mobile emulation (Pixel profile) or manual check on a device; write which in QA comment"),
    ("iOS\n(Emul / Manual)", "WebKit mobile emulation (iPhone profile) or manual check on a device; write which in QA comment"),
]
HEADER = ["TC-No", "1 Depth", "2 Depth", "3 Depth", "Pre-condition", "Test Step", "Expect result",
          *[e[0] for e in ENVS], "Jira Link", "QA comment"]
H_ROW = 13  # 1-based header row
first, last = H_ROW + 1, H_ROW + len(data)
env_first, env_last = 8, 7 + len(ENVS)  # columns H..K
rng = f"{get_column_letter(env_first)}{first}:{get_column_letter(env_last)}{last}"

wb = Workbook()
ws = wb.active
ws.title = "TC"

bold = Font(bold=True)
thin = Side(style="thin", color="BFBFBF")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="D9E1F2")
env_fill = PatternFill("solid", fgColor="FFF2CC")
wrap = Alignment(wrap_text=True, vertical="top")

# Title and execution-method legend (left), summary block (right, labels in col M / values in col N)
ws["A1"] = "Toolshop M1 release QA — TC execution sheet"
ws["A1"].font = Font(bold=True, size=13)
ws["A2"] = "RC under test: with-bugs build (https://with-bugs.practicesoftwaretesting.com) · LIVE baseline: normal build"
ws["A3"] = "Environment columns record the RC result. Execution method per environment:"
ws["A3"].font = bold
for i, (name, how) in enumerate(ENVS):
    ws.cell(row=4 + i, column=1, value=name.replace("\n", " "))
    ws.cell(row=4 + i, column=2, value=how)
ws["A10"] = '"The first product" / "product A, B" = the first / second product on Home that is in stock (the hosted stock changes during the day).'
ws["A9"] = "Results: PASS / FAIL / BLOCK / N/T (not tested, reason in QA comment) / N/A (not applicable). Jira Link holds our own defect IDs (TSBUG-nn)."

summary = [
    ("Milestone", "M1"),
    ("Total T.C", f'=COUNTIF({rng},"<>N/A")'),
    ("PASS", f'=COUNTIF({rng},"PASS")'),
    ("FAIL", f'=COUNTIF({rng},"FAIL")'),
    ("BLOCK", f'=COUNTIF({rng},"BLOCK")'),
    ("N/A", f'=COUNTIF({rng},"N/A")'),
    ("N/T", f'=COUNTIF({rng},"N/T")'),
    ("Remaining TC", f"=COUNTBLANK({rng})"),
]
LBL, VAL = 8, 9  # H, I (above the first two environment columns)
for i, (k, v) in enumerate(summary):
    ws.cell(row=2 + i, column=LBL, value=k).font = bold
    ws.cell(row=2 + i, column=VAL, value=v)

for j, name in enumerate(HEADER, start=1):
    c = ws.cell(row=H_ROW, column=j, value=name)
    c.font = bold
    c.fill = env_fill if env_first <= j <= env_last else head_fill
    c.alignment = Alignment(wrap_text=True, horizontal="center", vertical="center")
    c.border = box

for i, r in enumerate(data):
    vals = [r[col["TC-No"]], r[col["1 Depth"]], r[col["2 Depth"]], r[col["3 Depth"]],
            r[col["Pre-condition"]], r[col["Test Step"]], r[col["Expect result"]],
            *[""] * len(ENVS), r[col["Jira Link"]], r[col["QA comment"]]]
    if "Server-side check" in r[col["QA comment"]]:
        vals[8:7 + len(ENVS)] = ["N/A"] * (len(ENVS) - 1)  # run once on PC Chrome; the other environment columns are N/A by design
    for j, v in enumerate(vals, start=1):
        c = ws.cell(row=first + i, column=j, value=int(v) if j == 1 and v.isdigit() else v)
        c.alignment = wrap
        c.border = box

dv = DataValidation(type="list", formula1='"PASS,FAIL,BLOCK,N/T,N/A"', allow_blank=True)
ws.add_data_validation(dv)
dv.add(rng)

widths = [7, 14, 14, 22, 26, 38, 42, 13, 13, 14, 14, 12, 40]
for j, w in enumerate(widths, start=1):
    ws.column_dimensions[get_column_letter(j)].width = w
ws.row_dimensions[H_ROW].height = 32
ws.freeze_panes = ws.cell(row=H_ROW + 1, column=2)
wb.save(out)
print(f"{len(data)} TCs -> {out} (env range {rng})")
