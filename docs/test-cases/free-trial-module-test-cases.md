# Manual Test Cases — Start Free Trial Module

## Module: Start Free Trial & Express Activation Flow
- **Base URL:** `https://staging.bluknox.com`
- **Presentation URL:** `https://staging.bluknox.com/free-trial/ODQ=`
- **Jira Reference:** [BLUK-57](https://idsil-team-vqrt6a3r.atlassian.net/browse/BLUK-57) (*BluKnox Gold: New Free Trial Flow & Complimentary Add-ons Setup*)
- **Exploration Source:** [`docs/free-trial-module-exploration.md`](file:///d:/Bluknox-AI/bluknox-ai-testing/docs/free-trial-module-exploration.md)

---

## 1. Test Case Summary Matrix

| TC ID | Test Case Title | Type | Priority | Component / Scope |
|:---|:---|:---:|:---:|:---|
| **TC-FT-001** | Hero CTA Navigation to Free Trial Page | Positive | High | Landing Hero Entry |
| **TC-FT-002** | Free Trial Presentation Page Badges & 6 Feature List Display | Positive | High | Presentation Page (`/free-trial/ODQ=`) |
| **TC-FT-003** | Trigger Express Activation Modal via Pricing Card CTA | Positive | Highest | Presentation Page |
| **TC-FT-004** | Direct URL Access with Malformed/Missing Referral Parameter | Edge Case | Medium | Routing & Error Handling |
| **TC-FT-005** | Successful New User Account Creation via Free Trial Modal | Positive | Highest | Modal — Create Account (Tab 1) |
| **TC-FT-006** | Real-time Dynamic Password Requirement Checklist Validation | Positive | High | Modal — Create Account (Tab 1) |
| **TC-FT-007** | Search and Select Country in Residence Dropdown | Positive | Medium | Modal — Create Account (Tab 1) |
| **TC-FT-008** | Create Account Empty Submission Form Validation | Negative | Highest | Modal — Create Account (Tab 1) |
| **TC-FT-009** | Create Account Invalid Email Format Validation | Negative | High | Modal — Create Account (Tab 1) |
| **TC-FT-010** | Create Account Password Non-Compliance Validation | Negative | High | Modal — Create Account (Tab 1) |
| **TC-FT-011** | Create Account Password & Confirm Password Mismatch | Negative | High | Modal — Create Account (Tab 1) |
| **TC-FT-012** | Duplicate Email Registration Attempt in Free Trial Modal | Negative | High | Modal — Create Account (Tab 1) |
| **TC-FT-013** | Password Boundary Length Check (11 vs 12 Characters) | Edge Case | Medium | Modal — Create Account (Tab 1) |
| **TC-FT-014** | Name & Email Leading/Trailing Whitespace Trimming | Edge Case | Medium | Modal — Create Account (Tab 1) |
| **TC-FT-015** | Modal Dismissal ('X' Close Button / Escape) & Form Reset | Edge Case | Medium | Modal Lifecycle |
| **TC-FT-016** | Seamless Tab Switching Between Create Account and Sign In | Positive | High | Modal Tab Switcher |
| **TC-FT-017** | Existing Eligible User Sign-In to Activate Free Trial | Positive | Highest | Modal — Sign In (Tab 2) |
| **TC-FT-018** | Sign In Empty Submission Validation | Negative | High | Modal — Sign In (Tab 2) |
| **TC-FT-019** | Sign In with Incorrect Credentials or Non-Existent User | Negative | High | Modal — Sign In (Tab 2) |
| **TC-FT-020** | Repeat Free Trial Abuse Prevention on Ineligible User Sign-In | Negative | Highest | Modal — Sign In (Tab 2) |
| **TC-FT-021** | Trigger 'Forgot password?' Link from Free Trial Modal | Positive | Medium | Modal — Sign In (Tab 2) |
| **TC-FT-022** | Email Address Case-Insensitivity Verification on Sign In | Edge Case | Low | Modal — Sign In (Tab 2) |
| **TC-FT-023** | Rapid Multi-Click Submit Prevention (Debouncing Verification) | Edge Case | Medium | Modal CTA Resilience |

---

## 2. Detailed Test Specifications

### TC-FT-001: Hero CTA Navigation to Free Trial Page
- **Type:** Positive | **Priority:** High
- **Preconditions:** Browser open, user unauthenticated.
- **Steps:**
  1. Navigate to `https://staging.bluknox.com/`
  2. Locate the primary CTA button in the hero section: `Start Free Trial`
  3. Click `Start Free Trial`
- **Expected Result:**
  - Browser seamlessly navigates to `https://staging.bluknox.com/free-trial/ODQ=`
  - HTTP status is 200 and page heading `Start your free trial today` is visible.
- **Verified Playwright Locators:**
  ```typescript
  await page.goto('https://staging.bluknox.com');
  await page.getByRole('button', { name: /Start Free Trial/i }).click();
  await expect(page).toHaveURL(/.*\/free-trial\/ODQ=/);
  ```

---

### TC-FT-002: Free Trial Presentation Page Badges & 6 Feature List Display
- **Type:** Positive | **Priority:** High
- **Preconditions:** User on `/free-trial/ODQ=`
- **Steps:**
  1. Inspect the header badges and subtitle.
  2. Inspect the pricing card badge and headline.
  3. Inspect the 6 major feature highlight items under `You will have access to the following major BluKnox features:`.
- **Expected Result:**
  - Header displays badges: `30-Day Free Trial` and `No Credit Card Required`.
  - Subtitle reads: `Get full access to BluKnox Gold for 30 days completely free—no credit card required.`
  - Pricing card displays: `Instant Trial Activation` and `Total Due Today: $0.00`.
  - All 6 feature items are rendered with their respective Ant Design icons:
    1. `Easy encryption on your PC and phone`
    2. `2 GB of cloud storage space`
    3. `BluKnox app on one mobile device`
    4. `Offline access to secure data`
    5. `Absolute Privacy Shield (APS) data sharing`
    6. `No constraint on amount of locally encrypted data`
- **Verified Playwright Locators:**
  ```typescript
  await expect(page.getByText('30-Day Free Trial')).toBeVisible();
  await expect(page.getByText('No Credit Card Required')).toBeVisible();
  await expect(page.getByText('Total Due Today: $0.00')).toBeVisible();
  await expect(page.getByText('2 GB of cloud storage space')).toBeVisible();
  ```

---

### TC-FT-003: Trigger Express Activation Modal via Pricing Card CTA
- **Type:** Positive | **Priority:** Highest
- **Preconditions:** User on `/free-trial/ODQ=`
- **Steps:**
  1. Locate the CTA button `START 30-DAY FREE TRIAL` on the pricing card.
  2. Click `START 30-DAY FREE TRIAL`.
- **Expected Result:**
  - Ant Design modal dialog (`div[role="dialog"]`) appears smoothly with overlay backdrop.
  - URL remains `https://staging.bluknox.com/free-trial/ODQ=` without page reload.
  - Active tab defaults to `Create Account`.
  - Close button (`.ant-modal-close`) is visible in the upper right.
- **Verified Playwright Locators:**
  ```typescript
  await page.getByRole('button', { name: /START 30-DAY FREE TRIAL/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Create Account', exact: true })).toBeVisible();
  ```

---

### TC-FT-004: Direct URL Access with Malformed/Missing Referral Parameter
- **Type:** Edge Case | **Priority:** Medium
- **Preconditions:** None.
- **Steps:**
  1. Directly navigate to `https://staging.bluknox.com/free-trial/` (missing parameter).
  2. Directly navigate to `https://staging.bluknox.com/free-trial/INVALID_CODE_123` (malformed base64).
- **Expected Result:**
  - Application handles missing or invalid referral hashes gracefully without unhandled client-side runtime errors.
  - Application either gracefully falls back to default free trial presentation or redirects to home/plans page with user notification.

---

### TC-FT-005: Successful New User Account Creation via Free Trial Modal
- **Type:** Positive | **Priority:** Highest
- **Preconditions:** Unregistered valid test email.
- **Steps:**
  1. Open Free Trial express modal.
  2. Under `Create Account` tab, enter valid First Name (e.g. `Alex`) and Last Name (e.g. `Morgan`).
  3. Enter new unique Email (e.g. `bluknox_test_<timestamp>@example.com`).
  4. Select a valid Country (e.g. `United States`).
  5. Enter strong Password meeting all criteria (e.g. `BluKnox@2026Secure`).
  6. Re-enter matching Password in Confirm Password field.
  7. Click `Create Account & Continue`.
- **Expected Result:**
  - Submit button shows loading spinner during network request.
  - Account is provisioned in staging backend.
  - User is navigated to the OTP verification page (`/otp-verification`) with email pre-populated.
- **Verified Playwright Locators:**
  ```typescript
  await page.locator('#expressSignup_first_name').fill('Alex');
  await page.locator('#expressSignup_last_name').fill('Morgan');
  await page.locator('#expressSignup_email').fill(`test_${Date.now()}@example.com`);
  await page.locator('#expressSignup_country').click();
  await page.getByRole('option', { name: 'United States' }).click();
  await page.getByRole('dialog').getByPlaceholder('Password', { exact: true }).fill('BluKnox@2026Secure');
  await page.locator('#expressSignup_confirmPassword').fill('BluKnox@2026Secure');
  await page.getByRole('button', { name: 'Create Account & Continue' }).click();
  ```

---

### TC-FT-006: Real-time Dynamic Password Requirement Checklist Validation
- **Type:** Positive | **Priority:** High
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Focus the Password input field.
  2. Type characters progressively and observe the 5 checklist items:
     - `At least 12 characters`
     - `One uppercase letter`
     - `One lowercase letter`
     - `One number`
     - `One special character`
- **Expected Result:**
  - Each item dynamically updates its visual indicator (e.g. gray/red cross $\rightarrow$ green checkmark) immediately as the corresponding condition is fulfilled.
  - When all 5 rules are met, all checklist items display positive check status.

---

### TC-FT-007: Search and Select Country in Residence Dropdown
- **Type:** Positive | **Priority:** Medium
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Click the `Country of Residence` input field (`#expressSignup_country`).
  2. Type search query `Canada`.
  3. Select `Canada` from the filtered Ant Design dropdown options.
- **Expected Result:**
  - Country input field retains `Canada` as the selected value.
  - Dropdown closes and any previous country validation error is cleared.

---

### TC-FT-008: Create Account Empty Submission Form Validation
- **Type:** Negative | **Priority:** Highest
- **Preconditions:** Express modal open on `Create Account` tab with all input fields blank.
- **Steps:**
  1. Click `Create Account & Continue` button without entering any data.
- **Expected Result:**
  - No network submission is dispatched.
  - Specific inline error messages appear below each mandatory field:
    - First Name: `Please input first name`
    - Last Name: `Please input last name`
    - Email: `Please input email`
    - Country: `Please select your country`
    - Password: `Please input password` & `Password does not meet all requirements.`
    - Confirm Password: `Please confirm password`
  - All input borders turn red (`ant-input-status-error`).
- **Verified Playwright Locators:**
  ```typescript
  await page.getByRole('button', { name: 'Create Account & Continue' }).click();
  await expect(page.getByText('Please input first name')).toBeVisible();
  await expect(page.getByText('Please input last name')).toBeVisible();
  await expect(page.getByText('Please input email')).toBeVisible();
  await expect(page.getByText('Please select your country')).toBeVisible();
  await expect(page.getByText('Please confirm password')).toBeVisible();
  ```

---

### TC-FT-009: Create Account Invalid Email Format Validation
- **Type:** Negative | **Priority:** High
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Fill valid First Name, Last Name, Country, and Password.
  2. Enter invalid email strings into Email field:
     - Case A: `plainaddress`
     - Case B: `missingatsign.com`
     - Case C: `test@domain`
     - Case D: `test@.com`
  3. Click `Create Account & Continue` or tab out of the field.
- **Expected Result:**
  - Validation error displayed: `Please enter a valid email` (or equivalent email format error).
  - Form submission is blocked.

---

### TC-FT-010: Create Account Password Non-Compliance Validation
- **Type:** Negative | **Priority:** High
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Enter valid First Name, Last Name, Country, and Email.
  2. Enter passwords that fail specific rules:
     - Case A: `BluKnox@123` (only 11 characters - fails length rule)
     - Case B: `bluknoxpassword123!` (missing uppercase)
     - Case C: `BLUKNOXPASSWORD123!` (missing lowercase)
     - Case D: `BluKnoxPassword!` (missing number)
     - Case E: `BluKnoxPassword123` (missing special character)
  3. Click `Create Account & Continue`.
- **Expected Result:**
  - Password input exhibits error status.
  - Inline error: `Password does not meet all requirements.`
  - Failing requirement items in checklist remain flagged.
  - Form submission is blocked.

---

### TC-FT-011: Create Account Password & Confirm Password Mismatch
- **Type:** Negative | **Priority:** High
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Enter valid data for all initial fields.
  2. In Password field, enter `BluKnox@2026Secure`.
  3. In Confirm Password field, enter `BluKnox@2026Different`.
  4. Click `Create Account & Continue`.
- **Expected Result:**
  - Inline error message below Confirm Password: `The two passwords that you entered do not match!`
  - Form submission is blocked.

---

### TC-FT-012: Duplicate Email Registration Attempt in Free Trial Modal
- **Type:** Negative | **Priority:** High
- **Preconditions:** Email `existing_user@example.com` already registered in staging.
- **Steps:**
  1. Open Free Trial express modal.
  2. Fill valid names, Country, and valid passwords.
  3. Enter `existing_user@example.com` in the Email field.
  4. Click `Create Account & Continue`.
- **Expected Result:**
  - Backend responds with conflict status (HTTP 400 or 409).
  - UI displays informative error banner/toast: e.g. `Email is already registered. Please sign in instead.`
  - Modal provides direct link or button to switch to the Sign In tab.

---

### TC-FT-013: Password Boundary Length Check (11 vs 12 Characters)
- **Type:** Edge Case | **Priority:** Medium
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Enter an 11-character password meeting all other criteria: `Bluknox@123` (11 chars).
  2. Observe `At least 12 characters` checklist rule.
  3. Append one character to make it 12 characters: `Bluknox@1234` (12 chars).
  4. Observe `At least 12 characters` checklist rule.
- **Expected Result:**
  - At 11 characters: Length rule indicator is invalid/red; submission is blocked.
  - At exactly 12 characters: Length rule indicator switches to valid/green; criteria passes.

---

### TC-FT-014: Name & Email Leading/Trailing Whitespace Trimming
- **Type:** Edge Case | **Priority:** Medium
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Enter First Name with spaces: `  Alex  `.
  2. Enter Last Name with spaces: `  Morgan  `.
  3. Enter Email with spaces: `  test_trimmed@example.com  `.
  4. Complete other fields with valid data and submit.
- **Expected Result:**
  - Client sanitizes and trims outer whitespace.
  - Email format validation does not fail due to outer whitespace.
  - Created profile displays trimmed name `Alex Morgan`.

---

### TC-FT-015: Modal Dismissal ('X' Close Button / Escape) & Form Reset
- **Type:** Edge Case | **Priority:** Medium
- **Preconditions:** Express modal open on `/free-trial/ODQ=`.
- **Steps:**
  1. Type partial data into the Create Account form (e.g. `John` in First Name).
  2. Click the close button (`.ant-modal-close`) in top right.
  3. Verify modal closes completely and background is interactive.
  4. Re-click `START 30-DAY FREE TRIAL` to re-open modal.
- **Expected Result:**
  - Modal closes cleanly without page refresh or freezing.
  - On reopen, form either initializes cleanly or preserves safe non-submitted draft state without visual artifacts.

---

### TC-FT-016: Seamless Tab Switching Between Create Account and Sign In
- **Type:** Positive | **Priority:** High
- **Preconditions:** Express modal open.
- **Steps:**
  1. Click `Sign In` tab button in the modal header.
  2. Verify Sign In form renders (Email, Password, Forgot password, Sign In button).
  3. Click `Create Account` tab button or bottom `Create an account` link.
  4. Verify modal switches back to Create Account form.
- **Expected Result:**
  - Tab transition is instantaneous without layout jumps.
  - Active tab indicator clearly reflects the selected view.
- **Verified Playwright Locators:**
  ```typescript
  await page.getByRole('dialog').getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.locator('#expressLogin_email')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Create Account', exact: true }).click();
  await expect(page.locator('#expressSignup_first_name')).toBeVisible();
  ```

---

### TC-FT-017: Existing Eligible User Sign-In to Activate Free Trial
- **Type:** Positive | **Priority:** Highest
- **Preconditions:** Registered user account that has NOT yet used the 30-day free trial.
- **Steps:**
  1. Open Free Trial express modal and switch to `Sign In` tab.
  2. Enter valid registered email (`<TEST_USER_EMAIL>`).
  3. Enter valid password (`<TEST_USER_PASSWORD>`).
  4. Click `Sign In & Start Free Trial`.
- **Expected Result:**
  - Sign in completes successfully.
  - Free trial entitlement is attached to the user account.
  - User is redirected to Dashboard with active trial banner: `Free Trial: 30 days remaining`.
- **Verified Playwright Locators:**
  ```typescript
  await page.locator('#expressLogin_email').fill('<TEST_USER_EMAIL>');
  await page.locator('#expressLogin_password').fill('<TEST_USER_PASSWORD>');
  await page.getByRole('button', { name: 'Sign In & Start Free Trial' }).click();
  ```

---

### TC-FT-018: Sign In Empty Submission Validation
- **Type:** Negative | **Priority:** High
- **Preconditions:** Express modal open on `Sign In` tab with fields empty.
- **Steps:**
  1. Click `Sign In & Start Free Trial` button.
- **Expected Result:**
  - Form submission is blocked.
  - Inline error messages appear:
    - Email: `Please input email`
    - Password: `Please input password`
  - Input field borders turn red.
- **Verified Playwright Locators:**
  ```typescript
  await page.getByRole('button', { name: 'Sign In & Start Free Trial' }).click();
  await expect(page.getByText('Please input email')).toBeVisible();
  await expect(page.getByText('Please input password')).toBeVisible();
  ```

---

### TC-FT-019: Sign In with Incorrect Credentials or Non-Existent User
- **Type:** Negative | **Priority:** High
- **Preconditions:** Express modal open on `Sign In` tab.
- **Steps:**
  1. Enter valid email format with wrong password (e.g. `WrongPass@123`).
  2. Click `Sign In & Start Free Trial`.
- **Expected Result:**
  - Authentication request fails.
  - Clear error notification is presented (e.g. `Invalid email or password`).
  - User remains on the modal; password field is highlighted.

---

### TC-FT-020: Repeat Free Trial Abuse Prevention on Ineligible User Sign-In
- **Type:** Negative | **Priority:** Highest
- **Preconditions:** User account with a previously consumed or expired free trial.
- **Steps:**
  1. Open Free Trial express modal on `Sign In` tab.
  2. Enter credentials for the account with expired trial.
  3. Click `Sign In & Start Free Trial`.
- **Expected Result:**
  - System verifies trial eligibility before granting trial access.
  - User is informed that their account has already utilized the 30-day trial (e.g. `You have already used your free trial. Please choose a subscription plan to continue.`).
  - System routes user to the Subscription/Plans checkout page.

---

### TC-FT-021: Trigger 'Forgot password?' Link from Free Trial Modal
- **Type:** Positive | **Priority:** Medium
- **Preconditions:** Express modal open on `Sign In` tab.
- **Steps:**
  1. Locate and click `Forgot password?` button.
- **Expected Result:**
  - User is navigated to the `/forgot-password` recovery page (or password reset dialog opens).
  - Recovery flow allows entering email to receive password reset link.
- **Verified Playwright Locators:**
  ```typescript
  await page.getByRole('button', { name: 'Forgot password?' }).click();
  ```

---

### TC-FT-022: Email Address Case-Insensitivity Verification on Sign In
- **Type:** Edge Case | **Priority:** Low
- **Preconditions:** User registered with lowercase email `user@example.com`.
- **Steps:**
  1. In `Sign In` tab, enter email in mixed/uppercase: `UsEr@ExAmPlE.cOm`.
  2. Enter valid password.
  3. Click `Sign In & Start Free Trial`.
- **Expected Result:**
  - Email is treated case-insensitively and login succeeds without error.

---

### TC-FT-023: Rapid Multi-Click Submit Prevention (Debouncing Verification)
- **Type:** Edge Case | **Priority:** Medium
- **Preconditions:** Express modal open with filled valid registration or login data.
- **Steps:**
  1. Rapidly click the submit CTA button 3 times in quick succession (< 200ms intervals).
- **Expected Result:**
  - Submit button is disabled / set to loading state on the first click.
  - Only a single HTTP network request is dispatched to prevent duplicate user creation or duplicate billing/trial events.
