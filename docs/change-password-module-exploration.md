# BluKnox — Change Password Module Live Exploration

**Date:** 2026-12-03  
**Explorer:** Playwright DOM, Validation & E2E Re-Login Exploration (`https://staging.bluknox.com/change-password`)  
**Isolation Strategy:** Brand-new test users created via `/signup` (`SignupPage.registerNewUser()`) — never modifies shared test account credentials  
**Scope:** Change Password Tab (`User Profile > Change password`, `/change-password`)

---

## 1. Navigation, Layout & Route Guard

* **Sidebar Entry on `/profile`:** Link `Change Password` (between `Redeem Gift` and `Training Material`) navigates cleanly to `/change-password`.
* **URL:** `https://staging.bluknox.com/change-password`
* **Breadcrumb:** `User Profile > Change password`
* **Section Heading:** `Change Password` (`level="4"`)
* **Unauthenticated Access:** Visiting `/change-password` without an active session redirects cleanly to `https://staging.bluknox.com/login`.

---

## 2. Form Fields & DOM Inventory (`main`)

| Element | ID / Selector | Type / Attributes | Eye Toggle | Validation Rules Observed |
|---|---|---|---|---|
| `* Old Password` | `#old_password` (`placeholder="Enter Old Password"`) | `type="password"`, `aria-required="true"` | `.ant-input-password-icon` (1st) switches `password` ↔ `text` | Empty submit: `"Please Enter Old Password!"` |
| `* New Password` | `#new_password` (`placeholder="Enter New Password"`) | `type="password"`, `aria-required="true"` | `.ant-input-password-icon` (2nd) switches `password` ↔ `text` | Empty submit: `"Please Enter New Password!"`<br>Invalid complexity / `<12` chars: `"Password must be at least 12 characters and include uppercase, lowercase, number, and special character"` |
| `* Confirm Password` | `#confirm_password` (`placeholder="Enter Confirm Password"`) | `type="password"`, `aria-required="true"` | `.ant-input-password-icon` (3rd) switches `password` ↔ `text` | Empty submit: `"Please confirm your password!"`<br>Mismatch: `"Passwords do not match!"` |
| `Save` Button | `main` → `button "Save"` (`type="submit"`) | Enabled on load (`disabled: false`) | — | Triggers `POST /api/auth/change_password/` when client validation passes (except same-password edge case below) |

---

## 3. API Behavior & Observed Application Defect

1. **Wrong Old Password (`POST /api/auth/change_password/`):**
   * Returns HTTP **`400`**: `{"message":"Invalid old password.","status":false}`
   * Toast (`.ant-message-notice-content`): **`"Invalid old password."`**
2. **Valid Password Change (`POST /api/auth/change_password/`):**
   * Request payload: `{"old_password":"...","new_password":"...","confirm_password":"..."}`
   * Returns HTTP **`200`**: `{"status":true,"status_code":200,"message":"Password changed successfully."}`
   * Toast: **`"Password changed successfully."`**
   * User remains logged in on `/change-password` (fields keep their entered values).
   * Fresh `/login` verification confirms:
     * **Old password** is rejected (`400`, `"Invalid credentials. 3 attempts left."`)
     * **New password** succeeds (`200`, `"Logged In Successfully"`)
3. **Confirmed Edge-Case UI Bug (`BUG-CP-01` — Same Old & New Password):**
   * When `#old_password`, `#new_password`, and `#confirm_password` all contain the **exact same password** and the user clicks **Save**:
     * No field validation error renders (`errs: []`),
     * **No API call** is sent to `/api/auth/change_password/`,
     * Yet the UI still displays the success toast **`"Password changed successfully."`**.

---

## 4. Suggested Playwright Locators

```typescript
const main                 = page.locator('main');
const sidebarChangePwLink  = page.getByRole('link', { name: /Change Password/i }).first();
const heading              = main.getByRole('heading', { name: 'Change Password' });
const oldPasswordInput     = page.locator('#old_password');
const newPasswordInput     = page.locator('#new_password');
const confirmPasswordInput = page.locator('#confirm_password');
const passwordEyeToggles   = main.locator('.ant-input-password-icon');
const saveButton           = main.getByRole('button', { name: 'Save' });
const fieldErrors          = main.locator('.ant-form-item-explain-error');
const toastMessages        = page.locator('.ant-message-notice-content');
```
