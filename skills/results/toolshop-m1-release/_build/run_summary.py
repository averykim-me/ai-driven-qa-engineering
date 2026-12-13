"""Summarise last-run.json (Playwright JSON reporter) per TC × project: status, skip reason, first error lines, measurements.

Usage: python -I run_summary.py [last-run.json] [--project NAME ...]
"""
import json
import re
import sys
from pathlib import Path

args = sys.argv[1:]
path = Path(args[0]) if args and not args[0].startswith("--") else Path(__file__).with_name("last-run.json")
only = args[args.index("--project") + 1:] if "--project" in args else None
data = json.load(open(path, encoding="utf-8"))

LABEL = {"passed": "PASS", "failed": "FAIL", "timedOut": "FAIL", "interrupted": "N/T", "skipped": "SKIP"}
ANSI = re.compile(r"\x1b\[[0-9;]*m")


def walk(suite):
    for s in suite.get("suites", []):
        yield from walk(s)
    for spec in suite.get("specs", []):
        for t in spec["tests"]:
            yield spec, t


rows = []
for top in data["suites"]:
    for spec, t in walk(top):
        m = re.match(r"TC-(\d+):", spec["title"])
        if not m:
            continue
        res = t["results"][-1] if t["results"] else {}
        status = LABEL.get(res.get("status", "skipped"), res.get("status"))
        notes = [a for a in t.get("annotations", []) + res.get("annotations", [])]
        reason = next((a.get("description", "") for a in notes if a["type"] == "skip"), "")
        meas = [a.get("description", "") for a in notes if a["type"] == "measurement"]
        errs = []
        for e in res.get("errors", []):
            msg = ANSI.sub("", e.get("message", ""))
            errs += [ln.strip() for ln in msg.splitlines() if ln.strip() and not ln.strip().startswith(("at ", "Call log", "- ", "|"))][:3]
        rows.append((int(m.group(1)), t["projectName"], status, reason, errs, meas))

stats = data.get("stats", {})
print(f"run {stats.get('startTime', '?')} · {stats.get('duration', 0) / 60000:.1f} min · expected {stats.get('expected')} · unexpected {stats.get('unexpected')} · skipped {stats.get('skipped')}")
for no, proj, status, reason, errs, meas in sorted(rows):
    if only and proj not in only:
        continue
    if status == "PASS" and not meas:
        continue
    print(f"TC-{no:<3} {proj:12} {status:5} {reason}")
    for e in errs[:6]:
        print(f"      ! {e[:200]}")
    for x in meas:
        print(f"      ~ {x[:300]}")
counts = {}
for _, proj, status, *_ in rows:
    counts.setdefault(proj, {}).setdefault(status, 0)
    counts[proj][status] += 1
for p, c in counts.items():
    print(p, c)
