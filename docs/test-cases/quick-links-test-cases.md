# Manual Test Cases: Footer Quick Links Module

**Route / Location:** Global `<footer>` (`contentinfo` landmark), verified on `https://staging.bluknox.com/#plans`  
**Reference Exploration:** [quick-links-module-exploration.md](../quick-links-module-exploration.md)  
**Legacy Reference (Deduplicated):** [quick-links-test-cases.md](../quick-links-test-cases.md) (`TC-QL-001`–`TC-QL-003`, `TC-QL-NEG-001`–`TC-QL-NEG-002` retained with updated live DOM / `target="_blank"` behavior; `TC-QL-004`–`TC-QL-010` added for new coverage and staging bugs)

---

# 1. Footer Quick Links Rendering & Structure

## TC-QL-004: Verify Footer Brand Blurb and Quick Links Section Rendering
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User navigates to `https://staging.bluknox.com/#plans` (unauthenticated or authenticated) and scrolls to the bottom of the page.
- **Steps**:
    1. Locate the `<footer>` (`contentinfo`) landmark at the bottom of the page.
    2. Verify the left brand column displays `BluKnox®` and tagline `"Secured data management & sharing across all devices"`.
    3. Verify the `<h3>` heading `"Quick Links"` is visible.
    4. Verify the unordered list beneath `Quick Links` contains all 4 links in order:
       - `ONC Health IT Certification CHPL Listing`
       - `ONC Health IT Certification Mandatory Disclosures`
       - `Patient Data Export Format`
       - `Privacy Policy`
- **Expected Result**: All 4 Quick Links and the BluKnox brand blurb render visibly inside `<footer>` without truncation or overlap.

## TC-QL-006: Verify Link Attributes (`href`, `target="_blank"`, `rel="noopener noreferrer"`)
- **Priority**: Medium
- **Type**: Positive / Security
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans` with `<footer>` in view.
- **Steps**:
    1. Inspect attributes on the 3 external Quick Links (`ONC Health IT Certification CHPL Listing`, `ONC Health IT Certification Mandatory Disclosures`, `Patient Data Export Format`).
    2. Inspect attributes on the internal `Privacy Policy` link.
- **Expected Result**:
    - External links 1–3 point to their expected HTTPS URLs with `target="_blank"` and `rel="noopener noreferrer"`.
    - `Privacy Policy` points to `https://staging.bluknox.com/m/privacy-policy` and opens in the same tab (no `target="_blank"`).

---

# 2. Quick Links Navigation & Destination Verification

## TC-QL-001: Verify Navigation to ONC Health IT Certification CHPL Listing (New Tab)
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans` and scrolled to `<footer>`.
- **Steps**:
    1. Click **ONC Health IT Certification CHPL Listing** inside `<footer>`.
    2. Wait for the new browser tab (`target="_blank"`) to open and finish loading.
    3. Verify the new tab URL, page title, and certification details, and verify the original BluKnox tab remains open on `https://staging.bluknox.com/#plans`.
- **Expected Result**: A new tab opens at `https://chpl.healthit.gov/#/listing/11826` with title `CHPL Listing Details`, displaying active ONC Health IT Certification details for **BluKnox** (Version `2.1.0`, CHPL Product Number `15.11.05.3224.INTX.02.02.1.260508`) with zero console/network errors.

## TC-QL-002: Verify Navigation to ONC Health IT Certification Mandatory Disclosures (New Tab)
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans` and scrolled to `<footer>`.
- **Steps**:
    1. Click **ONC Health IT Certification Mandatory Disclosures** inside `<footer>`.
    2. Wait for the new browser tab (`target="_blank"`) to open and load.
    3. Verify the URL and rendered disclosure sections.
- **Expected Result**: A new tab opens at `https://intellixs.com/html_pages/healthcare/Mandatory%20Disclosures.html` and loads the **MANDATORY DISCLOSURES FOR ONC HEALTH IT CERTIFICATION** page for BluKnox v`2.1.0` (`Intellix Solutions, LLC`) with zero HTTP/console errors.

## TC-QL-003: Verify Navigation to Patient Data Export Format (New Tab)
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans` and scrolled to `<footer>`.
- **Steps**:
    1. Click **Patient Data Export Format** inside `<footer>`.
    2. Wait for the new browser tab (`target="_blank"`) to open and load.
    3. Verify the URL and rendered documentation sections.
- **Expected Result**: A new tab opens at `https://intellixs.com/html_pages/healthcare/Patient%20Data%20Export%20Format.html` and loads the **PATIENT DATA EXPORT FORMAT** documentation (Section I Single Patient Data Export and Section II Exporting Patient Population Data) with zero HTTP/console errors.

## TC-QL-005: Verify Navigation to Privacy Policy Page
- **Priority**: High
- **Type**: Positive *(Currently Failing on Staging)*
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans` and scrolled to `<footer>`.
- **Steps**:
    1. Click **Privacy Policy** inside `<footer>`.
    2. Observe navigation to `https://staging.bluknox.com/m/privacy-policy` in the same tab.
    3. Inspect the rendered main content area and network status for `/api/m/privacy-policy/`.
- **Expected Result**: Navigating to `https://staging.bluknox.com/m/privacy-policy` should return HTTP 200 from the content API and render the BluKnox Privacy Policy document cleanly. *(Current Staging Failure: `GET /api/m/privacy-policy/` returns HTTP `404` and renders `"No data found"`.)*

---

# 3. Negative, Edge, Responsive & Accessibility Cases

## TC-QL-NEG-001: Verify Main App Stability When External Quick Link Site Returns 500/404
- **Priority**: Medium
- **Type**: Negative
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans`; network interception is configured on `**/*chpl.healthit.gov*/**` to return HTTP `500`.
- **Steps**:
    1. Scroll to `<footer>` and click **ONC Health IT Certification CHPL Listing**.
    2. Inspect the opened popup tab and return to the main BluKnox tab.
- **Expected Result**: The popup tab displays the mocked `500` response without crashing or throwing unhandled errors in the main `staging.bluknox.com` tab.

## TC-QL-NEG-002: Verify All 4 Quick Links Visibility and Clickability on Mobile Viewport (`375x667`)
- **Priority**: High
- **Type**: Responsive / Negative
- **Pre-conditions**: Browser viewport is set to `375x667` (mobile touch emulation) on `https://staging.bluknox.com/#plans`.
- **Steps**:
    1. Scroll to the bottom of the page (`<footer>`).
    2. Verify no horizontal page overflow occurs (`scrollWidth <= innerWidth`).
    3. Verify all 4 Quick Links (`CHPL Listing`, `Mandatory Disclosures`, `Patient Data Export Format`, `Privacy Policy`) are visible, unclipped, and not overlapped by any sticky header or floating widget.
    4. Click each link (or verify hit-testing) on mobile.
- **Expected Result**: All 4 Quick Links stack cleanly inside the full-width mobile column (`ant-col-xs-24`) with zero overlap, clipping, or horizontal overflow, and remain clickable.

## TC-QL-007: Verify Scoped Footer Locator Uniqueness for Duplicate CHPL URL
- **Priority**: Low
- **Type**: Edge (Automation / DOM Integrity)
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans`.
- **Steps**:
    1. Query `a[href="https://chpl.healthit.gov/#/listing/11826"]` across the whole document vs. scoped inside `<footer>`.
- **Expected Result**: The document contains 2 links with that `href` (`"View certification record"` in `<main>` and `"ONC Health IT Certification CHPL Listing"` in `<footer>`), while scoping to `footer` resolves uniquely to `1` element.

## TC-QL-010: Verify Keyboard Navigation Across Footer Quick Links
- **Priority**: Medium
- **Type**: Accessibility
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans` with focus positioned just above the `Quick Links` section.
- **Steps**:
    1. Press `Tab` repeatedly to move focus through all 4 Quick Links.
    2. Verify each link receives visible focus in DOM order (`CHPL Listing` → `Mandatory Disclosures` → `Patient Data Export Format` → `Privacy Policy`).
    3. Press `Enter` on a focused external link.
- **Expected Result**: All 4 links are keyboard-focusable in sequential order and activate on `Enter`.

---

# 4. Known Staging Bugs / Improvement Verification

## TC-QL-008: [Staging Bug Verification] Privacy Policy Returns 404 "No data found" Without Recovery Action
- **Priority**: High
- **Type**: Defect Verification (`BUG-QL-01`)
- **Pre-conditions**: User is on `https://staging.bluknox.com/#plans`.
- **Steps**:
    1. Click **Privacy Policy** in `<footer>` to navigate to `https://staging.bluknox.com/m/privacy-policy`.
    2. Observe the network requests and main content container (`div.text-center`).
- **Expected Result**: The Privacy Policy content should load without a `404` error; if a document is unavailable, a clear recovery link/button (e.g., Back to Home) should be provided. *(Observed Staging Defect: `GET /api/m/privacy-policy` `301` → `GET /api/m/privacy-policy/` returns HTTP `404`; UI displays `404` / `"No data found"` / `"The file you’re trying to preview isn’t available."` with zero action buttons/links inside the error block.)*

## TC-QL-009: [Staging Bug Verification] Empty `<title>` Tag on Intellixs Compliance HTML Pages
- **Priority**: Low
- **Type**: Defect Verification (`BUG-QL-02`)
- **Pre-conditions**: User opens `ONC Health IT Certification Mandatory Disclosures` and `Patient Data Export Format` from `<footer>`.
- **Steps**:
    1. Inspect `document.title` and the browser tab label for `https://intellixs.com/html_pages/healthcare/Mandatory%20Disclosures.html`.
    2. Inspect `document.title` and the browser tab label for `https://intellixs.com/html_pages/healthcare/Patient%20Data%20Export%20Format.html`.
- **Expected Result**: Both pages should define a descriptive `<title>` (e.g., `ONC Mandatory Disclosures | BluKnox` and `Patient Data Export Format | BluKnox`). *(Observed Staging Defect: Both pages have an empty `<title>` (`""`), causing Chrome tabs to display the raw URL.)*
