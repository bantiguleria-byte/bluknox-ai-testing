# BluKnox — Start Free Trial Module Live Exploration & DOM Inventory

**Date:** 2026-12-07  
**Explorer:** Chrome DevTools Browser Subagent (`chrome_devtools` MCP) + User Flow Screenshots  
**Base URL:** `https://staging.bluknox.com`  
**Target Routes:** `/` (`/#protected`) → `/free-trial/OTU=` → `Start Your Free Trial` Modal → `Welcome to BluKnox!` Modal → `/orders`  
**Legacy Reference (Superseded Drift):** [free-trial-module-exploration.md](./free-trial-module-exploration.md)  
**Scope:** End-to-end BluKnox Gold 30-Day Free Trial entry CTAs, presentation page (`/free-trial/OTU=`), express signup/sign-in modal (`div[role="dialog"]`), post-activation `Welcome to BluKnox!` modal, `/orders` (`Order History`) trial record, and mobile responsiveness (`375x667`).

---

## 1. Step-by-Step User Flow

1. **Step 1 — Landing Page Entry (`/` or `/#protected`):**
   - Unauthenticated header displays `Log in`, `Sign Up`, and **`Start Free Trial`** (`<a href="/free-trial/OTU=">`).
   - Hero section displays **`Protect your files free →`** (`<a class="bk-btn" href="/free-trial/OTU=">`) with subtext `"30 days free · No payment method required"`, OS chips (`Windows`, `macOS`, `iOS`, `Android`), and the **`Free Trial Users`** info card (`<a href="/m/free-trial-info">`).
   - Bottom CTA section (`"Keep your files unreadable."`) also contains a second **`Protect your files free →`** link (`href="/free-trial/OTU="`).
2. **Step 2 — Free Trial Presentation Page (`/free-trial/OTU=`):**
   - Product ID `95` (`atob("OTU=") === "95"`, BluKnox Gold) loads via `GET /api/products/95/?tag=bluknox` (`200`).
   - Displays badges `30-Day Free Trial` and `No Credit Card Required`, `<h1>` `"Start your free trial today"`, `Instant Trial Activation` banner (`Total Due Today: $0.00`), primary CTA **`START 30-DAY FREE TRIAL`**, and 6 feature cards.
3. **Step 3 — Express Activation Modal (`Start Your Free Trial`):**
   - Clicking `START 30-DAY FREE TRIAL` opens `div[role="dialog"].express-auth-modal` without changing the URL.
   - Contains 2 plain `<button>` tab toggles: **`Create Account`** (default) and **`Sign In`** (switches header to `"Welcome Back"` / `"Sign in to continue your free trial"`).
4. **Step 4 — Account Creation & Instant Trial Activation:**
   - Filling First Name, Last Name, Email, Country of Residence, compliant Password (12+ chars, upper, lower, number, special), and matching Confirm Password and clicking **`Create Account & Continue`** provisions the account, logs the user in (header updates to upload/bell/avatar icons), and opens the **`Welcome to BluKnox!`** confirmation modal (`30-DAY FREE TRIAL ACTIVE`).
5. **Step 5 — Activation Confirmation Modal (`Welcome to BluKnox!`):**
   - Displays badge `30-DAY FREE TRIAL ACTIVE`, summary (`Plan: BluKnox Gold Personal Plan (per user)`, `Cloud Storage: 2 GB Included`, `Total Due Today: $0.00`), **`→ Go to Download & Order History`** button, **`Close`** button, and `X` close button.
6. **Step 6 — Order History (`/orders`):**
   - Clicking `Go to Download & Order History` routes to `/orders` (`User Profile > Orders`), showing sidebar user name (e.g. `free User`), `1 item`, and the `BluKnox Gold` card with **`Trialing`** badge, `Personal Plan (per user)`, `Purchased` / `Expires` dates (+30 days), `Show Product Key`, **`Download`** button, and `⋮` menu.

---

## 2. Exploration Coverage Checklist

| Scope Item | Route / Component | Observed Result | Status |
|---|---|---|:---:|
| Header & Hero Entry CTAs | `/`, `/#protected` | `Start Free Trial` (count 1) & `Protect your files free →` (count 2) route to `/free-trial/OTU=` | Verified |
| Free Trial Info Card | `/m/free-trial-info` | Loads `WELCOME TO BLUKNOX / Free Trial Resources` (`200`) | Verified |
| Presentation Page | `/free-trial/OTU=` | `30-Day Free Trial`, `No Credit Card Required`, `$0.00`, CTA, 6 feature cards | Verified |
| Missing / Invalid Hash Routing | `/free-trial/`, `/free-trial/INVALID123` | Gracefully falls back to product ID `95` (BluKnox Gold) with no error page | Verified |
| Express Modal & Tab Switching | `div[role="dialog"]` | `Create Account` (`Start Your Free Trial`) ↔ `Sign In` (`Welcome Back`); `X` unmounts dialog | Verified |
| Create Account Empty & Invalid Validation | Tab 1 | 7 `.ant-form-item-explain-error` lines on empty submit; live email/password/mismatch rules | Verified |
| Live Password Checklist | Tab 1 | 5 items switch from gray `close-circle` to green `check-circle` as criteria are met | Verified |
| Sign In Empty Validation | Tab 2 | 2 `.ant-form-item-explain-error` lines (`Please input email`, `Please input password`) | Verified |
| Mobile Responsiveness (`375x667`) | `/free-trial/OTU=` & Modal | `scrollWidth === 375` (no overflow); modal fits (`375px` wide, internal scroll, 0 clipped) | Verified |
| Activation Success & Order History | `Welcome to BluKnox!` → `/orders` | **Live E2E verified** with dummy user (`POST /api/auth/signup/` `201` → `POST /api/checkout/` `200` → `GET /api/orders/?tag=bluknox` `200`, `Trialing` card) | Verified |

---

## 3. Verified vs. Candidate Locators (Live DOM)

### A. Landing Page Entry Points (`/`, `/#protected`)
| Element | Tag / Attrs | Match Count | Classification | Verified Playwright Locator | Strict-Mode Notes |
|---|---|---|---|---|---|
| Header CTA | `<a href="/free-trial/OTU=">` | 1 | **VERIFIED** | `page.getByRole('banner').getByRole('link', { name: 'Start Free Trial' })` | Unique in header |
| Hero CTA | `<a class="bk-btn" href="/free-trial/OTU=">` | **2** on page | **VERIFIED** | `page.getByRole('link', { name: 'Protect your files free →' }).first()` | 2nd match is bottom CTA; `.first()` targets Hero |
| Bottom CTA | `<a class="bk-btn" href="/free-trial/OTU=">` | **2** on page | **VERIFIED** | `page.getByRole('link', { name: 'Protect your files free →' }).last()` | Bottom `"Keep your files unreadable."` section |
| Free Trial Users Card | `<a class="bk-mini-card" href="/m/free-trial-info">` | 1 | **VERIFIED** | `page.getByRole('link', { name: /Free Trial Users/i })` | Routes to `/m/free-trial-info` |

### B. Presentation Page (`/free-trial/OTU=`)
| Element | Tag / Icon / Role | Match Count | Classification | Verified Playwright Locator |
|---|---|---|---|---|
| `30-Day Free Trial` Badge | `span` (`aria-label="clock-circle"`) | 1 | **VERIFIED** | `page.getByText('30-Day Free Trial')` |
| `No Credit Card Required` Badge | `span` (`aria-label="lock"`) | 1 | **VERIFIED** | `page.getByText('No Credit Card Required', { exact: true })` |
| Main Heading (`<h1>`) | `h1` | 1 | **VERIFIED** | `page.getByRole('heading', { name: 'Start your free trial today', level: 1 })` |
| Instant Activation Eyebrow | `div` | 1 | **VERIFIED** | `page.getByText('Instant Trial Activation')` |
| Total Due Today | `div` + `span` | 1 | **VERIFIED** | `page.getByText('Total Due Today: $0.00')` |
| Start Trial CTA Button | `button[type="button"]` | 1 | **VERIFIED** | `page.getByRole('button', { name: /START 30-DAY FREE TRIAL/i })` |
| Features Heading (`<h2>`) | `h2` | 1 | **VERIFIED** | `page.getByRole('heading', { name: /following major BluKnox features/i, level: 2 })` |
| 6 Feature Cards | `div.grid > div` | 6 | **VERIFIED** | `page.getByText('2 GB of cloud storage space')` *(and each feature string)* |

### C. Express Modal (`div[role="dialog"].express-auth-modal`)
| Element | Tag / ID / Placeholder | Classification | Verified Playwright Locator | Notes |
|---|---|---|---|---|
| Modal Dialog | `div[role="dialog"][aria-modal="true"]` | **VERIFIED** | `page.getByRole('dialog')` | Unmounts completely on close |
| Close (`X`) Button | `button.ant-modal-close[aria-label="Close"]` | **VERIFIED** | `page.getByRole('dialog').getByRole('button', { name: 'Close' })` | Unique |
| Modal Title (`<h2>`) | `h2` | **VERIFIED** | `page.getByRole('dialog').locator('h2')` | `"Start Your Free Trial"` (Tab 1) / `"Welcome Back"` (Tab 2) |
| Tab 1: `Create Account` | `button[type="button"]` | **VERIFIED** | `page.getByRole('dialog').getByRole('button', { name: 'Create Account', exact: true })` | Plain `<button>`, no `role="tab"` or `aria-selected` |
| Tab 2: `Sign In` | `button[type="button"]` | **VERIFIED** | `page.getByRole('dialog').getByRole('button', { name: 'Sign In', exact: true })` | Must use `exact: true` to avoid footer `"Sign in"` button |
| First Name | `input#expressSignup_first_name` | **VERIFIED** | `page.locator('#expressSignup_first_name')` | `placeholder="First Name"` |
| Last Name | `input#expressSignup_last_name` | **VERIFIED** | `page.locator('#expressSignup_last_name')` | `placeholder="Last Name"` |
| Email (Signup) | `input#expressSignup_email` | **VERIFIED** | `page.locator('#expressSignup_email')` | `placeholder="Email Address"` |
| Country (AntD Select) | `input#expressSignup_country` (`combobox`) | **VERIFIED** | `page.locator('#expressSignup_country')` | Placeholder `"Country of Residence"` |
| Password (Signup) | `div#expressSignup_password > input` | **VERIFIED** | `page.getByRole('dialog').getByPlaceholder('Password', { exact: true })` | **DOM Defect:** `<input>` lacks `id`/`name`; `id` is on wrapper `div` |
| Confirm Password | `input#expressSignup_confirmPassword` | **VERIFIED** | `page.locator('#expressSignup_confirmPassword')` | `placeholder="Confirm Password"` |
| Password Eye Toggles | `span.ant-input-password-icon` | **VERIFIED** | `page.getByRole('dialog').locator('.ant-input-password-icon')` | 2 on Tab 1, 1 on Tab 2 (`aria-label="eye-invisible"` ↔ `"eye"`) |
| Signup Submit | `button[type="submit"]` | **VERIFIED** | `page.getByRole('dialog').getByRole('button', { name: 'Create Account & Continue' })` | Submits Tab 1 |
| Footer `Sign in` Link | `button[type="button"]` | **VERIFIED** | `page.getByRole('dialog').getByRole('button', { name: 'Sign in', exact: true })` | Switches to Tab 2 |
| Email (Sign In) | `input#expressLogin_email` | **VERIFIED** | `page.locator('#expressLogin_email')` | Inside `form#expressLogin` |
| Password (Sign In) | `input#expressLogin_password` | **VERIFIED** | `page.locator('#expressLogin_password')` | `placeholder="Password"` |
| Forgot Password | `button[type="button"]` | **VERIFIED** | `page.getByRole('dialog').getByRole('button', { name: 'Forgot password?' })` | Tab 2 |
| Sign In Submit | `button[type="submit"]` | **VERIFIED** | `page.getByRole('dialog').getByRole('button', { name: 'Sign In & Start Free Trial' })` | Tab 2 |
| Footer `Create an account` | `button[type="button"]` | **VERIFIED** | `page.getByRole('dialog').getByRole('button', { name: 'Create an account', exact: true })` | Switches back to Tab 1 |

### D. Post-Activation Success Modal (`div[role="dialog"].trial-activation-modal`) & `/orders` (Live Verified)
| Element | Tag / Class / Role | Match Count | Classification | Verified Playwright Locator | Strict-Mode / Notes |
|---|---|---|---|---|---|
| Welcome Modal Dialog | `div[role="dialog"].trial-activation-modal` | 1 | **VERIFIED** | `page.locator('div[role="dialog"].trial-activation-modal')` | Unmounts on `Close` / `X` |
| Active Trial Badge | `span` (CSS `uppercase`) | 1 | **VERIFIED** | `dialog.getByText('30-Day Free Trial Active', { exact: true })` | Visually rendered `30-DAY FREE TRIAL ACTIVE` |
| Welcome Heading (`<h3>`) | `h3` (`level="3"`) | 1 | **VERIFIED** | `dialog.getByRole('heading', { name: 'Welcome to BluKnox!', level: 3 })` | Level `3` heading |
| Plan Summary | `span` | 1 | **VERIFIED** | `dialog.getByText('BluKnox Gold Personal Plan (per user)', { exact: true })` | Summary card row 1 |
| Storage Summary | `span` | 1 | **VERIFIED** | `dialog.getByText('2 GB Included', { exact: true })` | Summary card row 2 |
| Total Due Summary | `span` | 1 (in dialog) | **VERIFIED** | `dialog.getByText('$0.00', { exact: true })` | Scope inside `dialog` (background also has `$0.00`) |
| Go to Download & Order History CTA | `button[type="button"]` | 1 | **VERIFIED** | `dialog.getByRole('button', { name: /Go to Download & Order History/i })` | Navigates SPA to `/orders` |
| Bottom `Close` Button | `button.ant-btn-default` | **2** (`Close`) | **VERIFIED** | `dialog.locator('button:has-text("Close")')` | **Warning:** `getByRole('button', { name: 'Close' })` matches **2** (`X` + bottom `Close`) |
| Top-Right `X` Close Button | `button.ant-modal-close` | 1 | **VERIFIED** | `dialog.locator('button.ant-modal-close')` | Unique selector for `X` |
| `/orders` Breadcrumb | `nav.ant-breadcrumb` | 1 | **VERIFIED** | `page.getByRole('navigation').getByText('Orders')` | `User Profile > Orders` |
| `/orders` Page Heading | `h4` (`level="4"`) | 1 | **VERIFIED** | `page.getByRole('heading', { name: 'Order History', level: 4 })` | Also displays `"1 item"` (`span`) |
| Order History Product Title | `h3` (`level="3"`) | 1 | **VERIFIED** | `page.getByRole('heading', { name: 'BluKnox Gold', level: 3 })` | Inside order card |
| Order History Trialing Badge | `span.ant-tag-gold` | 1 | **VERIFIED** | `page.getByText('Trialing', { exact: true })` | Tier tag: `Personal Plan (per user)` (`.ant-tag-blue`) |
| Order History Metadata | `span` | 1 each | **VERIFIED** | `page.getByText(/^Purchased /)` / `page.getByText(/^Expires /)` | Plus `Not available` device text |
| Order History Download Button | `button.ant-btn-primary` | 1 | **VERIFIED** | `page.getByRole('button', { name: /Download/i })` | Overflow `⋮` (`getByRole('button', { name: 'more' })`) opens `menuitem "Change Device"` (`aria-disabled="true"`) |
| Order History Show Product Key | `button` (`aria-label="eye"`) | 1 | **VERIFIED** | `page.getByRole('button', { name: /Show Product Key/i })` | Click reveals `<code>` license key + `copy` (`aria-label="copy"`) + hide (`aria-label="eye-invisible"`) icons |
| Country Select Dropdown Option | `.ant-select-item-option` | 1 (filtered) | **VERIFIED** | `page.locator('.ant-select-dropdown .ant-select-item-option[title="Albania"]')` | **Warning:** `role="option"` sits on hidden a11y nodes; visible items have `role=null` |
| Blocking `Free Trial Already Used` Modal | `div[role="dialog"]` | 1 (logged-in ineligible) | **VERIFIED** | `page.getByRole('dialog').filter({ hasText: 'Free Trial Already Used' })` | Shown immediately on `/free-trial/OTU=` for logged-in trialed/subscribed users (no `X` close; CTAs: `View Subscription Plans`, `Return to Home`, `Contact BluKnox Support`) |

---

## 4. Validation Rules & Observed Messages

### Tab 1 (`Create Account`) — Empty Submit (7 `.ant-form-item-explain-error` elements)
- First Name (`#expressSignup_first_name_help`): `"Please input first name"`
- Last Name (`#expressSignup_last_name_help`): `"Please input last name"`
- Email (`#expressSignup_email_help`): `"Please input email"`
- Country (`#expressSignup_country_help`): `"Please select your country"`
- Password (`#expressSignup_password_help`): `"Please input password"` **and** `"Password does not meet all requirements."`
- Confirm Password (`#expressSignup_confirmPassword_help`): `"Please confirm password"`

### Tab 1 — Invalid Input Validation
- Malformed email (`"invalid"`): `"Please enter a valid email"`
- Partial password (`"abc"`): `"Password does not meet all requirements."` — `"One lowercase letter"` rule switches from `span[aria-label="close-circle"].text-gray-300` to `span[aria-label="check-circle"].text-green-500` (`text-green-700`); remaining 4 rules (`At least 12 characters`, `One uppercase letter`, `One number`, `One special character`) remain unmet.
- Mismatched confirm password (`"xyz"`): `"Passwords do not match"`

### Tab 2 (`Sign In`) — Empty & Invalid Submit
- Empty Email (`#expressLogin_email_help`): `"Please input email"` (malformed email: `"Please enter a valid email"`)
- Empty Password (`#expressLogin_password_help`): `"Please input password"`
- **Tab-Switch State Note:** Values typed into Email/Password on Tab 1 carry over into Tab 2 if the user switches tabs without closing the dialog.

### Backend Error Toasts (Live Verified — Rendered in `.ant-message-notice-error`)
- **Duplicate Email (`POST /api/auth/signup/` → `400`):** Toast `"user with this email already exists."` *(note: rendered twice concurrently in `.ant-message-top`, use `.first()`)*
- **Wrong Password (`POST /api/auth/login/` → `400`):** Toast `"Invalid credentials. 3 attempts left."` *(includes remaining attempts counter)*
- **Repeat Trial Abuse (`POST /api/auth/login/` → `200`, `POST /api/checkout/` → `400`):** Toast `"Signed in successfully!"`, then error toast `"You are not eligible for a free trial. You have already used a trial or held a subscription previously."`, and modal transitions to blocking **`Free Trial Already Used`** dialog.

---

## 5. Responsive (`375x667`), Network & Console Findings

- **Mobile (`375x667`):** `scrollWidth === 375` (`innerWidth: 375`, zero horizontal overflow); `START 30-DAY FREE TRIAL` button fits cleanly (`width: 253.6px`, `height: 52px`); modal dialog fits within `375px` width with scrollable form body (`scrollHeight: 588`, `clientHeight: 377`, `0` clipped elements).
- **Network APIs (`/free-trial/OTU=` & Activation Flow):**
  - `GET /api/products/?tag=bluknox` → `200`
  - `GET /api/products/95/?tag=bluknox` → `200`
  - `GET /api/auth/profile/` → `401` (when unauthenticated) → `200` (after signup)
  - `GET /api/auth/country-list/` → `200` (when Express modal opens)
  - `POST /api/auth/signup/` → `201` (creates account)
  - `POST /api/checkout/` → `200` (activates `$0.00` BluKnox Gold trial without card details)
  - `GET /api/notifications/?page=1` → `200`
  - `GET /api/orders/?tag=bluknox` → `200` (`license_status: "trial"`, `total_price: "0.00"`, `product.id: 95`, `tier.name: "Personal Plan (per user)"`, `trial_start` → `trial_end` = +30 days)
- **Console / Accessibility Issues Observed:**
  - `Create Account` `Password` `<input>` is missing `id` and `name` (`id="expressSignup_password"` is placed on its wrapper `<div>`, causing browser DOM issue: `A form field element should have an id or name attribute`).
  - Modal tab toggles (`Create Account` / `Sign In`) use plain `<button>` without `role="tab"` / `aria-selected`.

---

## 6. Drift vs. Legacy [free-trial-module-exploration.md](./free-trial-module-exploration.md)

1. **Product Route Changed:** Entry CTAs now navigate to **`/free-trial/OTU=`** (product ID `95`, BluKnox Gold) instead of `/free-trial/ODQ=`.
2. **Landing Page Redesign:** Hero heading is now `"Your Data. Private Everywhere."` with **`Protect your files free →`** (`<a class="bk-btn">`, 2 instances on page) and header **`Start Free Trial`** (`<a>`), plus `Free Trial Users` card (`/m/free-trial-info`).
3. **Post-Signup Activation Flow Changed:** Submitting `Create Account & Continue` no longer redirects to `/otp-verification`; it activates the trial immediately, authenticates the session, opens the **`Welcome to BluKnox!`** (`30-DAY FREE TRIAL ACTIVE`) modal, and routes via **`Go to Download & Order History`** to **`/orders`** (`Trialing` status).
4. **Sign In Tab Header & Input IDs:** Tab 2 updates modal heading to `"Welcome Back"` / `"Sign in to continue your free trial"`; `Create Account` Password `<input>` has no `id` attribute.
