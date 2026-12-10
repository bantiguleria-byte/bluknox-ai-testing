# Manual Test Cases: Customer Service (Contact Us) Module

**Route:** `/profile` → sidebar `Customer Service` → `/contact-us` (`https://staging.bluknox.com/contact-us`)  
**Reference Exploration:** [customer-service-module-exploration.md](../customer-service-module-exploration.md)  
**Non-Spam Policy:** Because valid submission triggers `POST /api/product_requests/` to email the `bluknox.com` team, live email delivery should only be triggered manually or with a safely intercepted/verified staging guard so shared team inboxes are not spammed.

---

# 1. Positive Test Cases

## TC-CS-001: Verify Authenticated Sidebar Navigation, Address/Phone Cards & Form Layout
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is authenticated on `/profile` or `/orders`.
- **Steps**:
    1. Dismiss any `Primary Subscription Notice` modal if shown.
    2. Click **Customer Service** in the left Profile sidebar.
    3. Verify redirect to `/contact-us` and visibility of `Contact Us` (`H4`), `Our Address` (`Blucygnus, Inc.`, `800 N. State St, Ste 402`, `Dover, DE 19901`), `Phone` (`+1 (302) 302-3454`), inputs `#name`, `.react-tel-input input[type="tel"]` (`+1`), `#email`, `#message`, notice `"Submitting a message sends email to the bluknox.com team."`, and `Submit` button.
- **Expected Result**: All Customer Service info cards and Contact Us form controls render accurately.

## TC-CS-002: Verify Public / Unauthenticated Direct Access to /contact-us
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: Fresh unauthenticated browser context (`storageState` cleared).
- **Steps**:
    1. Navigate directly to `https://staging.bluknox.com/contact-us`.
    2. Verify `Contact Us` heading and form render without redirecting to `/login`.
- **Expected Result**: Public visitors can access Customer Service directly without logging in.

## TC-CS-003: Verify Valid Inquiry Request Payload Format (Non-Spamming Request Check)
- **Priority**: High
- **Type**: Positive (Safe API Payload Verification)
- **Pre-conditions**: User is on `/contact-us`.
- **Steps**:
    1. Fill valid values: Name (`"QA Tester"`), US Phone (`"+1 7025550199"`), Email (`"qa.tester@example.com"`), Message (`"Automated Customer Service validation inquiry."`).
    2. Intercept `POST /api/product_requests/` safely before live dispatch and click **Submit**.
- **Expected Result**: Form validation passes cleanly and emits `POST /api/product_requests/` with normalized payload `{"name":"QA Tester","phone_no":"17025550199","email":"qa.tester@example.com","message":"Automated Customer Service validation inquiry."}`.

## TC-CS-009: Verify Live Query Submission Displays "Query Sent Successfully!" Toast & Resets Form
- **Priority**: High
- **Type**: Positive (Live E2E)
- **Pre-conditions**: User is on `/contact-us`.
- **Steps**:
    1. Enter valid Name (`"QA Staging Test"`), 10-digit US Phone (`"+16465767770"`), valid Email (`"qa.staging.test@example.com"`), and valid Message (`"[QA Automated Test] Enter Valid Query"`).
    2. Click **Submit** and wait for `POST /api/product_requests/`.
    3. Verify AntD success toast and field values post-submission.
- **Expected Result**: Backend returns HTTP `201` (`"Created successfully"`), toast `"Query Sent Successfully!"` appears visibly, and inputs reset cleanly (`name`, `email`, `message` empty and phone restored to `"+1"`).

---

# 2. Negative Test Cases

## TC-CS-004: Verify Empty Form Submission Displays All Required Field Errors
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: User is on `/contact-us` with all inputs blank (Phone at default `+1`).
- **Steps**:
    1. Click **Submit** without filling any fields.
- **Expected Result**: Zero `/api/product_requests/` requests fire; inline errors display `"Please enter your name"`, `"Please enter your phone number"`, `"Please enter your email"`, and `"Please enter your message"`.

## TC-CS-005: Verify Invalid / Incomplete Phone Number Rejection
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: User is on `/contact-us`.
- **Steps**:
    1. Enter valid Name, Email, Message, and an incomplete US phone (`"+1 123"`).
    2. Click **Submit**.
- **Expected Result**: Zero `/api/product_requests/` requests fire; inline phone validation displays `"Please enter a valid phone number"`.

## TC-CS-006: Verify Invalid Email Format Validation (BUG-CS-02)
- **Priority**: High
- **Type**: Negative (`test.fail` / Expected Failure while BUG-CS-02 is open)
- **Pre-conditions**: User is on `/contact-us`.
- **Steps**:
    1. Enter valid Name, valid US Phone (`"+1 7025550199"`), valid Message, and malformed email `"invalid-email"`.
    2. Observe client validation before submitting (safely intercepting any `POST`).
- **Expected Result**: Client form validation should show an invalid-email error and block submission — **Observed Defect (`BUG-CS-02`):** `#email` lacks email format validation and shows zero inline error.

---

# 3. Edge Test Cases

## TC-CS-007: Verify Whitespace-Only Name & Message Trimming / Rejection (BUG-CS-01)
- **Priority**: Medium
- **Type**: Edge (`test.fail` / Expected Failure while BUG-CS-01 is open)
- **Pre-conditions**: User is on `/contact-us`.
- **Steps**:
    1. Enter spaces-only (`"   "`) into `#name` and `#message`, with valid US Phone (`"+1 7025550199"`) and Email (`"qa@example.com"`).
    2. Click **Submit** (with `POST /api/product_requests/` safely guarded).
- **Expected Result**: Whitespace-only strings should trigger required-field validation (`whitespace: true`) and never fire a POST — **Observed Defect (`BUG-CS-01`):** form accepts `"   "`, trims both values to `""`, and submits empty strings in the API payload.

## TC-CS-008: Verify Phone Country Code Dropdown Opens & Switches Dial Prefix (e.g., US +1 → India +91)
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: User is on `/contact-us`.
- **Steps**:
    1. Click the flag/country dropdown (`.selected-flag`) inside `* Phone Number`.
    2. Verify `211` country options render in the picker list.
    3. Select India (`+91`) and verify the phone input updates to the `+91` dial code prefix.
- **Expected Result**: International phone country picker opens smoothly and updates the dial prefix dynamically.
