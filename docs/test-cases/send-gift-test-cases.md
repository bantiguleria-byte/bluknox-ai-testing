
# Manual Test Cases: Send a Gift Module

**Flow Routes:** `/` → `/m/send-gift?gift=true` → `/product/OTU=?gift=true` → `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true` → `checkout.stripe.com` → `/?gift_success=true&code=<CODE>` → `/m/redeem-gift?code=<CODE>`  
**Reference Exploration:** [send-gift-module-exploration.md](../send-gift-module-exploration.md)  
**Related / Deduplicated Specs:** [redeem-gift-test-cases.md](./redeem-gift-test-cases.md) (`TC-RG-001`–`TC-RG-009`), [subscription-checkout-test-cases.md](./subscription-checkout-test-cases.md) (`TC-SUB-*`, `TC-CH-*`)

---

# 1. Test Case Summary Matrix

| TC ID | Title | Type | Priority | Scope |
|---|---|---|---|---|
| `TC-SG-001` | Landing `Send a Gift` Entry, Page Layout & Navigation Links | Positive | High | `/` → `/m/send-gift?gift=true` |
| `TC-SG-002` | `Questions about gifting` FAQ Accordion & `How it works` Steps | Positive | Medium | `/m/send-gift?gift=true` |
| `TC-SG-003` | Gift Plan Selection (`Monthly` / `Annually` Pricing & `Purchasing as a Gift`) | Positive | High | `/product/OTU=?gift=true` |
| `TC-SG-004` | Authenticated Gift Customize Layout, Gift Notice & `Auto-Renew: Disabled` | Positive | High | `/checkout/customize?...&gift=true` |
| `TC-SG-005` | `Review & Confirm Purchase` → `Proceed` → Stripe Gift Checkout Redirect & Payload | Positive | Highest | `/checkout/customize` → Stripe |
| `TC-SG-006` | End-to-End Stripe Sandbox Payment → `Gift Purchase Successful!` Modal, `Copy Code` & `Done` | Positive | Highest | Stripe → `/?gift_success=true` |
| `TC-SG-007` | Shareable Redeem Link (`/m/redeem-gift?code=<CODE>`) Auto-Populates Input | Positive | High | `/m/redeem-gift?code=...` |
| `TC-SG-008` | Existing / Already-Subscribed User Direct Gift Purchase Without Block | Positive | Highest | Login (`.env`) → Gift Checkout |
| `TC-SG-009` | Unauthenticated Gift Purchase → `/login?redirectTo=...` → Dummy User `/signup` → Stripe Gift Purchase | Positive | Highest | Guest → `/signup` → Stripe → `GIFT-*` |
| `TC-SG-010` | `Business Plan` Gift Checkout Payload (`tier_id=166`) & Annual Toggle Interval | Positive | High | `/product/OTU=?gift=true` → Payload |
| `TC-SG-NEG-001` | Unauthenticated `SELECT PLAN` / Direct Gift Checkout Redirects to `/login` | Negative | Highest | Auth Guard (`redirectTo`) |
| `TC-SG-NEG-002` | Gift Add-on Customizations Locked (`-`/`+` & Cloud Storage `disabled`) | Negative | High | `/checkout/customize?...&gift=true` |
| `TC-SG-NEG-003` | `Review & Confirm Purchase` Modal `Cancel` / `X` Aborts `POST /api/checkout/` | Negative | High | Confirm Modal |
| `TC-SG-NEG-004` | Declined / Invalid Card on Stripe Gift Checkout Does Not Generate Gift Code | Negative | High | Stripe Checkout (Sandbox) |
| `TC-SG-NEG-005` | `Promotional Plan` Cannot Be Purchased as a Gift (Toast & Zero Checkout Call) | Negative | High | `/product/OTU=?gift=true` |
| `TC-SG-NEG-006` | Double-Clicking Confirm `Proceed` Fires Single `POST /api/checkout/` Request | Negative | High | Idempotency Guard |
| `TC-SG-NEG-007` | Returning / Canceling From Stripe Checkout Does Not Show Gift Success Modal | Negative | High | Stripe Cancel / Back |
| `TC-SG-EDGE-001` | Customize `Monthly` vs `Annual` Toggle Updates Summary & `POST` Payload Without Mutating URL | Edge | Medium | `/checkout/customize?...&gift=true` |
| `TC-SG-EDGE-002` | `Promotional Plan` Fixed Pricing & Non-Interactive `Try Free for 30 Days` Badge | Edge | Low | `/product/OTU=?gift=true` |
| `TC-SG-EDGE-003` | Missing / Empty `?code=` Parameter on `/?gift_success=true` & `/m/redeem-gift` | Edge | Medium | Query Param Resilience |
| `TC-SG-EDGE-003b` | Invalid `?code=INVALID-123` Should Not Show Gift Success Modal *(known bug, `test.fail`)* | Edge | Medium | Spoof Prevention |
| `TC-SG-EDGE-004` | Mobile Viewport (`375x667`) Responsiveness Across Entire Send a Gift Flow | Edge | High | Responsive UI |

---

# 2. Positive Test Cases

## TC-SG-001: Landing `Send a Gift` Entry, Page Layout & Navigation Links
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `https://staging.bluknox.com/`.
- **Steps**:
    1. Click the **`Send a Gift`** hero mini-card (`a.bk-mini-card[href="/m/send-gift?gift=true"]`).
    2. Verify heading `"Give the gift of privacy."`, badge `"Gift subscriptions"`, `9` BluKnox Gold feature bullets, `Buy a gift` (hero), `Buy a gift →` (BluKnox Gold card), `Have a gift code? Redeem it`, `Redeem a gift →`, `Back to Home` (`/?gift=true`), and `Contact us` (`/contact-us?gift=true`).
    3. Click **`Buy a gift`** (exact match) and verify navigation.
- **Expected Result**: Clicking `Send a Gift` loads `/m/send-gift?gift=true` (`GET /api/m/send-gift/` → `200`), all links point to their expected `?gift=true` routes, and clicking `Buy a gift` navigates to `/product/OTU=?gift=true`.

## TC-SG-002: `Questions about gifting` FAQ Accordion & `How it works` Steps
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: User is on `https://staging.bluknox.com/m/send-gift?gift=true`.
- **Steps**:
    1. Verify all `4` `How it works` steps (`1 Choose a plan`, `2 Get your gift code`, `3 Share it`, `4 They redeem it`).
    2. Inspect `.sg-faq-list details` (`5` FAQ items) and verify `Does my recipient need a credit card?` is open by default while `How long does the gift last?` is collapsed.
    3. Click `How long does the gift last?` `<summary>`, then click again to collapse.
- **Expected Result**: All 4 steps render in sequence and each `<details>` FAQ item toggles `open` cleanly on click.

## TC-SG-003: Gift Plan Selection (`Monthly` / `Annually` Pricing & `Purchasing as a Gift`)
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `https://staging.bluknox.com/product/OTU=?gift=true`.
- **Steps**:
    1. Verify the **`Purchasing as a Gift`** banner and heading `"Pick the plan of your choice"`.
    2. With `role="switch"` in `Monthly` (`aria-checked="false"`), inspect `Business Plan (per user)` (`$6.99 / month`, `One-time payment price`, `COMPLIMENTARY ADD-ONS`) and `Personal Plan (per user)` (`$3.99 / month`, `One-time payment price`).
    3. Click the `Monthly` / `Annually` switch (`aria-checked="true"`) and inspect updated prices.
- **Expected Result**: Toggling to `Annually` updates `Business Plan (per user)` to `$69.99 / year ($5.83 / mo)` and `Personal Plan (per user)` to `$23.88 / year ($1.99 / mo)` while keeping `One-time payment price` visible.

## TC-SG-004: Authenticated Gift Customize Layout, Gift Notice & `Auto-Renew: Disabled`
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is authenticated on `/product/OTU=?gift=true` (e.g., logged-in test user).
- **Steps**:
    1. Click **`SELECT PLAN`** inside the `Personal Plan (per user)` card.
    2. Verify URL is `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true`.
    3. Verify `< Back to Plans` button, `Customize Your Personal Plan (per user)`, `$3.99 One-time payment`, `Order Summary` gift notice (`"Gift Purchase: A unique gift coupon code will be generated upon checkout for your recipient."`), `Auto-Renew: Disabled`, and `Total Due Today: $3.99 /mo`.
- **Expected Result**: Customize page loads with `gift=true`, `autoRenew=false`, `Disabled` auto-renew badge, and `Proceed to Checkout` enabled.

## TC-SG-005: `Review & Confirm Purchase` → `Proceed` → Stripe Gift Checkout Redirect
- **Priority**: Highest
- **Type**: Positive
- **Pre-conditions**: Authenticated user on `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true`.
- **Steps**:
    1. Click **`Proceed to Checkout`**.
    2. Verify the **`Review & Confirm Purchase`** dialog (`div[role="dialog"]`) displays the **`Disclaimer`** copy, **`Cancel`**, **`Proceed`**, and `X` close buttons.
    3. Click **`Proceed`** and monitor network/URL.
- **Expected Result**: `POST /api/checkout/` sends `{"product_id":95,"tier_id":167,"addons":[],"interval":"month","auto_renew":false,"is_gift":true}`, returns HTTP `200`, and redirects the browser to Stripe Checkout (`https://checkout.stripe.com/...`) showing `BluKnox Gold - Personal Plan (per user) (Gift)` at `$3.99` (or converted local currency).

## TC-SG-006: End-to-End Stripe Sandbox Payment → `Gift Purchase Successful!` Modal & `Done`
- **Priority**: Highest
- **Type**: Positive
- **Pre-conditions**: User is logged in with valid test credentials (`TEST_USER_EMAIL` / `TEST_USER_PASSWORD` loaded via `utils/env.ts`) and redirected to Stripe Sandbox Checkout (`checkout.stripe.com`) from `TC-SG-005`.
- **Steps**:
    1. On Stripe Checkout (`BluCygnus sandbox`), verify line item `BluKnox Gold - Personal Plan (per user) (Gift)` and currency switcher (`INR` / `$3.99`).
    2. Enter Stripe sandbox test card details: Card number `4242 4242 4242 4242`, Expiry `09/30`, CVC `333`, Name on card `Test-1`, Country `India`.
    3. Click **`Pay`**.
    4. Wait for redirect back to `https://staging.bluknox.com/?gift_success=true&code=<GIFT_CODE>`.
    5. Verify **`🎉 Gift Purchase Successful!`** dialog displays the generated `GIFT-XXXX-XXXX-XXXX` code (`span.font-mono`), click **`Copy Code`** and verify the button changes to **`Copied!`** and clipboard equals `<GIFT_CODE>`, verify clickable `/m/redeem-gift?code=<GIFT_CODE>` link, and `Receipt sent:` email notice.
    6. Click **`Done`**.
- **Expected Result**: Sandbox payment succeeds, a unique `GIFT-XXXX-XXXX-XXXX` coupon code is issued and displayed in the success modal, and clicking `Done` closes the modal and cleans the URL to `https://staging.bluknox.com/`.

## TC-SG-007: Shareable Redeem Link (`/m/redeem-gift?code=<CODE>`) Auto-Populates Input
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Valid or sample gift code format (e.g. `GIFT-GKMP-3SZ6-YHS4`).
- **Steps**:
    1. Navigate to `https://staging.bluknox.com/m/redeem-gift?code=GIFT-GKMP-3SZ6-YHS4` (or click the redemption link in the success modal).
    2. Inspect `#rg-code` input value.
- **Expected Result**: `#rg-code` automatically pre-populates with `GIFT-GKMP-3SZ6-YHS4` ready for the recipient to click `Redeem Gift`.

## TC-SG-008: Existing / Already-Subscribed User Direct Gift Purchase Without Block
- **Priority**: Highest
- **Type**: Positive
- **Pre-conditions**: User logs in via `/login` using existing `.env` credentials (`TEST_USER_EMAIL` / `TEST_USER_PASSWORD`, account may already hold an active subscription or prior trial).
- **Steps**:
    1. After logging in, navigate to `/` and click **`Send a Gift`** → **`Buy a gift`** (`/product/OTU=?gift=true`).
    2. Click **`SELECT PLAN`** under `Personal Plan (per user)` (dismissing any `Primary Subscription Notice` modal if triggered on profile/plans routes).
    3. Verify navigation to `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true`.
    4. Click **`Proceed to Checkout`** → **`Proceed`** on `Review & Confirm Purchase`.
- **Expected Result**: Unlike Free Trial, an already-subscribed/existing user is **not** blocked from purchasing a gift; `POST /api/checkout/` returns `200` and redirects cleanly to Stripe Gift Checkout.

## TC-SG-009: Unauthenticated Gift Purchase → `/login?redirectTo=...` → Dummy User `/signup` → Stripe Gift Purchase
- **Priority**: Highest
- **Type**: Positive
- **Pre-conditions**: User is logged out (`storageState` cleared).
- **Steps**:
    1. Navigate to `/`, click **`Send a Gift`** → **`Buy a gift`** (`/product/OTU=?gift=true`), and click **`SELECT PLAN`** under `Personal Plan (per user)`.
    2. On `/login?redirectTo=%2Fcheckout%2Fcustomize...gift%3Dtrue` (toast `"Please log in or sign up to proceed with the checkout."`), click **`Create an account`** (`a[href="/signup"]`).
    3. On `/signup`, register a fresh disposable dummy user (e.g. `gift_guest_<timestamp>@yopmail.com`, First Name `Gift`, Last Name `Buyer`, Country `India`, Password `Test@1234567`) and click **`Create Account`**.
    4. Verify `POST /api/auth/signup/` returns `201`, session is logged in immediately (redirects to `/` with toast `"User registered successfully."`; note `/signup` does not carry `redirectTo`).
    5. From `/`, resume **Send a Gift** → **`Buy a gift`** → **`SELECT PLAN`** → `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true`.
    6. Click **`Proceed to Checkout`** → **`Proceed`** (`Review & Confirm Purchase`) → enter Stripe sandbox card (`4242 4242 4242 4242`, `09/30`, `333`, Name `Test-1`) → click **`Pay`**.
- **Expected Result**: Brand-new dummy account logs in cleanly on signup, resumes gift checkout, completes Stripe payment (`POST /api/checkout/` → `200`), redirects to `/?gift_success=true&code=GIFT-XXXX-XXXX-XXXX`, and displays the **`Gift Purchase Successful!`** dialog with generated gift code and **`Done`** button.

## TC-SG-010: `Business Plan` Gift Checkout Payload (`tier_id=166`) & Annual Toggle Interval
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Authenticated user on `/product/OTU=?gift=true`.
- **Steps**:
    1. Click **`SELECT PLAN`** inside `Business Plan (per user)`.
    2. Intercept `POST /api/checkout/` locally and confirm Monthly checkout payload.
    3. Toggle **`Annual`** on the billing cycle control and confirm Annual checkout payload.
- **Expected Result**: URL uses `tierId=166&gift=true`; Monthly sends `tier_id: 166, interval: "month", auto_renew: false, is_gift: true, addons: []`; Annual displays `$69.99/yr` and sends `interval: "year"` with `is_gift: true`.

---

# 3. Negative Test Cases

## TC-SG-NEG-001: Unauthenticated `SELECT PLAN` / Direct Gift Checkout Redirects to `/login`
- **Priority**: Highest
- **Type**: Negative
- **Pre-conditions**: User is logged out (`GET /api/auth/profile/` → `401`).
- **Steps**:
    1. On `/product/OTU=?gift=true`, click **`SELECT PLAN`** for `Personal Plan (per user)`.
    2. Also navigate directly to `https://staging.bluknox.com/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true`.
- **Expected Result**: Both actions redirect immediately to `/login?redirectTo=%2Fcheckout%2Fcustomize%3FproductId%3D95%26interval%3Dmonth%26autoRenew%3Dfalse%26tierId%3D167%26gift%3Dtrue` without exposing checkout controls.

## TC-SG-NEG-002: Gift Add-on Customizations Locked (`-`/`+` & Cloud Storage `disabled`)
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: Authenticated user on `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true`.
- **Steps**:
    1. Inspect the alert box (`role="alert"`).
    2. Inspect `Decrease Additional Mobile Device`, `Increase Additional Mobile Device`, and `#cloud-storage-select` disabled states.
    3. Attempt to interact with the disabled controls.
- **Expected Result**: Alert reads `"Customizations unavailable for gifts"`, both `-`/`+` seat buttons and `#cloud-storage-select` have `disabled=""` (locked at `1` device and `2 GB (Included in Plan) — $0.00`), and add-on quantities cannot be altered.

## TC-SG-NEG-003: `Review & Confirm Purchase` Modal `Cancel` / `X` Aborts `POST /api/checkout/`
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: Authenticated user on `/checkout/customize?...&gift=true` with `Review & Confirm Purchase` dialog open.
- **Steps**:
    1. Monitor network requests for `/api/checkout/`.
    2. Click **`Cancel`** (and also verify **`Close`** `X` on a second open).
- **Expected Result**: Modal hides cleanly (`toBeHidden()` / `display: none`), zero `POST /api/checkout/` requests fire, and user remains on `/checkout/customize?...&gift=true`.

## TC-SG-NEG-004: Declined / Invalid Card on Stripe Gift Checkout Does Not Generate Gift Code
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: User is on Stripe Sandbox Checkout from `TC-SG-005`.
- **Steps**:
    1. Enter Stripe declined test card `4000 0000 0000 0002` with valid expiry/CVC and click **`Pay`**.
- **Expected Result**: Stripe displays a card declined error inline on `checkout.stripe.com`, does **not** redirect to `/?gift_success=true`, and no gift coupon code is issued.

## TC-SG-NEG-005: `Promotional Plan` Cannot Be Purchased as a Gift (Toast & Zero Checkout Call)
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: Authenticated user on `/product/OTU=?gift=true`.
- **Steps**:
    1. Monitor `POST /api/checkout/` requests.
    2. Click **`SELECT PLAN`** inside the `Promotional Plan` card.
- **Expected Result**: Toast displays `"Promotional plans cannot be purchased as a gift."`, URL remains `/product/OTU=?gift=true`, and zero `POST /api/checkout/` requests fire.

## TC-SG-NEG-006: Double-Clicking Confirm `Proceed` Fires Single `POST /api/checkout/` Request
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: Authenticated user on `/checkout/customize?...&gift=true` with `Review & Confirm Purchase` modal open and `POST /api/checkout/` intercepted with a short delay.
- **Steps**:
    1. Double-click **`Proceed`**.
    2. Count outgoing `POST /api/checkout/` requests.
- **Expected Result**: Only **1** `POST /api/checkout/` request is fired.

## TC-SG-NEG-007: Returning / Canceling From Stripe Checkout Does Not Show Gift Success Modal
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: Authenticated user redirected to Stripe Checkout from `TC-SG-005`.
- **Steps**:
    1. Navigate back from `checkout.stripe.com` without paying.
- **Expected Result**: URL does not contain `gift_success=true` and the `Gift Purchase Successful!` dialog stays hidden.

---

# 4. Edge Cases

## TC-SG-EDGE-001: Customize `Monthly` vs `Annual` Toggle Updates Summary & `POST` Payload Without Mutating URL
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: Authenticated user on `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true`.
- **Steps**:
    1. Select **`Annual`** in the `BILLING CYCLE` radiogroup (`getByRole('radio', { name: 'Annual' })`).
    2. Verify header price, summary label, `Total Due Today`, and URL.
    3. Intercept `POST /api/checkout/` and confirm `interval: "year"`, `auto_renew: false`, `is_gift: true`.
    4. Switch back to **`Monthly`**.
- **Expected Result**: Selecting `Annual` updates price to `$23.88` / `BluKnox Gold (Annual)` / `$23.88/yr`, sends `interval: "year"` on checkout while preserving URL query parameters and `Auto-Renew: Disabled`; switching back restores `$3.99/mo`.

## TC-SG-EDGE-002: `Promotional Plan` Fixed Pricing & Non-Interactive `Try Free for 30 Days` Badge
- **Priority**: Low
- **Type**: Edge
- **Pre-conditions**: User is on `/product/OTU=?gift=true`.
- **Steps**:
    1. Toggle `Monthly` / `Annually` switch (`role="switch"`) and observe the `Promotional Plan` card (`$5.00 / 3 Months ($1.67 / mo)`).
    2. Inspect the `Try Free for 30 Days` element tag/cursor.
- **Expected Result**: `Promotional Plan` stays fixed at `$5.00 / 3 Months` regardless of the toggle, and `Try Free for 30 Days` is an informational `<span>` badge rather than a navigation trigger.

## TC-SG-EDGE-003: Missing / Empty `?code=` Parameter on `/?gift_success=true` & `/m/redeem-gift`
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: Clean browser tab.
- **Steps**:
    1. Navigate to `https://staging.bluknox.com/?gift_success=true` (missing `code`).
    2. Navigate to `https://staging.bluknox.com/m/redeem-gift?code=` (empty `code`).
- **Expected Result**: Neither route crashes or shows `Unexpected Application Error`; missing `?code=` keeps the `Gift Purchase Successful!` dialog unmounted; `/m/redeem-gift?code=` renders `#rg-code` empty with `placeholder="GIFT-XXXX-XXXX-XXXX"`.

## TC-SG-EDGE-003b: Invalid `?code=INVALID-123` Should Not Show Gift Success Modal *(Known Bug)*
- **Priority**: Medium
- **Type**: Edge / Spoof Prevention
- **Pre-conditions**: Clean browser tab.
- **Steps**:
    1. Navigate to `https://staging.bluknox.com/?gift_success=true&code=INVALID-123`.
- **Expected Result**: The `Gift Purchase Successful!` modal should remain hidden (invalid code format / unverified code). *(Currently tracked with `test.fail()` in `send-gift.spec.ts` because staging renders the modal with `INVALID-123`.)*

## TC-SG-EDGE-004: Mobile Viewport (`375x667`) Responsiveness Across Entire Send a Gift Flow
- **Priority**: High
- **Type**: Edge / Responsive
- **Pre-conditions**: Browser viewport set to `375x667`.
- **Steps**:
    1. Visit `/m/send-gift?gift=true`, `/product/OTU=?gift=true`, `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true` (authenticated), and `/m/redeem-gift?code=GIFT-GKMP-3SZ6-YHS4`.
    2. Verify `document.documentElement.scrollWidth <= window.innerWidth` (`375`) and primary CTAs (`Buy a gift`, `SELECT PLAN`, `Proceed to Checkout`, `Redeem Gift`) are visible without horizontal clipping.
- **Expected Result**: All 4 gift flow screens render with zero horizontal overflow (`scrollWidth === 375`) and unobstructed primary CTAs.
