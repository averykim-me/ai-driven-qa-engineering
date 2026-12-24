# Compares the CLI agent's verdicts with the Playwright results of the TC sheet (RC, PC Chrome = column H).
# Writes ../07_agent-tc-run.md. Mismatches are listed for the QA owner to judge; this script decides nothing.
#   python -I agent_compare.py [rc]
import json, re, sys
from collections import Counter
from openpyxl import load_workbook

ENV = sys.argv[1] if len(sys.argv) > 1 else "rc"
R = json.load(open(f"agent-cli/{ENV}/results.json", encoding="utf-8"))
ws = load_workbook("../TC_Web_Toolshop_M1.xlsx")["TC"]
PW = {}
for r in range(14, ws.max_row + 1):
    no = ws.cell(row=r, column=1).value
    if isinstance(no, int):
        PW[no] = dict(area=f"{ws.cell(row=r, column=2).value} · {ws.cell(row=r, column=4).value}",
                      pw=ws.cell(row=r, column=8).value, jira=ws.cell(row=r, column=12).value or "")
if ENV == "live":
    def walk(suite):
        for x in suite.get("suites", []): yield from walk(x)
        for spec in suite.get("specs", []):
            for t in spec["tests"]: yield spec, t
    ST = {"passed": "PASS", "failed": "FAIL", "timedOut": "FAIL", "skipped": "N/A"}
    for f in ["full-run_20261212.json", "rerun_20261212.json", "rerun2_20261212.json"]:
        for top in json.load(open(f, encoding="utf-8"))["suites"]:
            for spec, t in walk(top):
                m = re.match(r"TC-(\d+):", spec["title"])
                if m and t["projectName"] == "live-chrome" and t["results"] and int(m.group(1)) in PW:
                    PW[int(m.group(1))]["pw"] = ST.get(t["results"][-1]["status"], t["results"][-1]["status"])
DEC = {k: v for k, v in json.load(open("agent_decisions.json", encoding="utf-8")).items() if k.startswith(ENV + ":")}
AG = {"PASS": "PASS", "FAIL": "FAIL", "BLOCKED": "BLOCK"}
rows, conf = [], Counter()
for no in sorted(int(k) for k in R):
    a, p = R[str(no)], PW[no]
    ag = AG[a["verdict"]]
    match = "✅" if ag == p["pw"] else ("—" if p["pw"] in ("N/A", "N/T", None) else "❌")
    conf[(p["pw"], ag)] += 1
    cell = lambda s: (s or "").replace("|", "/").replace("\n", " ")
    rows.append(f"| {no} | {p['area']} | {p['pw']} | {ag} | {match} | {cell(a['actual'])} | {a['turns']} | {a['seconds']} |")

n = len(rows)
judged = [(p, a) for (p, a), c in conf.items() for _ in range(c) if p in ("PASS", "FAIL", "BLOCK")]
agree = sum(1 for p, a in judged if p == a)
tot = lambda k: sum((R[x][k] or 0) for x in R)
cost = tot("cost_usd_estimate")
mism = [int(k) for k in R if AG[R[k]["verdict"]] != PW[int(k)]["pw"] and PW[int(k)]["pw"] in ("PASS", "FAIL", "BLOCK")]
lab = ["PASS", "FAIL", "BLOCK"]
matrix = "\n".join(f"| **{p}** | " + " | ".join(str(conf[(p, a)]) for a in lab) + " |" for p in lab + ["N/A"])

md = f"""# Agent TC run — RC, PC Chrome (Claude Code CLI, no API key)

> Same TCs as the Playwright run, executed by an LLM agent that reads the page and acts like a manual tester.
> Runner: `skills/automation/tests/agent-cli/run-tc.mjs` — one `claude -p` per TC, own system prompt, the Playwright MCP browser tools only (no files, no shell), no selectors given.
> Guards: a hook allows only the published password, once per TC, for the shared account; an init script blocks contact / order / payment / sign-up requests. TC 27–31 (contact send) were not given to the agent.
> Model `{R[next(iter(R))]['model']}` through a subscription login. Cost figures are the CLI's own estimates, not a bill.
> **Mismatches below are observations for the QA owner to classify** (agent error / script error / both right, different reading of the step). This table changes no result in the TC sheet.

## Summary

| | |
|---|---|
| TCs run by the agent | {n} |
| Same verdict as Playwright | **{agree} / {len(judged)}** ({agree / len(judged) * 100:.1f}%) — TCs where Playwright has PASS / FAIL / BLOCK |
| Mismatches to classify | {len(mism)}: TC {', '.join(map(str, sorted(mism))) or '-'} |
| Agent BLOCKED | {sum(1 for x in R.values() if x['verdict'] == 'BLOCKED')} |
| Harness errors (no verdict line, crash, timeout) | {sum(1 for x in R.values() if x['harness_error'])} |
| Turns / wall time | {tot('turns')} turns · {tot('seconds') / 60:.0f} min (sequential) |
| Estimated cost | ${cost:.2f} (≈ ${cost / n:.2f} per TC) |

Rows = Playwright (sheet, column PC Chrome), columns = agent:

| Playwright ↓ / Agent → | PASS | FAIL | BLOCK |
|---|---:|---:|---:|
{matrix}

## Per TC

| TC | Area | Playwright | Agent | Same | Agent observed | Turns | Sec |
|---|---|---|---|:-:|---|---:|---:|
""" + "\n".join(rows) + """

Transcripts: `_build/agent-cli/""" + ENV + """/TC-<n>.jsonl` (every tool call and page snapshot the agent saw; account data such as session ids and plan limits was removed, ids were renumbered).
"""
# mismatch analysis
mrows = []
for no in sorted(mism):
    d = DEC.get(f"{ENV}:{no}")
    a = R[str(no)]
    mrows.append(f"| {no} | {PW[no]['area']} | {PW[no]['pw']} | {AG[a['verdict']]} | {d['class'] if d else '**to classify**'} | {d['note'].replace('|', '/') if d else ''} |")
cls = Counter(DEC[f"{ENV}:{n}"]["class"] if f"{ENV}:{n}" in DEC else "to classify" for n in mism)
md = md.replace("## Per TC", "## Mismatch analysis\n\nClass decided by the QA owner (`_build/agent_decisions.json`). " +
    " · ".join(f"{k} {v}" for k, v in cls.items()) + "\n\n| TC | Area | Playwright | Agent | QA class | Note |\n|---|---|---|---|---|---|\n" +
    "\n".join(mrows) + "\n\n## Per TC", 1)
out = "../07_agent-tc-run.md" if ENV == "rc" else f"../07_agent-tc-run_{ENV}.md"
if ENV == "live":
    md = md.replace("RC, PC Chrome", "LIVE, PC Chrome").replace("Playwright results of the TC sheet", "Playwright live-chrome results").replace("(sheet, column PC Chrome)", "(live-chrome project of the same Playwright run)")
open(out, "w", encoding="utf-8").write(md)
print(f"agree {agree}/{len(judged)}  mismatches {sorted(mism)}  cost ${cost:.2f}")
