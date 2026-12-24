# QA sign-off criteria — Toolshop M1 release

> Drafted by AI, decided 2026-12-11 by the QA owner (avery). For this case these criteria replace the experiment exit criteria in QA Plan §4.2.
> Status names follow the RAG convention (Red / Amber / Green) used in project status reporting.

## Sign-off status

| Status | Meaning | TC completion | Pass rate | Open issues | Performance · security · other concerns |
|---|---|---|---|---|---|
| 🟢 **Green — Full sign-off** | Highest level. Release as planned | 100% | **≥ 95%** | **0 open Major or higher**; some open Minor allowed | None, or resolved |
| 🟠 **Amber — Conditional sign-off** | Middle level. Release with agreed follow-up actions | 100% | **≥ 85%** | Some open Major; post-release plan agreed with the related teams | Some concerns, but not enough to block the release; post-release plan agreed |
| 🔴 **Red — Sign-off with known issues** | Lowest level. Quality is low; release only because the schedule accepts the quality risk | 100% | **< 85%** | Many open Major or higher; agreed as **Known issues**, fixed quickly after release | Many concerns |

Each row needs all its conditions. If the conditions point to different statuses, the lowest one applies.

## How the numbers are counted

- **TC completion** = filled cells / all cells, where a filled cell is any of PASS · FAIL · BLOCK · N/T · N/A (decided 2026-12-11). In the `tc_xlsx_results.py` output this is "every cell except blank", so 100% means **0 blank cells**. Counted with the script, never by hand.
  - **N/T** is allowed only with a specific written reason in the QA comment (e.g. a policy or an environment that cannot be provided). The premise is that **nothing was simply left unchecked**: a cell that was not looked at stays blank and blocks sign-off.
  - **N/A** is set at design time when a check does not apply to an environment (e.g. server-side security checks run once on PC Chrome).
  - The script's own "execution rate" (PASS + FAIL + BLOCK) is reported next to it for reference.
- **Pass rate** = PASS / (PASS + FAIL), per TC row (one FAIL in any environment → the row is FAIL). The per-environment cell counts are reported next to it for reference.
- **Open issues** = our defect tickets (`TSBUG-nn`) by severity (below). "Major or higher" includes Critical. Nothing in this case can be fixed (third-party demo), so every confirmed defect stays open.
- **Performance and security** are part of the TC sheet (1 Depth `Performance` · `Security`, added 2026-12-11), so "concerns" in the table means their FAILs and the risks raised from them. Limits that stay: no load or stress tests and no active security scanning on the hosted site; the report states these as not covered.
- The RC (`with-bugs`) is what is signed off. The LIVE (`normal`) run is reported as a baseline check only.

## Severity (decided 2026-12-11)

| Severity | Definition | Toolshop examples |
|---|---|---|
| **Critical** | The user cannot get past the **first step** of a main flow | Home or the product list does not load · Add to cart never works · the login page cannot be opened |
| **Major** | A functional issue in an **important area**: checkout and payment, cart quantities and amounts, login and account, and security weaknesses | Cart line price or total is wrong · payment step accepts invalid data · a security check fails |
| **Minor** | A functional issue in **any other area** | Sorting or search returns a wrong order or list · a validation message is missing on the contact form |
| **Trivial** | **UI or text only**, function works | Menu label typo · misaligned layout · wrong wording |

- Pick the highest severity that fits. A UI issue that blocks a step (e.g. a button hidden off-screen) is rated by its effect, not as Trivial.
- Performance FAILs are Minor by default and Major when the slow page is in an important area.

## Decided points

- **TC 24 (shared-account login, was core TC 12)** — run (decided 2026-12-11): the published password only, one attempt per environment, no retry. After the first failure the remaining environments are N/T with that reason, so the shared account cannot lock.
