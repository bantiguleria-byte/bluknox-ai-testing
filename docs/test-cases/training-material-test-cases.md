# Manual Test Cases: Training Material Module

**Route:** `/profile` → sidebar `Training Material` → `/m/training-material` (`https://staging.bluknox.com/m/training-material`)  
**Reference Exploration:** [training-material-module-exploration.md](../training-material-module-exploration.md)

---

# 1. Positive Test Cases

## TC-TM-001: Verify Authenticated Sidebar Navigation to Training Material
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is authenticated on `/profile` (or `/change-password`).
- **Steps**:
    1. Navigate to `/profile` and dismiss any `Primary Subscription Notice` modal if displayed.
    2. Click **Training Material** in the left sidebar.
    3. Verify `GET /api/m/training-material/` returns `200 OK` and URL updates to `/m/training-material`.
- **Expected Result**: User navigates cleanly to `/m/training-material` with zero console/runtime crashes.

## TC-TM-002: Verify All 3 Sections & 37 Training Links Render Cleanly
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/m/training-material`.
- **Steps**:
    1. Verify all three section headings inside `.features`: `BluKnox Functions`, `YouTube Educational Videos`, and `BluKnox in Your Daily Life`.
    2. Verify all `37` article links render with non-empty visible titles and valid `/m/<slug>` URLs.
- **Expected Result**: All 3 categories and 37 training article links display accurately.

## TC-TM-003: Verify Public / Unauthenticated Direct Access to Training Material
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: Unauthenticated browser context (`storageState` cleared).
- **Steps**:
    1. Navigate directly to `https://staging.bluknox.com/m/training-material`.
    2. Verify `BluKnox Functions`, `YouTube Educational Videos`, and `BluKnox in Your Daily Life` headings and links render without redirecting to `/login`.
- **Expected Result**: Public visitors can access Training Material documentation directly without signing in.

---

# 2. Negative Test Cases

## TC-TM-004: Verify Unknown / Invalid CMS Article Slug Renders Graceful 404 State
- **Priority**: Medium
- **Type**: Negative
- **Pre-conditions**: Navigate to an invalid `/m/` route (`https://staging.bluknox.com/m/non-existent-training-slug-9999`).
- **Steps**:
    1. Open `/m/non-existent-training-slug-9999`.
    2. Observe `GET /api/m/non-existent-training-slug-9999/` response and page content.
- **Expected Result**: API returns `404` and the page renders a clean `404` / `"No data found"` / `"The file you’re trying to preview isn’t available."` fallback without uncaught exceptions.

## TC-TM-005: Verify Broken Production Link "Decrypt a ZIP file without importing data" (BUG-TM-03)
- **Priority**: High
- **Type**: Negative (`test.fail` / Expected Failure while BUG-TM-03 is open)
- **Pre-conditions**: User is on `/m/training-material`.
- **Steps**:
    1. Locate link `"Decrypt a ZIP file without importing data"` (`href="https://bluknox.com/m/decrypt-only"`).
    2. Validate `/api/m/decrypt-only/` response status.
- **Expected Result**: Linked article should return HTTP `200` — **Observed Defect (`BUG-TM-03`):** returns HTTP `404` even on `bluknox.com`.

## TC-TM-006: Verify Staging Article Links Do Not Hardcode Production Domain (BUG-TM-01)
- **Priority**: Medium
- **Type**: Negative (`test.fail` / Expected Failure while BUG-TM-01 is open)
- **Pre-conditions**: User is on `https://staging.bluknox.com/m/training-material`.
- **Steps**:
    1. Inspect `href` attributes of all `.features a` links.
    2. Assert links are relative (`/m/...`) or target `staging.bluknox.com` rather than hardcoding `https://bluknox.com/m/...`.
- **Expected Result**: Environment-safe URLs staying on staging — **Observed Defect (`BUG-TM-01`):** all `37` links hardcode `https://bluknox.com/m/...`.

---

# 3. Edge Test Cases

## TC-TM-007: Verify Link Hygiene (Zero Duplicate URLs, Empty Anchors, or `#` Placeholders)
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: User is on `/m/training-material`.
- **Steps**:
    1. Collect every `a` element inside `.features`.
    2. Verify none have empty/whitespace text, empty `href`, `#`, or `javascript:`, and verify all 37 `href` targets are distinct (`new Set(hrefs).size === 37`).
- **Expected Result**: All 37 links have unique, non-empty CMS slugs with zero placeholder anchors.

## TC-TM-008: Verify Staging CMS Article Availability Consistency Across Sampled Slugs (BUG-TM-02)
- **Priority**: Medium
- **Type**: Edge (`test.fail` / Expected Failure while BUG-TM-02 is open)
- **Pre-conditions**: Running against `https://staging.bluknox.com`.
- **Steps**:
    1. Request `GET https://staging.bluknox.com/api/m/<slug>/` for representative slugs from each section (`add-bookmark`, `chapter-1-securing-files-on-pc-sharing-them-edu`, `view-sensitive-files-on-phone`).
    2. Verify staging CMS returns `200` with article HTML.
- **Expected Result**: Staging articles should resolve (`200`) on staging — **Observed Defect (`BUG-TM-02`):** staging returns HTTP `404` (`"No data found"`) for all `37` slugs.
