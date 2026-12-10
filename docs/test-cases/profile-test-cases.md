# Manual Test Cases: Profile Module

**Route:** `/profile` (`https://staging.bluknox.com/profile`)  
**Reference Exploration:** [profile-module-exploration.md](../profile-module-exploration.md)

---

# 1. Entry Modal (Primary Subscription Notice)

## TC-PR-001: Verify Primary Subscription Notice Modal Display and "Got it" Dismissal
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Multi-subscription user is logged in and navigates to `https://staging.bluknox.com/profile`.
- **Steps**:
    1. Load `https://staging.bluknox.com/profile`.
    2. Verify the `Primary Subscription Notice` dialog appears showing the primary plan (`BluKnox Classic — Business Plan (per user)`) and expiration date (`October 8, 2027`).
    3. Click the **Got it** button (or **Close** `X` button).
- **Expected Result**: The modal closes cleanly and the `/profile` **Basic Details** form underneath becomes interactive.

## TC-PR-002: Verify Primary Subscription Notice "View in Billing" Action
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: User is on `/profile` and the `Primary Subscription Notice` modal is displayed.
- **Steps**:
    1. Click the **View in Billing** button inside the modal.
- **Expected Result**: The modal dismisses and navigates the user to `/billing`.

---

# 2. Basic Details Tab

## TC-PR-003: Verify Basic Details Rendering and Pre-populated User Data
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is logged in on `/profile` with any entry modal dismissed.
- **Steps**:
    1. Ensure the **Basic Details** tab is active and heading `Profile Settings` is visible.
    2. Verify the presence and current values of `Profile Picture` (with `camera` upload button), `* First Name`, `* Last Name`, `* Email`, `Mobile Number` (with country dial-code button), `Gender` radio group (`Male`, `Female`, `Others`), `Save`, and `Delete Account`.
- **Expected Result**: All Basic Details controls are visible and pre-populated with the logged-in user's current profile data.

## TC-PR-004: Verify Valid Basic Details Update and Save
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Update `* First Name` and `* Last Name` with valid values (e.g., `Banti` / `Guleria`) and optionally enter a valid `Mobile Number` with a selected country dial code.
    2. Observe the **Save** button state become active.
    3. Click **Save**, reload `/profile`, and verify the updated values (restore original test data afterwards).
- **Expected Result**: Profile updates successfully, a save confirmation is shown, and updated fields persist after page reload.

## TC-PR-005: Verify Gender Radio Button Selection
- **Priority**: Low
- **Type**: Positive
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Select the `Female` radio button.
    2. Select the `Others` radio button.
    3. Select the `Male` radio button.
- **Expected Result**: Only one gender radio button (`Male`, `Female`, or `Others`) is selectable at a time.

## TC-PR-006: Verify Profile Picture Upload via Camera Overlay Button
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Click the `camera` button overlaid on the `Profile Picture`.
    2. Select a valid image file (`.png`, `.jpg`, or `.webp`) from the file chooser.
    3. Click **Save** if required by the form and reload `/profile`.
- **Expected Result**: Native file chooser triggers on clicking the camera button, the avatar preview updates with the selected image, and persists on save.

## TC-PR-007: Verify Blank First Name Validation
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Clear the `* First Name` textbox completely.
    2. Observe inline validation and field accessibility state (`invalid="true"`).
    3. Attempt to click **Save** (restore original value afterwards without saving blank state).
- **Expected Result**: Immediate validation error `"First name is required"` displays below `* First Name` and form submission is blocked.

## TC-PR-008: Verify Invalid or Empty Mobile Number Handling
- **Priority**: Medium
- **Type**: Negative
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Focus the `Mobile Number` input (`placeholder="1 (702) 123-4567"`).
    2. Attempt entering alphabetic/special characters (e.g., `abc@#`) or an incomplete/malformed digit string (e.g., `123`).
    3. Also test clearing `Mobile Number` to empty and saving.
- **Expected Result**: Non-numeric characters are rejected or trigger format validation on malformed input; since `Mobile Number` is optional, clearing it completely allows saving without error.

## TC-PR-009: Verify Email Field Read-Only / Restricted Editing Check
- **Priority**: Medium
- **Type**: Negative
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Attempt to click inside the `* Email` field and modify `"banti.guleria@idsil.com"`.
    2. If editable in the DOM, attempt to enter another email and inspect behavior on **Save** (do not overwrite account login email permanently).
- **Expected Result**: The Email field should be read-only/disabled or prevent unauthorized email modification without verification.

## TC-PR-010: Verify Maximum Character Length in First Name and Last Name Fields
- **Priority**: Low
- **Type**: Edge
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Enter a long string exceeding typical name limits (e.g., 100+ or 256+ characters) into `* First Name` and `* Last Name`.
    2. Attempt to click **Save** and inspect UI alignment and validation feedback.
- **Expected Result**: Input enforces a maximum length or displays a clean length validation error without overflowing UI containers or causing a server 500 error.

## TC-PR-011: Verify Special Characters and Leading/Trailing Spaces in Name Fields
- **Priority**: Low
- **Type**: Edge
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Enter leading/trailing whitespace (e.g., `"   Banti   "`) in `* First Name`.
    2. Enter special symbols/numbers (e.g., `"B@nti!#123"`) or whitespace-only (`"   "`) into `* First Name` / `* Last Name`.
- **Expected Result**: Whitespace-only input fails required validation; leading/trailing spaces are trimmed cleanly, and disallowed special characters are handled cleanly by UI/backend validation.

## TC-PR-012: [Staging Bug Verification] Blank Grey Flag in Mobile Country Dial-Code Selector
- **Priority**: Low
- **Type**: Edge / Staging Bug (`BUG-PROF-03`)
- **Pre-conditions**: User loads `/profile` → **Basic Details** tab with an empty `Mobile Number`.
- **Steps**:
    1. Inspect the country dial-code button (`haspopup="listbox"`) beside `Mobile Number` before clicking it.
    2. Click the button and select a country (e.g., `India+91`) from the listbox.
- **Expected Result**: Button should show a valid default flag/globe icon on initial load rather than an empty grey rectangle. *(Known Staging Bug `BUG-PROF-03`: displays a blank grey box until a country is manually selected.)*

---

# 3. Address Details Tab

## TC-PR-013: Verify Tab Navigation and Valid Address Details Save
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/profile`.
- **Steps**:
    1. Click the **Address Details** tab button.
    2. Verify heading `Address Details` and fields: `Address 1`, `Address 2`, `* Country`, `State`, `City`, `Pin Code`, and `Save`.
    3. Enter valid values across `Address 1`, `Address 2`, select `* Country` and `State`, enter `City` and `Pin Code`, and click **Save**.
    4. Switch back to **Basic Details**, then return to **Address Details** (or reload `/profile`).
- **Expected Result**: Tab switches cleanly, saved address fields persist accurately, and switching between `Basic Details` and `Address Details` preserves clean UI state.

## TC-PR-014: Verify Dynamic Country to State Dropdown Dependency
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/profile` → **Address Details** tab.
- **Steps**:
    1. Wait for `/api/auth/country-list/` and `/api/auth/address/` requests to complete so `* Country` and `State` comboboxes transition from `disabled` to enabled.
    2. Open `* Country` combobox and select `India`.
    3. Open the `State` combobox and inspect available options.
- **Expected Result**: `State` dropdown dynamically loads states/territories matching `India` (e.g., `Andaman and Nicobar Islands`, `Andhra Pradesh`).

## TC-PR-015: Verify Missing Required Country Validation
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: User is on `/profile` → **Address Details** tab.
- **Steps**:
    1. Clear or leave the mandatory `* Country` combobox unselected.
    2. Fill optional fields (`Address 1`, `City`) and click **Save**.
- **Expected Result**: Inline required validation error displays for `* Country` and prevents saving the form without a country.

## TC-PR-016: Verify Invalid Pin Code Format Handling
- **Priority**: Medium
- **Type**: Negative
- **Pre-conditions**: User is on `/profile` → **Address Details** tab with a `* Country` selected.
- **Steps**:
    1. Enter invalid values in `Pin Code` (e.g., special characters `@#$%`, alphabets `ABCDEF`, or overly short/long strings like `1` or `1234567890123`).
    2. Click **Save**.
- **Expected Result**: Invalid Pin Code values are rejected by client/server validation or restricted cleanly without saving corrupt postal data.

## TC-PR-017: Verify Switching Country Resets State Selection
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: User is on `/profile` → **Address Details** tab.
- **Steps**:
    1. Select `India` in `* Country` and pick a state (e.g., `Andhra Pradesh`) in `State`.
    2. Change `* Country` to a different country (e.g., `United States`).
    3. Inspect the `State` combobox value and dropdown options.
- **Expected Result**: Previously selected Indian state resets/clears automatically and the `State` listbox reloads options for `United States`.

## TC-PR-018: [Staging Bug Verification] Wrong Placeholder on State Dropdown ("Country of Residence")
- **Priority**: Low
- **Type**: Edge / Staging Bug (`BUG-PROF-02`)
- **Pre-conditions**: User clicks **Address Details** tab on `/profile`.
- **Steps**:
    1. Inspect the placeholder text rendered inside the `State` combobox when no state is selected.
- **Expected Result**: Placeholder should read `"State"` or `"Select State"`. *(Known Staging Bug `BUG-PROF-02`: erroneously displays `"Country of Residence"`.)*

---

# 4. Account Actions

## TC-PR-019: Verify Delete Account Warning and Confirmation Modal Trigger
- **Priority**: High
- **Type**: Edge (Non-Destructive)
- **Pre-conditions**: User is on `/profile` → **Basic Details** tab.
- **Steps**:
    1. Scroll below the Basic Details form to the account deletion block.
    2. Verify warning message: `"Permanently delete your account. You will be logged out of web, mobile, and desktop applications immediately."`
    3. Click the **Delete Account** button.
- **Expected Result**: Clicking `Delete Account` does not immediately destroy the account; a confirmation modal/dialog appears asking the user to confirm permanent account deletion.

## TC-PR-020: Verify Delete Account Confirmation & Cancel Flow
- **Priority**: High
- **Type**: Edge (Non-Destructive)
- **Pre-conditions**: Delete Account confirmation modal is open on `/profile`.
- **Steps**:
    1. Click the **Cancel** (or **Close** `X`) button on the confirmation modal.
    2. Verify the user remains logged in on `/profile` and profile data is intact.
    3. *(Manual-only on disposable test account)* Confirming deletion permanently deletes the account and immediately logs the user out across web, mobile, and desktop applications.
- **Expected Result**: Canceling dismisses the confirmation modal with no impact to the session or account; confirming deletion on a disposable test user deletes the account and redirects out of authenticated routes.
