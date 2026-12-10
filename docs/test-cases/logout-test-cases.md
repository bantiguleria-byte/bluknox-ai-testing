# Manual Test Cases: Logout Module (Fresh-User Isolated)

**Entry Points:** Profile sidebar `Logout` (`aside`) & Header avatar dropdown `Logout` (`.ant-dropdown-trigger`)  
**Reference Exploration:** [logout-module-exploration.md](../logout-module-exploration.md)  
**Isolation Policy:** All tests first register a fresh disposable user via `/signup` (`SignupPage.registerNewUser()`) so shared account sessions and `utils/storageState.json` are never disturbed.

---

# 1. Positive Test Cases

## TC-OUT-001: Verify Sidebar Logout Clears Session Tokens & Redirects to Home
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Fresh user is registered via `/signup` and authenticated on `/profile` (`Intellix:access` and `Intellix:refresh` exist in `localStorage`).
- **Steps**:
    1. Navigate to `/profile` and verify `Intellix:access` and `Intellix:refresh` tokens exist.
    2. Click the **Logout** text/icon (`aside` → `Logout`) in the left sidebar.
    3. Verify redirect to `/` (`https://staging.bluknox.com/`), removal of `Intellix:access` & `Intellix:refresh` from `localStorage`, and visibility of `Log in` / `Sign Up` buttons.
- **Expected Result**: User is logged out cleanly, auth tokens are wiped, and unauthenticated header renders on `/`.

## TC-OUT-002: Verify Top-Right Header Avatar Dropdown Logout Works Cleanly
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Fresh user is registered and logged in.
- **Steps**:
    1. Click the top-right header avatar dropdown (`.ant-dropdown-trigger`).
    2. Verify dropdown displays `View Profile` and `Logout`.
    3. Click **Logout** inside the dropdown.
- **Expected Result**: User redirects cleanly to `/`, auth tokens clear from `localStorage`, and `Log in` button appears.

## TC-OUT-003: Verify User Can Re-Login Cleanly After Logging Out
- **Priority**: Medium
- **Type**: Positive (E2E)
- **Pre-conditions**: Fresh user (`email`, `password`) has just logged out via sidebar `Logout`.
- **Steps**:
    1. Navigate to `/login`.
    2. Enter the user's `email` and `password` and click **Sign in**.
    3. Navigate back to `/profile`.
- **Expected Result**: Re-authentication succeeds cleanly with HTTP `200`, restoring session tokens and `/profile` access.

---

# 2. Negative & Security Test Cases

## TC-OUT-004: Verify Protected Routes Redirect to Login After Logout
- **Priority**: High
- **Type**: Negative / Security
- **Pre-conditions**: Fresh user has logged out via sidebar `Logout`.
- **Steps**:
    1. Attempt direct navigation to `/profile`, `/orders`, `/billing`, and `/change-password`.
    2. Observe redirection behavior.
- **Expected Result**: Every protected route blocks unauthenticated access and redirects cleanly to `/login`.

## TC-OUT-005: Verify Browser Back Button After Logout Cannot Re-Open Profile Session
- **Priority**: High
- **Type**: Negative / Security
- **Pre-conditions**: Fresh user opened `/profile`, clicked `Logout`, and landed on `/`.
- **Steps**:
    1. Trigger browser back navigation (`page.goBack()`).
    2. Observe resulting URL and rendered UI.
- **Expected Result**: Browser does not restore authenticated `/profile` view and instead redirects/lands on `/login`.

## TC-OUT-006: Verify Old Bearer Access Token Invalidation After Logout (BUG-LOGOUT-02)
- **Priority**: Medium
- **Type**: Negative / Security (`test.fail` / Expected Failure while BUG-LOGOUT-02 is open)
- **Pre-conditions**: Capture `Intellix:access` JWT before clicking `Logout`.
- **Steps**:
    1. Log out via sidebar `Logout`.
    2. Call `GET /api/auth/profile/` with the captured pre-logout `Authorization: Bearer <token>` header.
- **Expected Result**: Server should invalidate logged-out JWT (`401`) — **Observed Defect (`BUG-LOGOUT-02`):** logout is client-only so old token still returns HTTP `200`.

---

# 3. Edge Test Cases

## TC-OUT-007: Verify Full Sidebar `menuitem` Row Responds to Click (BUG-LOGOUT-01)
- **Priority**: Medium
- **Type**: Edge / Usability (`test.fail` / Expected Failure while BUG-LOGOUT-01 is open)
- **Pre-conditions**: Fresh user is on `/profile`.
- **Steps**:
    1. Click near the right/outer area of the full-width `li[role="menuitem"]` Logout row (outside the inner `span` text bounds).
    2. Check whether logout executes.
- **Expected Result**: Clicking anywhere within the `role="menuitem"` row should trigger logout — **Observed Defect (`BUG-LOGOUT-01`):** `onClick` is bound only to the inner `<span>`, leaving the outer menuitem row unresponsive.

## TC-OUT-008: Verify Public Marketing Pages Remain Accessible After Logout
- **Priority**: Low
- **Type**: Edge
- **Pre-conditions**: Fresh user has logged out cleanly.
- **Steps**:
    1. Visit public routes `/m/training-material` and `/contact-us` after logging out.
- **Expected Result**: Public routes render normally with unauthenticated header controls (`Log in` / `Sign Up`) and without stale profile errors.
