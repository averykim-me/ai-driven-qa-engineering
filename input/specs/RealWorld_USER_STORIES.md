# RealWorld (Conduit) User Stories — logged-out visitor

- Target: "Conduit", the blog app of the RealWorld project. It is a public example in which one spec is implemented in many frameworks.
  - Implementation A: https://demo.realworld.show (the RealWorld project's Angular demo)
  - Implementation B: https://conduit.bondaracademy.com (an implementation run by another team)
- Written from: the as-is behavior observed in both implementations. Behavior found in only one of them is left out.
- Scope: read-only behavior of a **logged-out visitor** only. Sign-up, writing articles and commenting are excluded because they leave data on someone else's demo server.
- This document is the test basis for the TCs (`output/testcases/TC_Web_RealWorld_M1.csv`) and the automation (`skills/automation/tests/specs/realworld`).

---

## US-RW-1 Article list

As a visitor, I want to see recent articles on Home (to pick something to read).

- **AC-1.1** The top menu has Home · Sign in · Sign up.
- **AC-1.2** The "Global Feed" tab lists at least 1 article preview (author · title · summary · tags).

## US-RW-2 Filter by tag

As a visitor, I want to narrow the articles down by a popular tag (to see only the topics I care about).

- **AC-2.1** Clicking a tag in Popular Tags selects a tab named after that tag.
- **AC-2.2** The list shows only articles with that tag.

## US-RW-3 Read an article

As a visitor, I want to read the whole article.

- **AC-3.1** Clicking a preview moves to `/article/…`, and the article title equals the preview title.
- **AC-3.2** While logged out, "Sign in or sign up to add comments on this article." is shown instead of the comment box.

## US-RW-4 Login

As a member, I want to log in (to write articles and comments).

- **AC-4.1** The "Sign in" button is disabled until an email and a password are entered.
- **AC-4.2** Logging in with an unregistered account shows an error message and the user stays on the login page.
  - The wording differs per implementation (A "credentials invalid" / B "email or password is invalid"). Both contain "invalid".

## US-RW-5 Access restriction

As an operator, I want to keep logged-out users from opening the editor.

- **AC-5.1** Accessing `/editor` directly while logged out does not show the editor.
  - Where the user is sent differs per implementation (A login page / B home). The spec does not define this.
