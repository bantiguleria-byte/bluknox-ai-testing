# Manual Test Cases: Change Password Module (New-User Isolated)

**Route:** `/profile` → sidebar `Change Password` → `/change-password` (`https://staging.bluknox.com/change-password`)  
**Reference Exploration:** [change-password-module-exploration.md](../change-password-module-exploration.md)  
**Isolation Policy:** All authenticated tests first create a brand-new user via `/signup` (`SignupPage.registerNewUser()`) so shared account credentials are never modified.

---

# 1. Positive Test Cases

## TC-CP-001: Verify New User Creation & Sidebar Navigation to Change Password
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Register and authenticate as a brand-new user via `/signup`.
- **Steps**:
    1. Navigate to `/profile` with the newly created user.
    2. Click **Change Password** in the left Profile sidebar.
    3. Verify redirect to `/change-password`, breadcrumb `User Profile > Change password`, heading `Change Password`, fields `#old_password` (`Enter Old Password`), `#new_password` (`Enter New Password`), `#confirm_password` (`Enter Confirm Password`), 3 eye toggle icons, and enabled `Save` button.
- **Expected Result**: User reaches `/change-password` cleanly with all expected labels, inputs, visibility icons, and `Save` button visible.

## TC-CP-002: Verify Valid Password Change Persists & Enforces New Password on Re-Login
- **Priority**: High
- **Type**: Positive (E2E)
- **Pre-conditions**: Register and authenticate a brand-new user (`initialPassword`) via `/signup` and open `/change-password`.
- **Steps**:
    1. Enter `initialPassword` in `* Old Password`.
    2. Enter a compliant new password (`UpdatedPw@999!`) in `* New Password` and `* Confirm Password`.
    3. Click **Save** and wait for `POST /api/auth/change_password/`.
    4. In a fresh unauthenticated context, attempt `/login` with `initialPassword`, then with `UpdatedPw@999!`.
- **Expected Result**: `POST /api/auth/change_password/` returns HTTP `200` with `"Password changed successfully."` toast; re-login with the old password fails (`400` `"Invalid credentials..."`) while re-login with the new password succeeds (`200`).

## TC-CP-003: Verify Password Masking / Eye-Icon Visibility Toggles
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: New user is created and on `/change-password`.
- **Steps**:
    1. Enter sample text in `#old_password`, `#new_password`, and `#confirm_password`.
    2. Confirm default `type="password"` on each input.
    3. Click each `.ant-input-password-icon` toggle and confirm `type="text"`, then click again to restore `type="password"`.
- **Expected Result**: All three eye icons independently toggle masked (`password`) and plain-text (`text`) display cleanly.

---

# 2. Negative Test Cases

## TC-CP-004: Verify Empty Form Submission Shows All Required Field Errors
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: New user is created and on `/change-password` with all inputs empty.
- **Steps**:
    1. Leave `#old_password`, `#new_password`, and `#confirm_password` blank.
    2. Click **Save**.
- **Expected Result**: Zero `/api/auth/change_password/` API requests fire; AntD inline validation displays `"Please Enter Old Password!"`, `"Please Enter New Password!"`, and `"Please confirm your password!"`.

## TC-CP-005: Verify Weak Password Complexity & Confirm Password Mismatch Validation
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: New user is created and on `/change-password`.
- **Steps**:
    1. Enter the new user's valid password in `* Old Password`.
    2. Enter weak string `weak123` in `* New Password` and different value `different123` in `* Confirm Password`.
    3. Click **Save** (or inspect validation errors).
- **Expected Result**: Client validation displays `"Password must be at least 12 characters and include uppercase, lowercase, number, and special character"` and `"Passwords do not match!"` without calling `/api/auth/change_password/`.

## TC-CP-006: Verify Wrong Old Password Rejection & Current Password Preservation
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: New user is created (`initialPassword`) and on `/change-password`.
- **Steps**:
    1. Enter an incorrect string (`WrongOld@1234!`) in `* Old Password`.
    2. Enter valid compliant `UpdatedPw@999!` in `* New Password` and `* Confirm Password`.
    3. Click **Save**.
- **Expected Result**: `POST /api/auth/change_password/` returns HTTP `400` and error toast `"Invalid old password."` renders; password remains `initialPassword`.

---

# 3. Edge Test Cases

## TC-CP-007: Verify Same Old & New Password Submission Guard (Known Staging Bug BUG-CP-01)
- **Priority**: Medium
- **Type**: Edge (`test.fail` / Expected Failure while BUG-CP-01 is open)
- **Pre-conditions**: New user is created (`initialPassword`) and on `/change-password`.
- **Steps**:
    1. Enter `initialPassword` in `* Old Password`, `* New Password`, and `* Confirm Password`.
    2. Click **Save**.
- **Expected Result**: Application should reject changing to the exact same password with a clear validation warning or backend error — **Observed Staging Bug (`BUG-CP-01`):** skips the API call (`resp: NONE`) and misleadingly displays `"Password changed successfully."`.

## TC-CP-008: Verify Unauthenticated Access to /change-password Redirects to Login
- **Priority**: Medium
- **Type**: Edge / Security
- **Pre-conditions**: Fresh browser context with cleared cookies and storageState.
- **Steps**:
    1. Navigate directly to `https://staging.bluknox.com/change-password`.
    2. Observe navigation behavior.
- **Expected Result**: Unauthenticated user cannot view the Change Password form and is redirected cleanly to `/login`.
