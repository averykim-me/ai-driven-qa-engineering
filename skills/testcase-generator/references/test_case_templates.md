# Test Case Templates

---

## App template

### CSV header block (rows 1–7)
```
,,,,,,,,,,,,,,
,,,,,,,,,,,,,,
,,,,,,,Milestone,<MILESTONE_NAME>,,Estimate (Test time),,Total T.C,<TOTAL_COUNT>
,,,,,,,,,,,PASS,0,,
,,,,,,,,,,,FAIL,0,,
,,,,,,,,,,,N/A,0,,
,,,,,,,,,,,N/T,0,,
```

### App column header (row 8)
```
TC-ID,Feature,Priority,Release,Milestone,1 Depth,2 Depth,3 Depth,Pre-condition,Test Step,Expect result,Tester Name,Tester Name,Test Result,QA comment,Jira Link
```

### App TC data format (from row 9)
```
<TC-ID>,<Feature>,<Priority>,<Release>,<Milestone>,<1 Depth>,<2 Depth>,<3 Depth>,<Pre-condition>,<Test Step>,<Expect result>,,,,,
```

### App column definitions

| Column | Description | Example |
|---|---|---|
| TC-ID | `<project code>-<type>-<number>` | TC-Regression-001 / TC-Common-001 |
| Feature | Feature type | Common / Content |
| Priority | Priority (number, empty by default) | |
| Release | Release version (empty by default) | |
| Milestone | Milestone | M1 / Regression |
| 1 Depth | Top level: screen / area | Title screen, main screen, settings, content name |
| 2 Depth | Middle level: feature / element | Login, change language, notifications, UI layout |
| 3 Depth | Lowest level: condition / scenario | Social login, iOS only, normal case, button check |
| Pre-condition | Written only in exceptions, empty by default | The login / sign-up window is open |
| Test Step | Numbered actions | 1. Select the [Continue with Google] button |
| Expect result | Specific, with the position | The Google login window opens. - in the centre of the screen |
| Tester Name | Empty (filled in by the tester) | |
| Test Result | Empty (filled in by QA) | |
| QA comment | Empty | |
| Jira Link | Empty | |

### Pre-condition criteria (app)
- **Empty by default**
- Write one only when the TC needs:
  - a screen or window to be open (e.g. the login / sign-up window is open)
  - a device condition (e.g. an Android test device / iOS only)
  - an account state (e.g. logged in / not logged in)
  - a data or patch condition (e.g. the new patch is not installed)
  - a setting (e.g. the device language is English)
  - a step done beforehand (e.g. all required fields are filled in)

### Expect Result criteria (app)
- Include the position in the UI: `- at the 11 o'clock position`, `- in the centre of the title screen`
- Put additional checks below, each starting with `-`
- ❌ `Displayed correctly` → ✅ `The settings button is shown. - at the 11 o'clock position`
- ❌ `Can log in` → ✅ `An existing account can log in with Google`
- ❌ `Screen changes` → ✅ `The Google login window opens. - moves to the web`

### App TC example

```csv
,,,,,,,,,,,,,,
,,,,,,,,,,,,,,
,,,,,,,Milestone,Regression,,Estimate (Test time),,Total T.C,3
,,,,,,,,,,,PASS,0,,
,,,,,,,,,,,FAIL,0,,
,,,,,,,,,,,N/A,0,,
,,,,,,,,,,,N/T,0,,
TC-ID,Feature,Priority,Release,Milestone,1 Depth,2 Depth,3 Depth,Pre-condition,Test Step,Expect result,Tester Name,Tester Name,Test Result,QA comment,Jira Link
TC-Regression-001,Common,1,1.0,Regression,App launch,Launch,,,"1. Launch the app
2. Check the opening screens and sound","1. The company logo screen is shown
2. The app logo screen is shown
3. The title screen opens afterwards",,,,,
TC-Regression-007,Common,1,1.0,Regression,Title screen,Settings,Button check,,"1. Check that the settings button is shown at the top","The settings button is shown.
 - at the 11 o'clock position",,,,,
TC-Regression-015,Common,1,1.0,Regression,Title screen,Login,Social login,,"1. Select the [Continue with Google] button","The Google login window opens.
 - choose an account, or log in with another account",,,,,
```

---

## Web template

### CSV header block (rows 1–9)
```
,,,,,,,,,
,,,,,,,,,
,,,,,,,Milestone,<MILESTONE_NAME>,
,,,,,,,Total T.C,<TOTAL_COUNT>,
,,,,,,,PASS,0,
,,,,,,,FAIL,0,
,,,,,,,N/A,0,
,,,,,,,N/T,0,
,,,,,,,Remaining TC,<TOTAL_COUNT>,
```

### Web column header (row 10)
```
TC-No,1 Depth,2 Depth,3 Depth,Pre-condition,Test Step,Expect result,Test Result,Jira Link,QA comment
```

### Web TC data format (from row 11)
```
<number>,<1 Depth>,<2 Depth>,<3 Depth>,<Pre-condition>,<Test Step>,<Expect result>,,,
```

### Web column definitions

| Column | Description | Example |
|---|---|---|
| TC-No | Sequential number from 1 | 1 |
| 1 Depth | Top level: feature / page | Sign-up, Login, Checkout |
| 2 Depth | Middle level: feature / element | Email field, password confirmation |
| 3 Depth | Lowest level: scenario | Valid email, invalid format |
| Pre-condition | Written only in exceptions, empty by default | Logged in as an admin |
| Test Step | Numbered actions | 1. Enter test@example.com in the email field\n2. Click the Next button |
| Expect result | Specific expected result | Moves to the next step |
| Test Result | Empty (filled in by QA) | |
| Jira Link | Empty | |
| QA comment | Empty | |

### Web TC example

```csv
,,,,,,,,,
,,,,,,,,,
,,,,,,,Milestone,M1,
,,,,,,,Total T.C,3,
,,,,,,,PASS,0,
,,,,,,,FAIL,0,
,,,,,,,N/A,0,
,,,,,,,N/T,0,
,,,,,,,Remaining TC,3,
TC-No,1 Depth,2 Depth,3 Depth,Pre-condition,Test Step,Expect result,Test Result,Jira Link,QA comment
1,Sign-up,Email field,Valid email,,"1. Enter test@example.com in the email field
2. Click the Next button",Moves to the next step,,,
2,Sign-up,Email field,Invalid email format,,"1. Enter testexample in the email field
2. Click the Next button","The error ""Email format is invalid"" is shown below the input field",,,
3,Sign-up,Email field,Empty value,,"1. Leave the email field empty and click the Next button","The error ""Email is required"" is shown",,,
```
