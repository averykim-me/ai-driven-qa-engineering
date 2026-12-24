# QA Test Planner Skill

> **Public edition (2026-12-24).** A Claude Code skill that turns specs into a QA plan. Translated into English; product- and tool-specific examples were replaced with generic ones.
> `output/qa-plan/QA_Plan_PublicSample_20261209.md` was written on 2026-12-09 with the earlier internal version of this skill.

# Instructions for writing a QA plan (for Claude)

## Settings (edit once for your environment)

| Item | Default | Description |
|---|---|---|
| Spec folder | `input/specs/` | Where the specs are read from |
| Output folder | `output/qa-plan/` | Where the QA plan is saved |

Paths are relative to the project root.

## Step 1. Read the specs

Before writing the plan, read the specs in the **spec folder**.

- There may be one file or several. List every file in the folder with Glob, then read each one with the Read tool.
- Supported formats: `.md`, `.txt`, `.pdf`, `.docx`, and similar.

> If there is no spec file or the folder cannot be read, ask the user for the path or the content first.

## Step 2. Analyse the specs

Extract the following items:

| Item to extract | Where it goes in the QA plan |
|-----------|------------------|
| Overview, background and purpose of the service or feature | §1 Project overview |
| New and changed features, with detailed specs | §2 Test targets and focus |
| What this release leaves out | §3 Out of scope |
| Development schedule and planned release date | §5 Schedule |
| Non-functional requirements (performance, security, usability) | §6 Test types and strategy |
| Stakeholders (planning, development, operations) | §9 R&R |

## Step 3. Write and save the QA plan

- Fill in the `[bracketed]` items of the template below from the specs.
- Mark anything the specs do not state as `[Unconfirmed — check the spec]`. Do not guess.
- Choose the **full version** or the **short version** according to the size of the project.
- Save the result as a Markdown file. Create the folder if it does not exist:

```
output/qa-plan/QA_Plan_[ProjectName]_[YYYYMMDD].md
```

## Step 4. Estimate the QA effort

- Estimate the QA duration for **one person working 8 hours a day** on the RC environment.
- Everything must be checked on four environments: PC (Safari, Chrome) and mobile (Android, iOS).

## Step 5. Open the result

After saving, open the file in VS Code:

```bash
code "output/qa-plan/QA_Plan_[ProjectName]_[YYYYMMDD].md"
```

---

# QA Plan Template
> Based on ISTQB CTAL-TA v3.1.2 · CTAL-TM v2012 · ISO 25010
> A reusable QA plan template. `[Bracketed]` items must be filled in for each project.
> Choose the **full version** (large releases) or the **short version** (sustaining releases).
> There is no section 10; the numbering is kept so that existing plans still match.

---

# Which version to use

| | Full version | Short version |
|------|----------|----------|
| **Use for** | New launches, major redesigns, formal phase releases | Routine sustaining releases, small patches |
| **Length** | All sections | Core sections only |
| **Review** | Stakeholder approval required | Review by the person in charge |

---

# 🟦 Full version (new launch / major redesign)

---

## 1. Project overview

| Item | Content |
|------|------|
| **Project name** | [Project or service name] |
| **Release version** | [v0.0.0] |
| **Document date** | [YYYY.MM.DD] |
| **Author** | [Name] |
| **Last update** | [YYYY.MM.DD] |
| **Service URL** | [URL under test] |

---

## 2. Test targets and focus

### 2.1 Targets

- **System / component**: [Name and version — e.g. Web shop v1.0.0]
- **Environment URL**: [Staging / beta URL]

### 2.2 Focus

> Be specific for each area.

**Common**
- [ ] [Common check 1 — e.g. basic behaviour of everything in this phase]
- [ ] [Common check 2]

**[Feature area A — e.g. Product list and search]**
- [ ] [Check 1]
- [ ] [Check 2]

**[Feature area B — e.g. Cart and checkout]**
- [ ] [Check 1]
- [ ] [Check 2]

**[Feature area C — e.g. Admin]**
- [ ] [Check 1]
- [ ] [Check 2]

---

## 3. Out of scope

| Excluded item | Reason | Note |
|-----------|-----------|------|
| [Feature / module] | [Reason — e.g. separate schedule, outside this phase] | [Owner or separate plan] |
| [Item 2] | [Reason] | |

---

## 4. Entry and exit (sign-off) criteria

### 4.1 Entry criteria

- [ ] Development of [system / build] finished and the test build shared
- [ ] Sanity test pass rate of **[X]% or higher**
- [ ] Requested test environment and data ready
- [ ] [Other entry conditions]

### 4.2 Exit (sign-off) criteria

> Define them so that they can be measured.

| Criterion | Target | Note |
|-----------|--------|------|
| Test case execution rate | **100%** | |
| Test case pass rate | **[95]% or higher** | |
| Open bugs of Major severity or higher | **0** | |
| Issues of Minor severity or lower | Follow-up schedule after release agreed | |
| Performance / security issues | None, or all resolved | |

### 4.3 Suspension and resumption criteria

| | Criteria |
|------|------|
| **Suspend** | [e.g. [X] or more Critical bugs / build too unstable to test] |
| **Resume** | [e.g. cause fixed and a new build shared] |

---

## 5. Schedule

| Phase | Period | Note |
|------|------|------|
| **Preparation** | [YYYY.MM.DD (day) – YYYY.MM.DD (day)] | Write TCs, set up environments |
| **Beta test** | [YYYY.MM.DD (day) – YYYY.MM.DD (day)] | Staging environment |
| **Real test** | [YYYY.MM.DD (day) – YYYY.MM.DD (day)] | Production-like environment |
| **Sign-off** | [YYYY.MM.DD (day)] | |
| **Planned release** | [YYYY.MM.DD (day)] | |

---

## 6. Test types and strategy

| Test type | Applied | Tool / method | Note |
|-------------|:---------:|-----------|------|
| **Functional** | ✅ | [Tool or manual] | [Main checks] |
| **Compatibility** | ✅ / ❌ | [e.g. by iOS / Android version] | |
| **Reliability** | ✅ / ❌ | [e.g. data consistency] | |
| **Usability** | ✅ / ❌ | [Based on main scenarios] | |
| **Performance (front end)** | ✅ / ❌ | [e.g. Lighthouse, WebPageTest] | |
| **Performance (server)** | ✅ / ❌ | [e.g. k6, JMeter] | N/A reason: [reason] |
| **Resource usage** | ✅ / ❌ | [CPU / memory / network] | |
| **Security** | ✅ / ❌ | [Tool or method] | N/A reason: [e.g. done separately by the security team] |
| **Design review** | ✅ / ❌ | [Tool or method] | N/A reason: [e.g. done separately by the design team] |
| **Regression** | ✅ / ❌ | [Scope: full / selective / automated] | |

### 6.1 Manual vs automation

| | Scope | Note |
|------|-----------|------|
| **Automated** | [e.g. regression, smoke, repeated cases] | ROI: [expected effort saved] |
| **Manual** | [e.g. exploratory, UX, items that need judgement] | |

---

## 7. Risk analysis

> Likelihood / impact: H (high) / M (medium) / L (low)

| Risk | Likelihood | Impact | Mitigation |
|-----------|:---------:|:------:|----------------------|
| [Risk 1] | H / M / L | H / M / L | [Mitigation] |
| [Risk 2] | H / M / L | H / M / L | [Mitigation] |
| [Risk 3] | H / M / L | H / M / L | [Mitigation] |

---

## 8. Test environment

### 8.1 Environments

| | Name | Details | Note |
|------|--------|-----------|------|
| **Beta / stage** | [Name] | [Server, DB, OS] | |
| **Real** | [Name] | [Server, DB, OS] | |

### 8.2 Device / OS compatibility (if applicable)

| Platform | Version | Device | Note |
|--------|------|------|------|
| iOS | [Versions] | [Devices] | |
| Android | [Versions] | [Devices] | |
| Browser | [Browsers / versions] | | |

### 8.3 Test data

- [ ] Test accounts and data ready
- [ ] Personal data anonymised
- [ ] Teardown of test data planned

---

## 9. R&R (roles and responsibilities)

| Role | Duty | Owner | Contact |
|------|-----------|--------|--------|
| Planning | [Duty] | [Name] | [Email / messenger] |
| Development | [Duty] | [Name] | |
| QA | [Duty] | [Name] | |
| Design | [Duty] | [Name] | |
| Security | [Duty] | [Name] | |
| PM | [Duty] | [Name] | |

---

## 11. Metrics and reporting

### 11.1 Metrics

| Category | Items | Frequency |
|-------------|------|-----------|
| **Project** | TC execution rate, pass / fail rate, progress against exit criteria | Daily |
| **Product** | Defect density, test coverage | Per phase |
| **Defects** | Found / fixed trend, clusters, MTTR | Daily |
| **Risks** | Share of mitigated / open / new risks | Per phase |

### 11.2 Reporting

| Report | Audience | Frequency | Format |
|-----------|------|------|------|
| Daily test status | Development, PM | Daily | Messenger / email |
| Phase report | All stakeholders | End of each phase | Document |
| Sign-off report | Management, PM | At sign-off | Document |

---

## 12. Other notes and requests

- If any work that may affect testing is planned during the QA period, tell the QA owner in advance.
- When you resolve an issue in the bug tracker, add a comment with **when it is applied (or the app / build version) and what it affects**.
- [Other requests]

---

# 🟩 Short version (routine sustaining release)

---

## 1. Project overview

| Item | Content |
|------|------|
| **Project name** | [Release name] |
| **Release version** | [v0.0.0] |
| **Planned release** | [YYYY.MM.DD] |
| **Author** | [Name] |

---

## 2. Test targets and focus

- **Target**: [Changed feature / module]
- **Summary of the change**: [Ticket link or short description]
- **Focus**:
  - [ ] [Key check 1]
  - [ ] [Key check 2]
  - [ ] Regression: [neighbouring features that may be affected]

---

## 3. Out of scope

- [Excluded item]: [reason]

---

## 4. Schedule

| Phase | Period |
|------|------|
| **Test execution** | [YYYY.MM.DD – YYYY.MM.DD] |
| **Sign-off / release** | [YYYY.MM.DD] |

---

## 5. Test environment

| | Environment | URL |
|------|------|-----|
| Stage | [Name] | [URL] |
| Real | [Name] | [URL] |

---

## 6. R&R

| Role | Owner |
|------|--------|
| Development | [Name] |
| QA | [Name] |

---

## 7. Bug tracker and test cases

| Item | Content |
|------|------|
| **Bug tracker** | [Ticket or project link] |
| **Test cases** | [Link to the TC sheet or tool] |

---

## 8. Sign-off criteria

- [ ] Changed features pass
- [ ] No problem in the regression area
- [ ] 0 open bugs of Major severity or higher
