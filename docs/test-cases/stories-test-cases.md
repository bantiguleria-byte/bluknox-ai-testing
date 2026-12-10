# Manual Test Cases: Stories Module

**Route:** `/m/bluknox-in-your-daily-life` (`https://staging.bluknox.com/m/bluknox-in-your-daily-life`)  
**Reference Exploration:** [stories-module-exploration.md](../stories-module-exploration.md)

---

# 1. Positive Test Cases

## TC-STR-001: Verify Top-Nav Stories Link & Hero / Section Rendering
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User visits `https://staging.bluknox.com/` (unauthenticated or authenticated).
- **Steps**:
    1. Click **Stories** in the top `Main` navigation bar.
    2. Confirm `GET /api/m/bluknox-in-your-daily-life/` returns `200 OK` and URL becomes `/m/bluknox-in-your-daily-life`.
    3. Verify hero (`See BluKnox in Your World.`), featured story (`The Traveling Professional`), all-stories heading (`More Ways BluKnox Fits Your Life.`), and bottom CTA (`Your files should fit the way you work.`) render cleanly.
- **Expected Result**: Stories CMS page loads cleanly without redirects or console/network failures.

## TC-STR-002: Verify Hero CTA Anchor Links Scroll & Update URL Hash
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: User is on `/m/bluknox-in-your-daily-life`.
- **Steps**:
    1. Click **Watch the Featured Story** (`#cta-watch-hero`) and confirm `#featured-story` URL hash and visibility.
    2. Click **Explore All Stories** (`#cta-explore-hero`) and confirm `#all-stories` URL hash and visibility.
- **Expected Result**: Both hero CTA anchors update the URL hash cleanly and scroll to their respective sections.

## TC-STR-003: Verify All 7 Story Cards Display Titles, Descriptions & Loaded Images
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/m/bluknox-in-your-daily-life#all-stories`.
- **Steps**:
    1. Verify all `7` illustrated story headings render: `The Marketing Executive`, `The Pre-Sales Engineer`, `The Research Scientist`, `Complete Data Protection`, `The Technology Manager`, `Personal Use`, and `Student`.
    2. Verify every `.webp` image inside the Stories page (`01-hero-traveler-1200.webp` and `03`–`09` story `.webp` covers) finishes loading with `naturalWidth > 0`.
- **Expected Result**: All 7 story cards, descriptions, buttons, and cover images load without broken assets.

## TC-STR-004: Verify Bottom "Start Free Trial" CTA Navigates to Free Trial Page
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/m/bluknox-in-your-daily-life`.
- **Steps**:
    1. Scroll to bottom CTA (`#cta-start-trial`, `"Start Free Trial"`).
    2. Click **Start Free Trial**.
- **Expected Result**: Browser navigates cleanly to `/free-trial` and displays the free-trial signup/start view.

---

# 2. Negative Test Cases

## TC-STR-005: Verify "Play Peter's Story video" Button Opens Video Modal (`BUG-STORIES-01` / `BUG-STORIES-02`)
- **Priority**: High
- **Type**: Negative (`test.fail` / Expected Failure while BUG-STORIES-01 is open)
- **Pre-conditions**: User is on `/m/bluknox-in-your-daily-life#featured-story`.
- **Steps**:
    1. Click **Play Peter's Story video** (`Watch Peter's Story`).
    2. Verify a video dialog/modal or `<video>` player opens and begins playback (without showing placeholder configuration text).
- **Expected Result**: Video modal/player should open — **Observed Defect (`BUG-STORIES-01` & `BUG-STORIES-02`):** inline `<script>` inside injected CMS HTML fails to attach listeners so clicking does nothing (and standalone HTML shows a `"const VIDEO_URL = ..."` placeholder).

## TC-STR-006: Verify "Explore Story →" Card Buttons Open Story Detail Modals (`BUG-STORIES-01`)
- **Priority**: High
- **Type**: Negative (`test.fail` / Expected Failure while BUG-STORIES-01 is open)
- **Pre-conditions**: User is on `/m/bluknox-in-your-daily-life#all-stories`.
- **Steps**:
    1. Click **Explore The Marketing Executive story** (`Explore Story →`) and **Explore Student story**.
    2. Verify a story details modal (`"How BluKnox Solves This Workflow:"`) opens cleanly.
- **Expected Result**: Story detail modal should appear — **Observed Defect (`BUG-STORIES-01`):** injected inline scripts never execute in React, leaving all 7 story buttons inert.

---

# 3. Edge Test Cases

## TC-STR-007: Verify Authenticated Session Can Also Access Public Stories Route
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: User is logged in (`TEST_USER_EMAIL`) or visits `/m/bluknox-in-your-daily-life`.
- **Steps**:
    1. Open `/m/bluknox-in-your-daily-life` while authenticated.
    2. Verify content loads identically with zero login bounce and handle any `Primary Subscription Notice` overlay cleanly.
- **Expected Result**: Authenticated and public visitors see identical Stories content cleanly.

## TC-STR-008: Verify Stories Navigation & Media Asset Domain Stay Consistent on Staging
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: User is on `https://staging.bluknox.com/m/bluknox-in-your-daily-life`.
- **Steps**:
    1. Inspect all in-page story anchors (`#cta-watch-hero`, `#cta-explore-hero`, `#cta-start-trial`) and `.webp` media `src` URLs.
    2. Confirm none hardcode `https://bluknox.com` (only `staging.bluknox.com` or relative paths).
- **Expected Result**: In-page Stories CTAs and media assets remain strictly scoped to the staging origin.
