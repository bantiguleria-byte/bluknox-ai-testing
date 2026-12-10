# Manual Test Cases: BluKnox Gold Free Trial & Add-ons (Epic BLUK-57)

## 1. Overview
This document specifies the manual test cases generated for **Epic [BLUK-57](https://idsil-team-vqrt6a3r.atlassian.net/browse/BLUK-57)** in Jira (*BluKnox Gold: New Free Trial Flow & Complimentary Add-ons Setup*).

All UI interactions, form fields, validation states, and locators are empirically verified against the live staging application via browser subagent exploration documented in [`docs/free-trial-module-exploration.md`](file:///d:/Bluknox-AI/bluknox-ai-testing/docs/free-trial-module-exploration.md).

- **Base URL:** `https://staging.bluknox.com`
- **Free Trial Presentation Route:** `https://staging.bluknox.com/free-trial/ODQ=`
- **Test Strategy:** Page Object Model (POM) aligned, covering Positive, Negative, and Edge/Boundary conditions.

---

## 2. Test Case Matrix

| Jira Key | TC ID | Title | Category | Priority | Staging Verification |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **BLUK-130** | `TC-BLUK57-01` | Successful 30-Day Free Trial Activation via Express Signup Modal | Positive | Highest | Live Verified |
| **BLUK-130** | `TC-BLUK57-01A` | Free Trial Presentation Page Badges & 6 Feature List Display | Positive | High | Live Verified |
| **BLUK-130** | `TC-BLUK57-01B` | Real-time Dynamic Password Requirement Checklist Live Validation | Positive | High | Live Verified |
| **BLUK-130** | `TC-BLUK57-01C` | Express Modal Empty Submission Mandatory Field Validations | Negative | Highest | Live Verified |
| **BLUK-130** | `TC-BLUK57-01D` | Express Modal Password Non-Compliance & Mismatch Validations | Negative | High | Live Verified |
| **BLUK-131** | `TC-BLUK57-02` | Full Entitlement Access During Active Trial (Download & Share) | Positive | Highest | Staging Backend |
| **BLUK-132** | `TC-BLUK57-03` | Trial Status and Expiration Countdown Display in UI | Positive | High | Staging Dashboard |
| **BLUK-133** | `TC-BLUK57-04` | Auto-Conversion to Paid Subscription on Day 30 | Positive | Highest | Billing Webhook |
| **BLUK-134** | `TC-BLUK57-05` | In-Trial Self-Service Upgrade to Paid Plan Before Day 30 | Positive | High | Billing Portal |
| **BLUK-135** | `TC-BLUK57-06` | Repeat Free Trial Abuse Prevention on Existing/Expired Account | Negative | Highest | Live Verified |
| **BLUK-135** | `TC-BLUK57-06A` | Existing Eligible User Sign-In Activation via Express Modal | Positive | High | Live Verified |
| **BLUK-135** | `TC-BLUK57-06B` | Sign In Tab Empty Submission Validations & Auth Error Handling | Negative | High | Live Verified |
| **BLUK-136** | `TC-BLUK57-07` | Auto-Conversion Payment Failure on Day 30 (Declined Card) | Negative | High | Billing Webhook |
| **BLUK-137** | `TC-BLUK57-08` | Feature Lock-out Upon Trial Expiration Without Payment Method | Negative | Highest | Access Control |
| **BLUK-138** | `TC-BLUK57-09` | Add-on Purchase Failure During Trial Does Not Terminate Trial | Negative | Medium | Resilience |
| **BLUK-139** | `TC-BLUK57-10` | Immediate Trial Cancellation by User Before Day 30 | Positive | Medium | Account Settings |
| **BLUK-140** | `TC-BLUK57-11` | Exact Boundary Expiration (Day 30 23:59:59 vs Day 31 00:00:00) | Boundary | High | System Clock/Cron |
| **BLUK-141** | `TC-BLUK57-12` | Month-End and Leap Year Boundary Calculation | Edge Case | Medium | Backend Logic |
| **BLUK-142** | `TC-BLUK57-13` | Preserving Trial Duration When Add-On is Purchased | Positive | High | Entitlement Engine |
| **BLUK-143** | `TC-BLUK57-14` | Client Timezone vs Server UTC Discrepancy | Edge Case | Medium | Localization |
| **BLUK-144** | `TC-BLUK57-15` | Data Retention & Safe Custody of Encrypted Files Post-Expiration | Edge Case | Highest | Data Preservation |
| **BLUK-57**  | `TC-BLUK57-16` | Modal Lifecycle, Backdrop Dismissal, and Reopen State | Edge Case | Medium | Live Verified |
| **BLUK-57**  | `TC-BLUK57-17` | Rapid Multi-Click Submit Prevention (Debouncing Check) | Edge Case | Medium | Live Verified |

---

## 3. Detailed Specifications

### TC-BLUK57-01: Successful 30-Day Free Trial Activation via Express Signup Modal (BLUK-130)
- **Category:** Positive / Activation | **Priority:** Highest (P1)
- **Preconditions:** New, unverified user email.
- **Steps:**
  1. Navigate to landing page `https://staging.bluknox.com/`.
  2. Click primary CTA `Start Free Trial` in hero section.
  3. Verify navigation to `/free-trial/ODQ=`.
  4. Click `START 30-DAY FREE TRIAL` button on Instant Trial Activation pricing card.
  5. In the Express Activation dialog under `Create Account` tab:
     - Enter First Name: `Alex`
     - Enter Last Name: `Morgan`
     - Enter Email: `bluknox_trial_<timestamp>@example.com`
     - Select Country of Residence: `United States`
     - Enter Password: `BluKnox@2026Secure` (meets all 5 requirements)
     - Enter Confirm Password: `BluKnox@2026Secure`
  6. Click `Create Account & Continue`.
- **Expected Results:**
  - Submit button shows loading state during network request.
  - User is navigated to OTP verification page (`/otp-verification`).
  - Upon OTP confirmation, user subscription status is set to `trialing`.
  - `trial_start` is recorded as current UTC timestamp; `trial_end` = `trial_start` + 30 days.
  - Zero charge is billed (Total Due Today: $0.00).
- **Verified Playwright Locators:**
  ```typescript
  await page.goto('https://staging.bluknox.com');
  await page.getByRole('button', { name: /Start Free Trial/i }).click();
  await page.getByRole('button', { name: /START 30-DAY FREE TRIAL/i }).click();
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

### TC-BLUK57-01A: Free Trial Presentation Page Badges & 6 Feature List Display (BLUK-130)
- **Category:** Positive / UI Visibility | **Priority:** High (P2)
- **Preconditions:** Unauthenticated browser session.
- **Steps:**
  1. Navigate to `https://staging.bluknox.com/free-trial/ODQ=`.
  2. Inspect header badges, subtitle, and pricing card summary.
  3. Inspect the 6 feature items under `You will have access to the following major BluKnox features:`.
- **Expected Results:**
  - Badges visible: `30-Day Free Trial` and `No Credit Card Required`.
  - Headline reads: `Start your free trial today`.
  - Pricing card shows: `Instant Trial Activation` and `Total Due Today: $0.00`.
  - All 6 feature cards render with icons:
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

### TC-BLUK57-01B: Real-time Dynamic Password Requirement Checklist Live Validation (BLUK-130)
- **Category:** Positive / Form Validation | **Priority:** High (P2)
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Focus Password input field.
  2. Type progressively:
     - Step a: Type `bluknox` $\rightarrow$ verifies lowercase rule turns green.
     - Step b: Type `B` $\rightarrow$ verifies uppercase rule turns green.
     - Step c: Type `123` $\rightarrow$ verifies number rule turns green.
     - Step d: Type `@` $\rightarrow$ verifies special character rule turns green.
     - Step e: Complete string to 12 characters `BluKnox@2026` $\rightarrow$ verifies length rule turns green.
- **Expected Results:**
  - All 5 checklist items dynamically transition from unfulfilled to fulfilled in real-time.
  - When all 5 rules are met, all indicators show green success marks.

---

### TC-BLUK57-01C: Express Modal Empty Submission Mandatory Field Validations (BLUK-130)
- **Category:** Negative / Form Validation | **Priority:** Highest (P1)
- **Preconditions:** Express modal open on `Create Account` tab with all fields blank.
- **Steps:**
  1. Click `Create Account & Continue` button without entering data.
- **Expected Results:**
  - Form submission is blocked; no network request is fired.
  - Inline error messages appear:
    - First Name: `Please input first name`
    - Last Name: `Please input last name`
    - Email: `Please input email`
    - Country: `Please select your country`
    - Password: `Please input password` & `Password does not meet all requirements.`
    - Confirm Password: `Please confirm password`
  - Input field borders highlight red (`ant-input-status-error`).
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

### TC-BLUK57-01D: Express Modal Password Non-Compliance & Mismatch Validations (BLUK-130)
- **Category:** Negative / Form Validation | **Priority:** High (P2)
- **Preconditions:** Express modal open on `Create Account` tab.
- **Steps:**
  1. Fill valid names, email, and country.
  2. Test Non-compliance: Enter `Short@1` (only 7 characters) in Password.
  3. Click `Create Account & Continue`.
  4. Verify error: `Password does not meet all requirements.`
  5. Test Mismatch: Enter valid `BluKnox@2026Secure` in Password and `BluKnox@2026Diff` in Confirm Password.
  6. Click `Create Account & Continue`.
- **Expected Results:**
  - Non-compliance blocks submission and highlights failing checklist rules.
  - Password mismatch displays inline error: `The two passwords that you entered do not match!`.

---

### TC-BLUK57-02: Full Entitlement Access During Active Trial (BLUK-131)
- **Category:** Positive / Entitlements | **Priority:** Highest (P1)
- **Preconditions:** Authenticated user with an active 30-day trial (`trialing`).
- **Steps:**
  1. Navigate to Files section on staging web app.
  2. Upload and encrypt a test file (e.g. `test_upload.txt`, 1 MB) to BluKnox cloud storage.
  3. Generate a public/protected share link using Absolute Privacy Shield (APS).
  4. Access the share link from an incognito session and download the encrypted file.
  5. Verify decrypted file integrity and checksum match the original file.
- **Expected Results:**
  - File encryption, upload, share link creation, and external download succeed without restriction.
  - Cloud storage meter reflects used space against 2 GB trial quota.
  - Zero paywall or upgrade-prompt blocks encountered during core operations.

---

### TC-BLUK57-03: Trial Status and Expiration Countdown Display in UI (BLUK-132)
- **Category:** Positive / UI Visibility | **Priority:** High (P2)
- **Preconditions:** User on Day 1, Day 15, and Day 29 of active trial.
- **Steps:**
  1. Log in to web application.
  2. Inspect the navigation header, dashboard banner, and `/subscription` page.
- **Expected Results:**
  - Header displays active trial badge: `Free Trial`.
  - Dashboard banner clearly shows remaining duration: `Free Trial: X days remaining`.
  - Prominent upgrade CTA button is available: `Upgrade Plan`.
  - Subscription page lists plan as `BluKnox Gold (Trial)` with renewal/expiration date formatted in user local timezone.

---

### TC-BLUK57-04: Auto-Conversion to Paid Subscription on Day 30 (BLUK-133)
- **Category:** Positive / Billing | **Priority:** Highest (P1)
- **Preconditions:** User with valid payment method added during trial, reaching Day 30 23:59:59 UTC.
- **Steps:**
  1. Trigger billing renewal cron job / Stripe webhook for Day 30 trial expiration.
  2. Inspect Stripe charge event and user database record.
  3. Refresh user dashboard session.
- **Expected Results:**
  - Stripe automatically charges the recurring subscription fee ($X.XX).
  - User status transitions seamlessly from `trialing` to `active`.
  - Trial countdown banner disappears; dashboard reflects active paid tier.
  - Automated billing confirmation receipt is dispatched to user email.

---

### TC-BLUK57-05: In-Trial Self-Service Upgrade to Paid Plan Before Day 30 (BLUK-134)
- **Category:** Positive / Upgrade | **Priority:** High (P2)
- **Preconditions:** User with active trial on Day 10.
- **Steps:**
  1. Log in to application and navigate to `/subscription`.
  2. Click `Upgrade Plan`.
  3. Select annual or monthly paid tier and complete Stripe checkout.
  4. Verify immediate profile status.
- **Expected Results:**
  - User status transitions immediately from `trialing` to `active`.
  - Remaining trial days are credited or seamlessly absorbed into paid billing cycle.
  - Storage allocation expands to the selected paid tier limit (e.g. 50 GB or 1 TB).

---

### TC-BLUK57-06: Repeat Free Trial Abuse Prevention on Existing/Expired Account (BLUK-135)
- **Category:** Negative / Security | **Priority:** Highest (P1)
- **Preconditions:** Registered user account whose 30-day trial has previously expired or converted.
- **Steps:**
  1. Open Free Trial presentation page `/free-trial/ODQ=`.
  2. Click `START 30-DAY FREE TRIAL`.
  3. Switch to `Sign In` tab in express modal.
  4. Enter credentials of the user with expired trial (`user_expired@example.com`).
  5. Click `Sign In & Start Free Trial`.
- **Expected Results:**
  - Backend subscription validator detects prior trial consumption.
  - User is not enrolled in a second free trial.
  - UI displays an error notice: `You have already used your free trial. Please choose a subscription plan to continue.`
  - User is directed to `/subscription` plan selection page.

---

### TC-BLUK57-06A: Existing Eligible User Sign-In Activation via Express Modal (BLUK-135)
- **Category:** Positive / Activation | **Priority:** High (P2)
- **Preconditions:** Existing registered account that has NEVER activated a trial or paid plan.
- **Steps:**
  1. Open Free Trial express modal on `/free-trial/ODQ=`.
  2. Switch to `Sign In` tab.
  3. Enter valid email and password.
  4. Click `Sign In & Start Free Trial`.
- **Expected Results:**
  - User is authenticated successfully.
  - 30-day Gold trial entitlement is provisioned to the account.
  - User is redirected to Dashboard displaying active trial badge.
- **Verified Playwright Locators:**
  ```typescript
  await page.getByRole('dialog').getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.locator('#expressLogin_email').fill('<VALID_ELIGIBLE_EMAIL>');
  await page.locator('#expressLogin_password').fill('<VALID_PASSWORD>');
  await page.getByRole('button', { name: 'Sign In & Start Free Trial' }).click();
  ```

---

### TC-BLUK57-06B: Sign In Tab Empty Submission Validations & Auth Error Handling (BLUK-135)
- **Category:** Negative / Form Validation | **Priority:** High (P2)
- **Preconditions:** Express modal open on `Sign In` tab.
- **Steps:**
  1. Leave fields empty and click `Sign In & Start Free Trial`.
  2. Verify inline error messages appear below Email and Password.
  3. Enter valid email with an incorrect password and submit.
  4. Verify authentication failure feedback.
- **Expected Results:**
  - Empty submit shows: `Please input email` and `Please input password`.
  - Wrong password shows auth error notification (e.g. `Invalid email or password`).
- **Verified Playwright Locators:**
  ```typescript
  await page.getByRole('button', { name: 'Sign In & Start Free Trial' }).click();
  await expect(page.getByText('Please input email')).toBeVisible();
  await expect(page.getByText('Please input password')).toBeVisible();
  ```

---

### TC-BLUK57-07: Auto-Conversion Payment Failure on Day 30 (Declined Card) (BLUK-136)
- **Category:** Negative / Billing | **Priority:** High (P2)
- **Preconditions:** User on Day 30 with an expired/declined credit card on file.
- **Steps:**
  1. Simulate charge failure (Stripe `invoice.payment_failed` event) at end of trial.
  2. Inspect account status and user notifications.
  3. User logs in to web app.
- **Expected Results:**
  - Account enters a 3-day grace period (`past_due`).
  - Prominent banner alerts user: `Payment failed. Please update payment method to retain access.`
  - Automated payment failure notification email dispatched with update link.

---

### TC-BLUK57-08: Feature Lock-out Upon Trial Expiration Without Payment Method (BLUK-137)
- **Category:** Negative / Access Control | **Priority:** Highest (P1)
- **Preconditions:** User whose 30-day trial expired without adding a payment method.
- **Steps:**
  1. Log in to web app on Day 31.
  2. Attempt to upload a new file.
  3. Attempt to generate an APS share link.
- **Expected Results:**
  - Write and share operations are blocked with modal/paywall: `Your free trial has expired. Subscribe to continue using BluKnox.`
  - Existing uploaded files remain readable/downloadable in read-only mode during the 30-day retention custody period.

---

### TC-BLUK57-09: Add-on Purchase Failure During Trial Does Not Terminate Trial (BLUK-138)
- **Category:** Negative / Resilience | **Priority:** Medium (P3)
- **Preconditions:** Active trial user on Day 12 attempting to purchase additional storage add-on.
- **Steps:**
  1. Navigate to Add-ons section.
  2. Attempt to purchase extra 10 GB add-on using a declined test card.
- **Expected Results:**
  - Add-on transaction fails with clear card error message.
  - Active base free trial remains completely unaffected and valid (`trialing`).
  - Trial countdown remains at 18 days remaining.

---

### TC-BLUK57-10: Immediate Trial Cancellation by User Before Day 30 (BLUK-139)
- **Category:** Positive / Cancellation | **Priority:** Medium (P3)
- **Preconditions:** User with active trial on Day 14.
- **Steps:**
  1. Navigate to `/subscription` settings.
  2. Click `Cancel Free Trial`.
  3. Confirm cancellation in warning modal.
- **Expected Results:**
  - Confirmation prompt warns user that immediate access will be revoked.
  - Upon confirmation, account status updates to `cancelled`.
  - User is not charged at Day 30.

---

### TC-BLUK57-11: Exact Boundary Expiration (Day 30 23:59:59 vs Day 31 00:00:00) (BLUK-140)
- **Category:** Boundary Edge Case | **Priority:** High (P2)
- **Preconditions:** User session active at exact boundary timestamp (`trial_end`).
- **Steps:**
  1. Perform encrypted file upload at Day 30 23:59:58 UTC.
  2. Perform second upload at Day 31 00:00:02 UTC without payment method.
- **Expected Results:**
  - First upload succeeds (active trial window).
  - Second upload is blocked with expiration paywall (boundary correctly respected).

---

### TC-BLUK57-12: Month-End and Leap Year Boundary Calculation (BLUK-141)
- **Category:** Date Calculation Edge Case | **Priority:** Medium (P3)
- **Preconditions:** Account created on Jan 31 or Feb 28/29 (leap year).
- **Steps:**
  1. Create account and activate trial on January 31 at 12:00:00 UTC.
  2. Verify calculated `trial_end` timestamp.
- **Expected Results:**
  - System adds exact 30 calendar days ($30 \times 86,400$ seconds): March 2 at 12:00:00 UTC.
  - Date calculation does not produce `NaN`, invalid date strings, or crash month-end transitions.

---

### TC-BLUK57-13: Preserving Trial Duration When Add-On is Purchased (BLUK-142)
- **Category:** Positive / Add-on Billing | **Priority:** High (P2)
- **Preconditions:** User on Day 5 of trial purchases a valid complimentary or paid add-on.
- **Steps:**
  1. Complete add-on checkout.
  2. Inspect `trial_end` in database and UI countdown banner.
- **Expected Results:**
  - Base trial duration remains intact (25 days remaining).
  - Add-on billing is prorated or attached as an active add-on without resetting or reducing base trial days.

---

### TC-BLUK57-14: Client Timezone vs Server UTC Discrepancy (BLUK-143)
- **Category:** Localization Edge Case | **Priority:** Medium (P3)
- **Preconditions:** User in UTC+12 (Fiji/Auckland) vs UTC-10 (Hawaii).
- **Steps:**
  1. Log in from client with UTC+12 browser timezone.
  2. Check expiration countdown in UI.
- **Expected Results:**
  - Server canonical expiration strictly follows UTC timestamp.
  - Client UI displays countdown accurately ("X days, Y hours remaining") without off-by-one calendar day skew.

---

### TC-BLUK57-15: Data Retention & Safe Custody of Encrypted Files Post-Expiration (BLUK-144)
- **Category:** Edge Case / Data Preservation | **Priority:** Highest (P1)
- **Preconditions:** Trial expired 15 days ago; user has not subscribed.
- **Steps:**
  1. User logs in during 30-day retention custody window.
  2. Inspect previously encrypted files.
  3. Attempt file export/download.
- **Expected Results:**
  - Files are intact and not permanently deleted before retention window expires.
  - Safe custody export allows user to download encrypted data.
  - Prominent banner states retention policy countdown (e.g. `Your files will be retained for 15 more days`).

---

### TC-BLUK57-16: Modal Lifecycle, Backdrop Dismissal, and Reopen State (BLUK-57)
- **Category:** Edge Case / UX Resilience | **Priority:** Medium (P3)
- **Preconditions:** User on `/free-trial/ODQ=`.
- **Steps:**
  1. Click `START 30-DAY FREE TRIAL` to open modal.
  2. Enter partial data in Create Account form (First Name: `John`).
  3. Click close button (`.ant-modal-close`) or click outside modal backdrop.
  4. Verify modal is fully dismissed.
  5. Click `START 30-DAY FREE TRIAL` again.
- **Expected Results:**
  - Modal closes smoothly without freezing or leaving backdrop masks.
  - Reopened modal renders in a clean, consistent state ready for user input.
- **Verified Playwright Locators:**
  ```typescript
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  ```

---

### TC-BLUK57-17: Rapid Multi-Click Submit Prevention (Debouncing Check) (BLUK-57)
- **Category:** Edge Case / Form Resilience | **Priority:** Medium (P3)
- **Preconditions:** Express modal open with valid registration or sign-in details filled.
- **Steps:**
  1. Rapidly click submit CTA button 3 times in quick succession (< 200ms intervals).
- **Expected Results:**
  - Submit button immediately enters disabled/loading state upon the first click.
  - Only one single HTTP request is dispatched to the backend.
  - Prevents race conditions, duplicate user creation, or duplicate trial provisioning events.
