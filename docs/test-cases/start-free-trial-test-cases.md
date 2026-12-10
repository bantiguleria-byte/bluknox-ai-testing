# Manual Test Cases: Start Free Trial Module

**Routes:** `/` (`/#protected`) → `/free-trial/OTU=` → `Start Your Free Trial` Modal → `Welcome to BluKnox!` Modal → `/orders`  
**Reference Exploration:** [start-free-trial-module-exploration.md](../start-free-trial-module-exploration.md)  
**Legacy / Deduplication Note:** Supersedes deprecated `/free-trial/ODQ=` & `/otp-verification` expectations in [free-trial-module-test-cases.md](./free-trial-module-test-cases.md) (`TC-FT-001`–`TC-FT-023`) and complements Epic BLUK-57 backend billing tests in [free-trial-bluk57-test-cases.md](./free-trial-bluk57-test-cases.md). Only relevant Start Free Trial UI/E2E tests are included below.

---

# 1. Test Case Summary Matrix

| TC ID | Title | Type | Priority | Scope |
|---|---|---|---|---|
| `TC-SFT-001` | Landing Page Entry CTAs Navigate to `/free-trial/OTU=` & Info Page | Positive | High | Entry Points (`/` / `/#protected`) |
| `TC-SFT-002` | Free Trial Presentation Page Badges, `$0.00` Card & 6 Features Display | Positive | High | `/free-trial/OTU=` |
| `TC-SFT-003` | Express Modal Open, Tab Switching (`Create Account` ↔ `Sign In`) & Close (`X`) | Positive | High | Express Modal Chrome |
| `TC-SFT-004` | Live Password Requirements Checklist & Eye-Toggle Visibility | Positive | Medium | Tab 1 (`Create Account`) |
| `TC-SFT-005` | End-to-End Free Trial Activation → `Welcome to BluKnox!` → `/orders` (`Trialing`) | Positive | Highest | Tab 1 → Success Modal → `/orders` |
| `TC-SFT-006` | Existing Eligible User Sign-In via Express Modal & `Forgot password?` Trigger | Positive | High | Tab 2 (`Sign In`) |
| `TC-SFT-007` | `Welcome to BluKnox!` Modal Dismissal Keeps User Authenticated | Positive | Medium | Success Modal |
| `TC-SFT-008` | Country of Residence Search & Filtering in Express Signup Combobox | Positive | Medium | Tab 1 (`Create Account`) |
| `TC-SFT-009` | `/orders` Trial Card Interactions (`Show Product Key` & `more` Menu) | Positive | Medium | `/orders` (`Order History`) |
| `TC-SFT-NEG-001` | `Create Account` Empty Submission Mandatory Field Validation | Negative | Highest | Tab 1 (`Create Account`) |
| `TC-SFT-NEG-002` | `Create Account` Invalid Email, Weak Password & Password Mismatch | Negative | High | Tab 1 (`Create Account`) |
| `TC-SFT-NEG-003` | `Create Account` Duplicate Email Registration Error Handling | Negative | High | Tab 1 (`Create Account`) |
| `TC-SFT-NEG-004` | `Sign In` Empty Submission, Invalid Email & Wrong Credentials Validation | Negative | High | Tab 2 (`Sign In`) |
| `TC-SFT-NEG-005` | Repeat Free Trial Prevention When Ineligible / Subscribed User Signs In | Negative | Highest | Tab 2 (`Sign In`) |
| `TC-SFT-NEG-006` | Authenticated Ineligible User Direct `/free-trial/OTU=` Access Blocked | Negative | Highest | Guard Modal (`/free-trial/OTU=`) |
| `TC-SFT-EDGE-001` | Missing / Malformed Route Hash Fallback (`/free-trial/` & `/free-trial/INVALID123`) | Edge | Medium | Routing Resilience |
| `TC-SFT-EDGE-002` | Password 11-vs-12 Boundary & Tab-Switch Input Carryover Behavior | Edge | Medium | Form State & Boundary |
| `TC-SFT-EDGE-003` | Mobile Viewport (`375x667`) Layout & Scrollable Express Modal | Edge | High | Responsive UI |
| `TC-SFT-EDGE-004` | Rapid Multi-Click Submit Debouncing & Multi-Match CTA Integrity | Edge | Medium | Modal Resilience & DOM |

---

# 2. Positive Test Cases

## TC-SFT-001: Landing Page Entry CTAs Navigate to `/free-trial/OTU=` & Info Page
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is unauthenticated on `https://staging.bluknox.com/`.
- **Steps**:
    1. Click the top-right header CTA **`Start Free Trial`** (`a[href="/free-trial/OTU="]`). Verify URL is `https://staging.bluknox.com/free-trial/OTU=`.
    2. Navigate back to `/`, click the hero CTA **`Protect your files free →`** (`.first()`). Verify URL is `/free-trial/OTU=`.
    3. Navigate back to `/`, scroll to the bottom CTA section (`"Keep your files unreadable."`), and click the second **`Protect your files free →`** (`.last()`). Verify URL is `/free-trial/OTU=`.
    4. Navigate back to `/` and click the **`Free Trial Users`** card (`a[href="/m/free-trial-info"]`).
- **Expected Result**: All 3 trial CTAs navigate to `/free-trial/OTU=` (`GET /api/products/95/?tag=bluknox` returns `200`); `Free Trial Users` navigates to `/m/free-trial-info` (`WELCOME TO BLUKNOX / Free Trial Resources`).

## TC-SFT-002: Free Trial Presentation Page Badges, `$0.00` Card & 6 Features Display
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is unauthenticated on `https://staging.bluknox.com/free-trial/OTU=`.
- **Steps**:
    1. Verify top badges `30-Day Free Trial` and `No Credit Card Required`.
    2. Verify `<h1>` `"Start your free trial today"` and subtitle `"Get full access to BluKnox Gold for 30 days completely free—no credit card required."`.
    3. Verify activation card displays `Instant Trial Activation`, `Total Due Today: $0.00`, `"30 days full access • No credit card required • Instant setup"`, and CTA button **`START 30-DAY FREE TRIAL`**.
    4. Verify all 6 feature cards under `You will have access to the following major BluKnox features:`:
       - `Easy encryption on your PC and phone`
       - `2 GB of cloud storage space`
       - `BluKnox app on one mobile device`
       - `Offline access to secure data`
       - `Absolute Privacy Shield (APS) data sharing`
       - `No constraint on amount of locally encrypted data`
- **Expected Result**: All badges, pricing info, CTA button, and 6 feature cards render visibly with zero layout errors.

## TC-SFT-003: Express Modal Open, Tab Switching (`Create Account` ↔ `Sign In`) & Close (`X`)
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/free-trial/OTU=`.
- **Steps**:
    1. Click **`START 30-DAY FREE TRIAL`**.
    2. Verify `div[role="dialog"]` opens with heading `"Start Your Free Trial"`, subtitle `"Create your BluKnox account in seconds"`, and `Create Account` tab active.
    3. Click **`Sign In`** tab button (or footer **`Sign in`** button).
    4. Verify heading updates to `"Welcome Back"`, subtitle updates to `"Sign in to continue your free trial"`, and `#expressLogin_email` / `#expressLogin_password` render.
    5. Click **`Create Account`** tab (or footer **`Create an account`** button) to switch back, then click the **`Close`** (`X`) button.
- **Expected Result**: Modal opens without changing URL, switches cleanly between `Create Account` and `Sign In` modes, and unmounts completely (`0` dialogs) when closed via `X`.

## TC-SFT-004: Live Password Requirements Checklist & Eye-Toggle Visibility
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: `Start Your Free Trial` modal is open on the `Create Account` tab.
- **Steps**:
    1. Verify all 5 rules under `Password requirements:` start unmet (`close-circle` gray icon): `At least 12 characters`, `One uppercase letter`, `One lowercase letter`, `One number`, `One special character`.
    2. Enter `"a"` → verify `One lowercase letter` switches to green `check-circle`.
    3. Append `"B1@cdefghijk"` (e.g. `Test@1234567`) → verify all 5 checklist rules turn green `check-circle`.
    4. Click the eye-toggle icon (`span.ant-input-password-icon`) on Password and Confirm Password.
- **Expected Result**: Checklist updates dynamically in real time as rules are met, and eye toggles switch input `type` between `password` and `text`.

## TC-SFT-005: End-to-End Free Trial Activation (No Card Required) → `Welcome to BluKnox!` → `/orders` (`Trialing`)
- **Priority**: Highest
- **Type**: Positive
- **Pre-conditions**: Unregistered unique test email (e.g. `free-user-<timestamp>@yopmail.com`) on `/free-trial/OTU=`.
- **Steps**:
    1. Click **`START 30-DAY FREE TRIAL`** to open the modal (`Create Account` tab).
    2. Fill First Name (`free`), Last Name (`User`), unique Email, select Country (`Albania`), Password (`Test@1234567`), and Confirm Password (`Test@1234567`).
    3. Click **`Create Account & Continue`**.
    4. Verify no Stripe / credit-card entry step is displayed and inspect the **`Welcome to BluKnox!`** confirmation modal (`30-Day Free Trial Active`):
       - `Plan:` `BluKnox Gold Personal Plan (per user)`
       - `Cloud Storage:` `2 GB Included`
       - `Total Due Today:` `$0.00`
    5. Click **`Go to Download & Order History`**.
- **Expected Result**:
    - `POST /api/auth/signup/` returns `201`, `POST /api/checkout/` returns `200` (`$0.00`, no card details required), and toast `"Account created successfully! Starting free trial..."` appears.
    - Session becomes authenticated and `Welcome to BluKnox!` modal opens (`BluKnox Gold Personal Plan (per user)`, `2 GB Included`, `$0.00`).
    - Clicking `Go to Download & Order History` navigates to `https://staging.bluknox.com/orders` (`User Profile > Orders`, `GET /api/orders/?tag=bluknox` → `200`), displaying sidebar user name, `1 item`, `BluKnox Gold` with **`Trialing`** badge, `Personal Plan (per user)`, `Purchased <today>`, `Expires <+30 days>`, `Not available`, `Show Product Key`, **`Download`** button, and `more` (`⋮`) menu.

## TC-SFT-006: Existing Eligible User Sign-In via Express Modal & `Forgot password?` Trigger
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Existing eligible user (no prior trial/subscription) on `/free-trial/OTU=`.
- **Steps**:
    1. Open `Start Your Free Trial` modal and switch to **`Sign In`** tab.
    2. Click **`Forgot password?`** to verify recovery navigation/flow, then return to `/free-trial/OTU=` → `Sign In` tab.
    3. Enter valid eligible credentials into `#expressLogin_email` and `#expressLogin_password` and click **`Sign In & Start Free Trial`**.
- **Expected Result**: `Forgot password?` routes cleanly to password recovery; signing in with an eligible account activates the 30-day BluKnox Gold trial (`Welcome to BluKnox!` / `/orders`).

## TC-SFT-007: `Welcome to BluKnox!` Modal Dismissal Keeps User Authenticated
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: User has just completed `TC-SFT-005` and sees the `Welcome to BluKnox!` modal on `/free-trial/OTU=`.
- **Steps**:
    1. Click the bottom **`Close`** button (`button:has-text("Close")`) or top-right **`X`** (`button.ant-modal-close`) inside the `Welcome to BluKnox!` modal instead of `Go to Download & Order History`.
    2. Inspect the header and navigate to `/orders`.
- **Expected Result**: Modal dismisses cleanly, user remains authenticated on `/free-trial/OTU=`, and the active `BluKnox Gold (Trialing)` order is visible under `/orders`.

## TC-SFT-008: Country of Residence Search & Filtering in Express Signup Combobox
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: `Start Your Free Trial` modal open on `Create Account` tab (`GET /api/auth/country-list/` → `200`).
- **Steps**:
    1. Click `#expressSignup_country` (`Country of Residence`).
    2. Type `"Uni"` into the search input and inspect visible `.ant-select-dropdown .ant-select-item-option` items.
    3. Select `United States` (`.ant-select-item-option[title="United States"]`).
- **Expected Result**: Listbox filters via case-insensitive substring match (`Reunion`, `Tunisia`, `United Arab Emirates`, `United Kingdom`, `United States`, `United States Minor Outlying Islands`) and selecting `United States` updates the combobox selection cleanly.

## TC-SFT-009: `/orders` Trial Card Interactions (`Show Product Key` & `more` Menu)
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: Authenticated trial user on `https://staging.bluknox.com/orders` with `BluKnox Gold` (`Trialing`) card visible.
- **Steps**:
    1. Click **`Show Product Key`** on the `BluKnox Gold` card.
    2. Verify inline monospace `<code>` key, `copy` icon (`aria-label="copy"`), and hide toggle (`aria-label="eye-invisible"`) appear; click hide toggle to re-mask if desired.
    3. Click the **`more`** (`⋮`, `aria-label="more"`) overflow button.
- **Expected Result**:
    - Product key renders inline in `<code>` alongside copy and hide icons.
    - Overflow menu opens showing disabled **`Change Device`** (`role="menuitem"`, `aria-disabled="true"`) and no destructive Cancel/Delete action.

---

# 3. Negative Test Cases

## TC-SFT-NEG-001: `Create Account` Empty Submission Mandatory Field Validation
- **Priority**: Highest
- **Type**: Negative
- **Pre-conditions**: `Start Your Free Trial` modal open on `Create Account` tab with all fields empty.
- **Steps**:
    1. Leave First Name, Last Name, Email, Country, Password, and Confirm Password empty.
    2. Click **`Create Account & Continue`**.
- **Expected Result**: Submission is blocked (no account API call) and all 6 fields display inline `.ant-form-item-explain-error` messages:
    - First Name: `"Please input first name"`
    - Last Name: `"Please input last name"`
    - Email: `"Please input email"`
    - Country: `"Please select your country"`
    - Password: `"Please input password"` and `"Password does not meet all requirements."`
    - Confirm Password: `"Please confirm password"`

## TC-SFT-NEG-002: `Create Account` Invalid Email, Weak Password & Password Mismatch
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: Modal open on `Create Account` tab.
- **Steps**:
    1. Enter invalid email (`"invalid"`), weak password (`"abc"`), and non-matching confirm password (`"xyz"`).
    2. Click **`Create Account & Continue`**.
- **Expected Result**: Form submission is blocked and exact inline errors appear:
    - Email: `"Please enter a valid email"`
    - Password: `"Password does not meet all requirements."`
    - Confirm Password: `"Passwords do not match"`

## TC-SFT-NEG-003: `Create Account` Duplicate Email Registration Error Handling
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: Modal open on `Create Account` tab; use an already-registered email (e.g., an existing trial/registered test user).
- **Steps**:
    1. Fill all fields with valid data using an existing registered email and select a Country.
    2. Click **`Create Account & Continue`**.
- **Expected Result**: `POST /api/auth/signup/` returns HTTP `400` (`{"status":false,"status_code":400,"message":"user with this email already exists.","error_field":"email"}`), and an error toast (`.ant-message-notice-error`) displays **`"user with this email already exists."`** without crashing or closing the modal.

## TC-SFT-NEG-004: `Sign In` Empty Submission, Invalid Email & Wrong Credentials Validation
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: Clean modal opened on `/free-trial/OTU=` and switched to **`Sign In`** tab.
- **Steps**:
    1. Click **`Sign In & Start Free Trial`** with empty fields → observe inline errors.
    2. Enter malformed email (`"invalid"`) and observe email validation.
    3. Enter valid registered email with an incorrect password and click **`Sign In & Start Free Trial`**.
- **Expected Result**:
    - Empty submit displays `"Please input email"` and `"Please input password"`.
    - Malformed email displays `"Please enter a valid email"`.
    - Wrong credentials trigger `POST /api/auth/login/` `400` and error toast **`"Invalid credentials. <N> attempts left."`** while keeping the modal open and blocking trial activation.

## TC-SFT-NEG-005: Repeat Free Trial Prevention When Ineligible / Subscribed User Signs In
- **Priority**: Highest
- **Type**: Negative
- **Pre-conditions**: Existing account that already used a free trial or has an active paid subscription.
- **Steps**:
    1. Navigate to `/free-trial/OTU=` → click **`START 30-DAY FREE TRIAL`** → switch to **`Sign In`**.
    2. Sign in with the ineligible account and click **`Sign In & Start Free Trial`**.
- **Expected Result**:
    - `POST /api/auth/login/` returns `200` (toast `"Signed in successfully!"`), then `POST /api/checkout/` (`is_trial: true`) returns HTTP `400` with error toast **`"You are not eligible for a free trial. You have already used a trial or held a subscription previously."`**.
    - Express modal closes and is replaced by the blocking **`Free Trial Already Used`** dialog without creating a duplicate trial.

## TC-SFT-NEG-006: Authenticated Ineligible User Direct `/free-trial/OTU=` Access Blocked
- **Priority**: Highest
- **Type**: Negative
- **Pre-conditions**: User is already logged in with an active trial (`Trialing`) or active subscription (`storageState.json` or fresh trial user).
- **Steps**:
    1. Navigate directly to `https://staging.bluknox.com/free-trial/OTU=`.
    2. Inspect the rendered modal and available actions (`View Subscription Plans`, `Return to Home`, `Contact BluKnox Support`).
- **Expected Result**:
    - Presentation page / `START 30-DAY FREE TRIAL` CTA is blocked immediately by the **`Free Trial Already Used`** dialog (`div[role="dialog"]`, no `X` close button), displaying `"You already have an active subscription or have already claimed your free trial."` and `"Choose a subscription plan to continue using BluKnox."`.
    - Clicking `View Subscription Plans` / `Return to Home` / `Contact BluKnox Support` (`/contact-us`) routes cleanly out of the free-trial route.

---

# 4. Edge Cases

## TC-SFT-EDGE-001: Missing / Malformed Route Hash Fallback (`/free-trial/` & `/free-trial/INVALID123`)
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: Unauthenticated browser session.
- **Steps**:
    1. Navigate directly to `https://staging.bluknox.com/free-trial/`.
    2. Navigate directly to `https://staging.bluknox.com/free-trial/INVALID123`.
- **Expected Result**: Both routes gracefully fall back to product ID `95` (`GET /api/products/95/?tag=bluknox` → `200`) and render the BluKnox Gold free trial presentation page without unhandled runtime errors or blank screens.

## TC-SFT-EDGE-002: Password 11-vs-12 Boundary & Tab-Switch Input Carryover Behavior
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: Modal open on `Create Account` tab.
- **Steps**:
    1. Enter an 11-character password meeting all char classes (e.g. `Abcdefgh1@a`) → check `At least 12 characters` rule state.
    2. Append 1 character (`Abcdefgh1@ab`, length 12) → check `At least 12 characters` rule state.
    3. Type email/password in `Create Account` and click **`Sign In`** tab without closing modal; inspect `#expressLogin_email` and `#expressLogin_password`.
- **Expected Result**:
    - At 11 chars, `At least 12 characters` stays unmet (`close-circle`); at 12 chars, it turns green (`check-circle`).
    - Verify whether Email/Password values carry over between tabs (observed staging behavior: values typed in Tab 1 carry over into Tab 2 unless cleared/reloaded).

## TC-SFT-EDGE-003: Mobile Viewport (`375x667`) Layout & Scrollable Express Modal
- **Priority**: High
- **Type**: Edge / Responsive
- **Pre-conditions**: Viewport set to `375x667` on `/free-trial/OTU=`.
- **Steps**:
    1. Verify page `scrollWidth <= innerWidth` (`375px`) and **`START 30-DAY FREE TRIAL`** button is visible and unclipped.
    2. Click **`START 30-DAY FREE TRIAL`** to open the modal.
    3. Verify modal dialog fits within `375px` width (`0` clipped inputs/buttons) and form body scrolls internally so **`Create Account & Continue`** is reachable.
- **Expected Result**: Zero horizontal page overflow; modal fits cleanly inside `375x667` with internal vertical scrolling.

## TC-SFT-EDGE-004: Rapid Multi-Click Submit Debouncing & Multi-Match CTA Integrity
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: Modal open on `Create Account` tab with valid unique signup data.
- **Steps**:
    1. Verify `Protect your files free →` resolves cleanly using `.first()` / `.last()` (2 matches on landing page) and `Create Account` Password field is located without relying on a native `<input id>`.
    2. Double-click **`Create Account & Continue`** rapidly.
- **Expected Result**: Only one account/trial creation request is dispatched (button disables/shows loading state on first click); no duplicate account or duplicate `Trialing` order is created.
