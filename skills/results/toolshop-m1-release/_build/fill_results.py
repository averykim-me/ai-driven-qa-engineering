"""Fill the RC results of a Playwright JSON report into TC_Web_Toolshop_M1.xlsx.

Usage: python -I fill_results.py <run.json> [<rerun.json> ...] [--machine "Windows 11"]
  - several reports: later files override earlier ones for the same TC × project (e.g. a full run, then a re-run of fixed scripts)
  - live-* projects are not written to cells; an RC FAIL notes whether LIVE failed too in the same environment
  - rebuild the sheet first (build_tc_sheet.py) if tc_source.csv changed; this script only writes result cells and notes.
  - project → column: rc-chrome = PC Chrome, rc-safari = Mac Safari, rc-android = Android, rc-ios = iOS
  - passed → PASS · failed / timedOut → FAIL · skipped "N/A: …" → N/A · skipped "N/T: …" → N/T (reason into QA comment)
  - cells set to N/A at design time stay N/A. Tests that did not run stay blank.
"""
import json
import re
import sys
from pathlib import Path

from openpyxl import load_workbook

HERE = Path(__file__).parent
SHEET = HERE.parent / "TC_Web_Toolshop_M1.xlsx"
COLS = {"rc-chrome": "PC Chrome", "rc-safari": "Mac Safari", "rc-android": "Android", "rc-ios": "iOS"}
ANSI = re.compile(r"\x1b\[[0-9;]*m")
# TCs that only use search / sort as a vehicle (performance, security). When the control cannot be reached the
# check itself was not possible → BLOCK. TCs whose subject is search / sort (4–10) stay FAIL.
VEHICLE_ONLY = {35, 36, 38, 41}

args = sys.argv[1:]
machine = args[args.index("--machine") + 1] if "--machine" in args else "unknown"
paths = [Path(a) for a in (args[: args.index("--machine")] if "--machine" in args else args)]
runs = [json.load(open(p, encoding="utf-8")) for p in paths]
data = runs[0]
LIVE = {"live-chrome": "rc-chrome", "live-safari": "rc-safari", "live-android": "rc-android", "live-ios": "rc-ios"}


def walk(suite):
    for s in suite.get("suites", []):
        yield from walk(s)
    for spec in suite.get("specs", []):
        for t in spec["tests"]:
            yield spec, t


results = {}  # (tc, project) -> (value, note)
live = {}  # (tc, rc project) -> LIVE status in the same environment
for run in runs:
  for top in run["suites"]:
    for spec, t in walk(top):
        m = re.match(r"TC-(\d+):", spec["title"])
        if m and t["projectName"] in LIVE and t["results"]:
            live[(int(m.group(1)), LIVE[t["projectName"]])] = t["results"][-1]["status"]
        if not m or t["projectName"] not in COLS or not t["results"]:
            continue
        res = t["results"][-1]
        notes = t.get("annotations", []) + res.get("annotations", [])
        reason = next((a.get("description", "") for a in notes if a["type"] == "skip"), "")
        st = res["status"]
        if st == "passed":
            val, note = "PASS", ""
        elif st in ("failed", "timedOut") and int(m.group(1)) in VEHICLE_ONLY and any(
                "search-query" in ANSI.sub("", e.get("message", "")) and "Expected: visible" in ANSI.sub("", e.get("message", ""))
                for e in res.get("errors", [])):
            val, note = "BLOCK", "blocked by the RC mobile defect: the Filters button does not open, so search and sort cannot be reached"
        elif st in ("failed", "timedOut"):
            first = ""
            for e in res.get("errors", []):
                lines = [ln.strip() for ln in ANSI.sub("", e.get("message", "")).splitlines() if ln.strip()]
                if lines:
                    first = lines[0] if not lines[0].startswith("Error:") or len(lines) == 1 else lines[0][7:]
                    break
            val, note = "FAIL", first[:160]
        elif st == "skipped" and reason.startswith("N/A"):
            val, note = "N/A", reason[4:].strip(" :")
        elif st == "skipped":
            val, note = "N/T", (reason[4:] if reason.startswith("N/T") else reason or "skipped").strip(" :")
        else:
            continue  # interrupted / not run → stays blank
        meas = "; ".join(a.get("description", "") for a in notes if a["type"] == "measurement")
        results[(int(m.group(1)), t["projectName"])] = (val, note, meas[:300])

wb = load_workbook(SHEET)
ws = wb["TC"]
h = next(r for r in range(1, 30) if ws.cell(row=r, column=1).value == "TC-No")
hdr = {str(ws.cell(row=h, column=c).value).split("\n")[0]: c for c in range(1, ws.max_column + 1) if ws.cell(row=h, column=c).value}
qc_col = hdr["QA comment"]
from datetime import datetime, timedelta, timezone
_start = runs[0].get("stats", {}).get("startTime", "")
date = datetime.fromisoformat(_start.replace("Z", "+00:00")).astimezone(timezone(timedelta(hours=9))).strftime("%Y-%m-%d KST") if _start else "?"
filled = 0
for r in range(h + 1, ws.max_row + 1):
    no = ws.cell(row=r, column=1).value
    if no is None:
        continue
    notes = []
    for proj, col_name in COLS.items():
        c = ws.cell(row=r, column=hdr[col_name])
        if (int(no), proj) not in results:
            continue
        val, note, meas = results[(int(no), proj)]
        if c.value == "N/A" and val != "FAIL":
            continue  # designed N/A stays
        c.value = val
        filled += 1
        if val == "FAIL":
            lv = live.get((int(no), proj))
            tag = "LIVE also FAIL" if lv in ("failed", "timedOut") else "LIVE PASS" if lv == "passed" else "LIVE not run"
            notes.append(f"FAIL {col_name} ({tag}): {note}")
        elif val in ("N/T", "N/A", "BLOCK") and note:
            notes.append(f"{val} {col_name}: {note}")
        if meas and proj == "rc-chrome":
            notes.append(f"Measured (PC Chrome): {meas}")
    if notes:
        qc = ws.cell(row=r, column=qc_col)
        qc.value = (qc.value or "") + f"\n[Run {date}] " + " | ".join(dict.fromkeys(notes))

ws.cell(row=11, column=1, value=f"RC run {date} · automated on {machine}. Mac Safari column = Playwright WebKit (Desktop Safari profile) on this machine; Android / iOS = Playwright emulation (Pixel 7 / iPhone 15).")
wb.save(SHEET)
print(f"filled {filled} cells from {', '.join(p.name for p in paths)} into {SHEET.name}")
