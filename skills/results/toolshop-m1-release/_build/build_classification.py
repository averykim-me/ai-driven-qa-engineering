# Step 5 draft: risk classification of every open item, for the QA owner to decide.
# Writes ../06_risk-classification.xlsx (decision columns with drop-downs) and ../06_risk-classification.md.
# Run from _build:  python -I build_classification.py
import json
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

CLASSES = [
    "Risk — decision needed",
    "Risk — record only",
    "Not in QA scope — leave as is",
    "Not a defect (intended / common behaviour)",
    "Expected-value change (not a real FAIL)",
    "Fixed",
    "Out of scope (other product)",
]
SEVS = ["Critical", "Major", "Minor", "Trivial", "—"]

T = {t["id"]: t for t in json.load(open("defects.json", encoding="utf-8"))}
EXISTING = {"13", "14", "15", "32", "33", "34"}
D, R = CLASSES[0], CLASSES[1]

# id -> (proposed class, reason, point to decide)
WHY = {
 "01": (D, "Severity 1 candidate: on mobile the search / sort flow fails at its first step. Browsing and product detail still work.", "Keep Critical, or Major because browsing works? A Critical needs a named decider before any Go."),
 "02": (D, "Only quantity 1 can be added from the detail page (typing a number still works).", ""),
 "03": (D, "Every cart line shows $00.00; the total is right. Wrong amounts on screen before payment.", "ET proposed Critical; Major by our scale (not a first-step failure)."),
 "04": (D, "Every add shows an error although it worked; users may add twice or leave.", ""),
 "05": (D, "No field messages on login; valid login works (TC 24).", ""),
 "06": (D, "Search result pattern consistent with SQL injection; not proven (non-destructive check only).", "Ask the developer to confirm before release; Major or higher if confirmed."),
 "07": (R, "Sort order reversed; products can still be found.", ""),
 "08": (R, "Contact form can never be sent. Minor by the area rule.", "Raise to Major? It blocks the whole contact function."),
 "09": (R, "Search 2.5 s on WebKit, +27 % vs LIVE on Chrome. Single-user measurement.", ""),
 "10": (R, "Layout shift several times LIVE on Android emulation.", ""),
 "11": (R, "Text only.", ""),
 "12": (R, "Text in a list.", ""),
 "13": (R, "Existing on LIVE (Chromium); not introduced by this RC.", "Record only, or report to the LIVE owner?"),
 "14": (R, "Existing on LIVE; server configuration.", "Major, but existing: record only, or a release condition?"),
 "15": (R, "Existing on LIVE (Chromium).", ""),
 "16": (D, "Re-adding a product is silently lost.", ""),
 "17": (D, "Cart total one cent short for some carts: the charged amount would be wrong.", "ET proposed Critical; Major by our scale."),
 "18": (D, "Quantity 0 lines stay in the cart; with TSBUG-21 they cannot be removed.", ""),
 "19": (D, "Orders above 10 are impossible, no message.", ""),
 "20": (R, "Unusual input, silently rounded down.", ""),
 "21": (D, "Cart lines cannot be removed.", ""),
 "22": (R, "Broken logo image.", ""),
 "23": (R, "Text errors.", ""),
 "24": (D, "No guest checkout on RC; LIVE offers it. ET marked it a spec question.", "Is guest checkout required for M1? If it was removed on purpose → Expected-value change."),
 "25": (D, "Payment fields wrong for every method. Re-checked 2026-12-12 after login: reproduced.", ""),
 "26": (D, "Invalid bank data enables the final Confirm. Re-checked 2026-12-12: reproduced.", ""),
 "27": (D, "An error option is a selectable payment method with Confirm enabled. Re-checked 2026-12-12: reproduced.", ""),
 "28": (R, "Wrong menu text after login. Re-checked 2026-12-12: reproduced.", ""),
 "29": (R, "Empty alert and unlabelled button. Re-checked 2026-12-12: reproduced.", ""),
 "30": (R, "Cart cannot be reopened during Payment. Re-checked 2026-12-12: reproduced.", ""),
 "31": (R, "Billing fields not validated. ET marked it a spec question. Re-checked 2026-12-12: reproduced.", "Spec question: is per-country validation required on RC?"),
 "32": (R, "Existing on LIVE; corrects itself on reload.", ""),
 "33": (R, "Existing on LIVE; console only.", ""),
 "34": (R, "Existing on LIVE.", ""),
}

rows = []
for tid in sorted(T):
    t = T[tid]
    cls, why, ask = WHY[tid]
    rows.append(dict(item=f"TSBUG-{tid}", kind="Defect" + (" (existing on LIVE)" if tid in EXISTING else " (RC)"),
                     title=t["title"], sev=t["sev"], pri=t["pri"], cls=cls, why=why, ask=ask,
                     src="TC run" if int(tid) < 16 else "ET 2026-12-09"))

OTHER = [
 ("OBS-01", "Observation", "TC 39: http:// is not redirected to https:// on LIVE (RC redirects)", "—", "—", CLASSES[2],
  "LIVE-only behaviour; this RC is correct.", "Pass on to the LIVE owner?", "TC run"),
 ("OBS-02", "Observation", "RC on small screens shows only Previous / Next instead of page numbers (TC 2 passes via Next)", "—", "—", R,
  "Not in the user stories and differs from LIVE: treated as a regression, no document says it changed. Navigation still works.", "Trivial? Confirm with the PO if a mobile layout change was planned.", "TC run"),
 ("SQ-01", "Spec question", "Cart delete button has no accessible name (ET-TS-01-02)", "—", "—", R,
  "Not in the user stories; LIVE behaves the same, so neither decides.", "PO to confirm: is accessibility in scope for M1?", "ET 2026-12-09"),
 ("SQ-02", "Spec question", "Eco-Friendly Discount rule (5 % of the whole subtotal, threshold unclear) is not in the story (ET-TS-01-03)", "—", "—", R,
  "Not in the user stories; LIVE behaves the same (amounts correct to the cent). The rule is undocumented.", "PO to confirm and document the rule.", "ET 2026-12-09"),
 ("SQ-03", "Spec question", "Billing Street of spaces is accepted (ET-TS-02-01)", "—", "—", R, "Not in the user stories; LIVE behaves the same.", "PO to confirm: should it be rejected?", "ET 2026-12-09"),
 ("SQ-04", "Spec question", "Credit Card with all fields empty enables Check payment (ET-TS-02-03)", "—", "—", R, "Not in the user stories; LIVE behaves the same; other methods disable the button.", "PO to confirm: intended?", "ET 2026-12-09"),
 ("SQ-05", "Spec question", "Empty or 300-character Street disables Proceed without a message (ET-TS-02-05)", "—", "—", R, "Not in the user stories; LIVE behaves the same.", "PO to confirm: should a message appear?", "ET 2026-12-09"),
 ("UNV-01", "Not verified", "Mac Safari column ran on Playwright WebKit under Windows, not on a MacBook", "—", "—", R,
  "The sheet legend says MacBook; real Safari may differ.", "Re-run on a Mac before sign-off, or record as a limit?", "TC run"),
 ("UNV-02", "Not verified", "Android / iOS columns are emulation only; no real device", "—", "—", R, "Touch, real browsers and performance on devices not covered.", "", "TC run"),
 ("UNV-03", "Not verified", "Payment steps after login (TSBUG-25–31): re-checked on 2026-12-12 — reproduced (item closed)", "—", "—", R,
  "Re-checked with the shared account (one login approved, two used).", "", "ET 2026-12-09"),
 ("UNV-04", "Not verified", "Steps after Check payment / Confirm (order creation) never executed", "—", "—", R,
  "Would leave an order on the public demo (guardrail).", "", "ET 2026-12-09"),
 ("UNV-05", "Not verified", "Layout shift (CLS) not measured on WebKit (Safari, iOS)", "—", "—", R, "The browser does not report CLS.", "", "TC run"),
 ("UNV-06", "Not verified", "Performance is single-user from one network; no load or stress test", "—", "—", R, "Load testing a public demo is not allowed.", "", "TC run"),
]
for o in OTHER:
    rows.append(dict(zip(["item", "kind", "title", "sev", "pri", "cls", "why", "ask", "src"], o)))

# ---- xlsx
wb = Workbook(); ws = wb.active; ws.title = "Classification"
ws["A1"] = "Toolshop M1 release — risk classification (step 5)"; ws["A1"].font = Font(bold=True, size=13)
ws["A2"] = ("Draft 2026-12-12. Columns F–H are proposals. The QA owner fills I–L: classification, confirmed severity, decider (for Risk — decision needed), note. "
            "Nothing becomes a risk in the report until column I is filled.")
ws["A3"] = "Classes: " + " / ".join(CLASSES)
for c in ("A2", "A3"):
    ws[c].alignment = Alignment(wrap_text=True, vertical="top")
ws.merge_cells("A2:L2"); ws.merge_cells("A3:L3"); ws.row_dimensions[2].height = 32; ws.row_dimensions[3].height = 32
HDR = ["Item", "Type", "Title", "Source", "Proposed severity", "Priority (proposal)", "Proposed class", "Reason / point to decide",
       "QA decision: class", "QA decision: severity", "Decider", "QA note"]
H = 5
for i, h in enumerate(HDR, 1):
    c = ws.cell(row=H, column=i, value=h); c.font = Font(bold=True, color="FFFFFF")
    c.fill = PatternFill("solid", fgColor="1F4E78" if i <= 8 else "C55A11"); c.alignment = Alignment(wrap_text=True, vertical="center")
thin = Side(style="thin", color="BFBFBF")
for r, row in enumerate(rows, H + 1):
    reason = row["why"] + (f"\n▶ {row['ask']}" if row["ask"] else "")
    vals = [row["item"], row["kind"], row["title"], row["src"], row["sev"], row["pri"], row["cls"], reason, "", "", "", ""]
    for i, v in enumerate(vals, 1):
        c = ws.cell(row=r, column=i, value=v); c.alignment = Alignment(wrap_text=True, vertical="top"); c.border = Border(top=thin, bottom=thin, left=thin, right=thin)
        if i >= 9: c.fill = PatternFill("solid", fgColor="FFF2CC")
    if row["sev"] == "Critical": ws.cell(row=r, column=5).font = Font(bold=True, color="C00000")
last = H + len(rows)
dv1 = DataValidation(type="list", formula1='"' + ",".join(CLASSES) + '"', allow_blank=True)
dv2 = DataValidation(type="list", formula1='"' + ",".join(SEVS) + '"', allow_blank=True)
ws.add_data_validation(dv1); ws.add_data_validation(dv2)
dv1.add(f"I{H+1}:I{last}"); dv2.add(f"J{H+1}:J{last}")
for col, w in zip("ABCDEFGHIJKL", [10, 15, 48, 12, 11, 10, 24, 52, 26, 12, 12, 30]):
    ws.column_dimensions[col].width = w
ws.freeze_panes = f"D{H+1}"; ws.auto_filter.ref = f"A{H}:L{last}"
import sys, os
if "--xlsx" in sys.argv or not os.path.exists("../06_risk-classification.xlsx"):
    wb.save("../06_risk-classification.xlsx")  # never overwrite the QA owner's decisions by default
else:
    print("xlsx exists: kept (pass --xlsx to overwrite); md only")

# ---- md
def tbl(sel):
    out = ["| Item | Title | Sev. | Pri. | Proposed class | Reason / point to decide |", "|---|---|---|---|---|---|"]
    for r in rows:
        if sel(r):
            ask = f" **▶ {r['ask']}**" if r["ask"] else ""
            out.append(f"| {r['item']} | {r['title']} | {r['sev']} | {r['pri']} | {r['cls']} | {r['why']}{ask} |")
    return "\n".join(out)
from collections import Counter
cnt = Counter(r["cls"] for r in rows)
md = f"""# Risk classification — Toolshop M1 release (step 5, draft)

> Draft 2026-12-12 for the QA owner. **Every class below is a proposal.** The decision is made in `06_risk-classification.xlsx` (columns I–L, drop-downs);
> only decided items go into the QA completion report. Classes follow step 5 of the QA completion-report procedure.

## Summary of the proposal

| Proposed class | Items |
|---|---:|
""" + "\n".join(f"| {c} | {cnt[c]} |" for c in CLASSES if cnt[c]) + f"""
| **Total** | **{len(rows)}** |

- **Severity 1 (Critical): TSBUG-01.** A decider must be named before any Go (step 5 rule).
- No item is "Fixed": the targets are third-party demos.
- **Basis for the classes:** the user story AC first (`input/specs/Toolshop_USER_STORIES.md`); where no AC covers it, LIVE behaviour (a difference from LIVE is a regression unless a document says it changed); where LIVE behaves the same, the item stays a risk with a question for the PO. "Expected-value change" only with a document (spec change, ticket, confirmation).
- With the proposal as it stands, the sign-off criteria give **Red** (pass rate 34.9 % < 85 %, open Critical 1 and Major 14 on RC).

## Points that need the QA owner most

1. **TSBUG-01** — keep Critical? Name the decider.
3. **TSBUG-24** — is guest checkout required for M1? If removed on purpose → expected-value change.
4. **TSBUG-08** — raise to Major (whole contact function blocked)?
5. **TSBUG-06** — ask the developer to confirm the injection pattern.
6. **UNV-01** — re-run the Mac Safari column on a real Mac before sign-off, or record it as a limit?

## Defects found on the RC

{tbl(lambda r: r['kind'] == 'Defect (RC)')}

## Existing on LIVE

{tbl(lambda r: r['kind'] == 'Defect (existing on LIVE)')}

## Observations and spec questions

{tbl(lambda r: r['kind'] in ('Observation', 'Spec question'))}

## Not verified

{tbl(lambda r: r['kind'] == 'Not verified')}
"""
open("../06_risk-classification.md", "w", encoding="utf-8").write(md)
print(len(rows), "items", dict(cnt))
