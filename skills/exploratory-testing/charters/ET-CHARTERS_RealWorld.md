# Exploratory Test Charters: RealWorld (Conduit)

> **Targets**: implementation A `https://demo.realworld.show` · implementation B `https://conduit.bondaracademy.com`
> **Test basis**: `input/specs/RealWorld_USER_STORIES.md` (US-RW-1 … US-RW-5), logged-out visitor only
> **Method**: Session-based exploratory testing. Rules, evidence and finding format: `../ET-GUIDE_agent-exploratory-testing.md`
> **Written**: before any session was run. Priorities come from risk inferred from the stories, not from known defects.

There is no baseline build here. A and B are separate implementations of the same spec. The oracle is: the story first, then each implementation's consistency with itself, then the other implementation. Differences the story already names (error wording, where `/editor` redirects) are not findings. Other A/B differences are **spec questions** unless one side breaks the story or contradicts itself.

The whole app is explored as a **logged-out visitor**. Sign-up, successful login, posting, commenting, following and favoriting are out of scope (they leave data on someone else's server or need an account).

---

## 1. Session plan

| Item | Value |
|---|---|
| Charters | 4 |
| Time-box | Per charter **per implementation**; sum for one implementation = 120 min |
| Sessions | 4 charters × 2 implementations = 8 sessions |
| Total | 120 × 2 = 240 min (4 h), plus debriefs |
| Order | By priority. Within a charter: A then B (or the other way round; keep the same order for all charters) |
| Debrief | After ET-RW-01 and ET-RW-02, and once at the end |

## 2. Charter table

| ID | Mission | Scope | Out of scope | Variant(s) | Time-box | Priority · risk reason | Related stories |
|---|---|---|---|---|---|---|---|
| ET-RW-01 | Explore the **home feed, tag filter and pagination** with several tags and pages to discover wrong filtering, wrong tabs and inconsistent previews | Global Feed, Popular Tags, tag tabs, switching tabs, pagination, preview contents (author, date, title, summary, tags, like count) | Liking articles | A, B | 35 | **P1** · Data display: the feed is the main thing a visitor sees; wrong filtering shows the wrong content | US-RW-1, US-RW-2 |
| ET-RW-02 | Explore **article and profile pages** reached from many previews to discover mismatches between preview, article and author pages | Article page (title, author, date, body, tags, comments area), author profile (My Articles / Favorited tabs), links between them, back navigation | Commenting, following, favoriting | A, B | 30 | **P2** · Data display: the article must be the one the visitor clicked, with the same metadata | US-RW-3 |
| ET-RW-03 | Explore **sign-in, sign-up forms and access restriction** without creating data to discover validation gaps and protected pages reachable while logged out | Sign-in button state, unregistered login, messages, sign-up form validation without a valid submit, direct URLs to `/editor`, `/settings`, edit URLs and other protected routes, back button | Successful login, sign-up submit with valid data | A, B | 30 | **P1** · Auth/access: logged-out users must not reach writing or settings screens | US-RW-4, US-RW-5 |
| ET-RW-04 | Explore **navigation, routing and layout** to discover dead links, broken deep links and layout or accessibility problems | Header and footer links, logo, deep links with reload, unknown article/profile/tag routes, back/forward, narrow viewport, keyboard, titles, console | External sites | A, B | 25 | **P3** · Navigation and usability across the whole app; no data at risk | US-RW-1 (adjacent) |

---

## 3. Charters

### ET-RW-01 Home feed, tag filter and pagination (P1, 35 min per implementation)

**Test ideas**
- Top menu shows Home · Sign in · Sign up (AC-1.1). Global Feed lists at least one preview with author, title, summary and tags (AC-1.2).
- Click at least 5 different Popular Tags, including the first and last in the list. The selected tab is named after the tag (AC-2.1); **every** preview on the list (and on page 2) has that tag (AC-2.2).
- Switch back to Global Feed; click a tag inside a preview (if clickable) vs in Popular Tags: same result?
- Pagination on Global Feed and on a tag tab: move through pages, check for repeated or missing previews, the active page marker, page count.
- Tags with unusual characters or letter case; empty-state message for a tag with no articles (if one exists).
- Reload with a tag tab selected; browser back after choosing a tag.
- Dates and like counts look sensible and match the article page (spot check, links to ET-RW-02).

**Oracles**: AC-1.1–1.2, AC-2.1–2.2; self-consistency (tab ↔ tag ↔ list); the other implementation for behavior the story does not define.

**Guardrails**: Do not press like/favorite buttons (they need login or leave data).

---

### ET-RW-02 Article and profile pages (P2, 30 min per implementation)

**Test ideas**
- Open at least 6 articles from different places (feed page 1, a later page, a tag tab, an author profile). Title equals the preview title (AC-3.1); author, date and tags match the preview.
- Comment area while logged out shows "Sign in or sign up to add comments on this article." (AC-3.2); existing comments readable; the links in that text go to sign-in and sign-up.
- Article body: formatting (headings, lists, code, links) renders, no raw markup.
- Author link from the preview and from the article: the profile is that author; the profile's articles are theirs; Favorited tab loads.
- Browser back from article to feed: is the tab and page kept?
- Open an article URL directly and reload.

**Oracles**: AC-3.1–3.2; self-consistency preview ↔ article ↔ profile; the other implementation.

**Guardrails**: No follow, favorite or comment actions.

---

### ET-RW-03 Sign-in, sign-up forms and access restriction (P1, 30 min per implementation)

**Test ideas**
- Sign in: button disabled with both empty, with only email, with only password; enabled with both (AC-4.1). Spaces only; badly formed email.
- Unregistered email + any password: error contains "invalid" and the user stays on the login page (AC-4.2). Is the password field cleared? Can the visitor retry?
- Sign-up form: field validation and button state with empty or invalid values only. **Never submit valid data.**
- While logged out, open `/editor` directly (AC-5.1), and also `/settings`, an editor URL with an article slug, and any other route that should need login. Record where each one goes and whether any form or user data is visible even briefly.
- Browser back after being redirected away from a protected route.
- Links between sign-in and sign-up ("Need an account?" / "Have an account?") go to the right page.

**Oracles**: AC-4.1–4.2, AC-5.1; general access-control expectations; the other implementation.

**Guardrails**: No successful login, no sign-up submit with valid data, no account creation. Use an obviously fake unregistered email.

---

### ET-RW-04 Navigation, routing and layout (P3, 25 min per implementation)

**Test ideas**
- Every header and footer link and the logo: destination matches the label.
- Deep links: article, profile and tag URLs opened directly and reloaded.
- Unknown routes: a non-existent article slug, a non-existent username, a random path. What is shown (error page, empty page, endless loading)?
- Back/forward across home → tag → article → profile.
- Narrow (mobile) viewport: header, feed and article readable, nothing overlaps.
- Keyboard-only through the feed and into an article; visible focus; link and button names; image alt text (avatars); page title per page.
- Console errors and failed requests on each page.

**Oracles**: Labels vs destinations; general routing, layout and accessibility; the other implementation.

**Guardrails**: Do not browse external sites beyond the first page.
