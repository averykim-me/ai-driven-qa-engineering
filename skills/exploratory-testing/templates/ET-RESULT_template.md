# [App] Exploratory Testing Result — [charter range or topic]

<!--
How to use: copy to results/ET-RESULT_<SauceDemo|Toolshop|RealWorld>_<YYYYMMDD>.md and fill in.
Rules: ../ET-GUIDE_agent-exploratory-testing.md. Do not guess dates, ticket numbers or fix status: write "unknown".
Mark guessed causes with [INFERENCE]. Classifications and severities in this report are PROPOSALS until a human QA confirms them (section 4, "QA decision").
-->

- **Date**: YYYY-MM-DD
- **App / URLs**: [app] — baseline: [URL or account] · variant(s): [URLs or accounts]
- **Test basis**: `input/specs/[App]_USER_STORIES.md`
- **Charters**: `charters/ET-CHARTERS_[App].md` — [IDs run]
- **Executed by**: [agent: model + browser tool / human: role]
- **Environment**: [browser + engine + version] · viewport [w×h] (+ narrow [w×h] if used) · OS · locale · time zone
- **Rules kept**: guide §4 guardrails, §7 stop conditions
- **Previous result**: [file or "none"]

---

## 1. Summary

| Suggested classification | Count | of which Critical | Major | Minor | Trivial |
|---|---:|---:|---:|---:|---:|
| Defect candidate | | | | | |
| Spec question | | | | | |
| Environment | | | | | |
| Data | | | | | |
| **Total** | | | | | |

| Variant | Findings (all classes) | Of which not on baseline |
|---|---:|---:|
| [variant 1] | | |
| [variant 2] | | |

One- to three-line overall impression (e.g. where findings cluster, which areas looked solid). Confidence: High / Medium / Low.

## 2. Scope and rules kept

| Item | Content |
|---|---|
| In scope | [areas from the charters run] |
| Out of scope | [as in the charters, plus anything dropped this round] |
| Guardrails | All kept / exceptions: [what, why] |
| Actions stopped before | [e.g. "Toolshop final confirm", "contact form valid send"] |
| Data changes left on servers | [none / what, where — e.g. "cart emptied at end"] |
| Shared account used (Toolshop) | Not used / used for [charter], login OK / failed → stopped |
| Stop reasons | [time-box / budget / guardrail / site down] per session in §3 |

## 3. Charter progress

| Charter | Variant | Time-box (min) | Actual (min) | Status | Findings | Stop reason | Not explored |
|---|---|---:|---:|---|---:|---|---|
| ET-XX-01 | [baseline] | | | Done / Partial / Not run | | | |
| ET-XX-01 | [variant] | | | | | | |

Status: Done = time-box used and ideas covered · Partial = stopped early (give reason) · Not run.

## 4. Findings

| ID | Variant | Area / screen (URL) | Expected → actual (oracle) | Suggested class | Suggested severity | Evidence | QA decision |
|---|---|---|---|---|---|---|---|
| ET-XX-01-01 | [variant] (not on baseline) | [screen] `[URL]` | [expected] → [actual] ([AC-x.y / baseline / self-consistency / general]) | defect candidate | Major | `ET-XX-01-01_1.png`, `_1_baseline.png` | *(human QA: risk / not a defect / expected-value change / out of scope)* |

### ET-XX-01-01 — [one-line title]

| Field | Content |
|---|---|
| Variant | [where it happens; baseline result] |
| Area / screen | [screen], `[URL]` |
| Steps | 1. Fresh browser context, open [URL] 2. … 3. … |
| Expected | [quote AC or baseline value exactly] (oracle: [ ]) |
| Actual | [exact on-screen text in quotes, values] |
| Evidence | [screenshots] · console: [errors or none] · network: [failed requests or none] |
| Reproduced | [yes ×n / once only] |
| Suggested classification · severity | [ ] · [ ] |
| Notes | [related findings, [INFERENCE] cause] |

*(repeat per finding)*

## 5. Notes per charter

### ET-XX-01 [charter name]
- **Path taken**: [short, time-ordered]
- **Looked solid**: [ideas tried with no finding — so the reader knows they were covered]
- **Findings**: [IDs]
- **Not explored**: [ideas, reason]
- **Confidence**: High / Medium / Low

*(repeat per charter)*

## 6. Suggestions for next sessions

| Proposed charter / idea | Reason (finding cluster, gap, new risk) | Variant(s) | Suggested time-box |
|---|---|---|---:|
| | | | |

---

## Ad-hoc variant (short form)

Use for unchartered sessions (guide §2). File: `results/AH-RESULT_<app>_<YYYYMMDD>_<topic>.md`.

- **Date** · **App / variant / baseline** · **Executed by** · **Environment**
- **Question / trigger**: [what prompted the session, e.g. "reproduce ET-TS-01-02 on a narrow viewport"]
- **Time spent**: [min] (limit 10–20) · **Stop reason**: [ ]
- **Guardrails**: kept / exceptions · **Data left on server**: [none / what]

| ID | Variant | Area / screen (URL) | Expected → actual (oracle) | Steps | Evidence | Suggested class · severity | QA decision |
|---|---|---|---|---|---|---|---|
| AH-XX-YYYYMMDD-01 | | | | | | | |

- **What was tried with no finding**: [ ]
- **Follow-up**: [new charter proposal / none]
