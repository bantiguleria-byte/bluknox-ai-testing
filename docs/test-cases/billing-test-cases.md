# Manual Test Cases: Billing & Subscription Module

**Route:** `/billing` (`https://staging.bluknox.com/billing`)  
**Reference Exploration:** [billing-module-exploration.md](../billing-module-exploration.md)

---

# 1. Navigation, Sections & Empty State

## TC-BILL-001: Verify Billing Navigation, Primary Alert Banner & Section Headings
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Multi-subscription user is logged in and navigates to `/billing`.
- **Steps**:
    1. Navigate to `https://staging.bluknox.com/billing` and dismiss any `Primary Subscription Notice` entry modal (`Got it`).
    2. Verify breadcrumb `User Profile > Billing` and headings: `Billing & Subscription`, `Your Subscription`, `Payment Methods`, and `Billing History`.
    3. Verify the top info banner displays `Primary Subscription: BluKnox Classic — Business Plan (per user)` and expiration date.
- **Expected Result**: All billing sections and primary subscription alert banner render accurately without errors.

## TC-BILL-002: Verify Empty Billing State for Brand-New User with Zero Subscriptions
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: Register and authenticate as a brand-new user via `/signup`.
- **Steps**:
    1. Navigate to `https://staging.bluknox.com/billing`.
    2. Observe the main content area once `/api/billing/` resolves.
- **Expected Result**: Breadcrumb and `Billing & Subscription` heading render cleanly with empty-state message `"No billing data found"` and zero subscription cards.

---

# 2. Subscription Cards, Change Plan & Cancel Guard

## TC-BILL-003: Verify Subscription Cards Metadata & Status Variants (Active / Canceled / Trialing)
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/billing` with existing subscriptions.
- **Steps**:
    1. Inspect rendered subscription cards under `Your Subscription`.
    2. Verify status badges (`ACTIVE`, `Primary Subscription`, `CANCELED`, or `TRIALING` / `30-Day Free Trial` on trial accounts), billing figures (`EXPIRES ON` / `NEXT RENEWAL` / `TRIAL ENDS ON`, `UPCOMING CHARGE`, `LAST PAYMENT`, `AUTO-RENEWAL`), `Manage Payment Method` link (`#payment-methods`), and `Plan Details` breakdown.
    3. Verify conditional renewal buttons (`Enable Auto Renew` + disabled `Cancellation Scheduled` vs `Cancel Subscription`).
- **Expected Result**: Every card displays consistent billing metrics, status badges, and renewal action controls matching its subscription state.

## TC-BILL-004: Verify Change Plan Dropdown Options, Current Marker & Downgrade Guard
- **Priority**: High
- **Type**: Negative / Edge
- **Pre-conditions**: User is on `/billing` viewing an active subscription card with a `CHANGE PLAN:` dropdown.
- **Steps**:
    1. Click the `CHANGE PLAN:` combobox on an active subscription card.
    2. Inspect all rendered dropdown options.
    3. Press `Escape` to close without changing the plan.
- **Expected Result**: Current plan option is marked `(Current)`, and ineligible lower-tier plans are disabled/labeled `(Downgrade not available)`.

## TC-BILL-005: Verify Cancel Subscription Confirmation Popconfirm & Safe "No" Dismissal
- **Priority**: High
- **Type**: Edge (Non-Destructive)
- **Pre-conditions**: User is on `/billing` with at least one active renewing card displaying `Cancel Subscription`.
- **Steps**:
    1. Scroll to and click `Cancel Subscription` (after dismissing any overlay modal).
    2. Verify the confirmation popconfirm appears with title `"Cancel Subscription?"`, export/data-retention warning copy, and buttons `No` and `Yes, Cancel`.
    3. Click **No** (never confirm cancellation on shared test account).
- **Expected Result**: Popconfirm displays clear cancellation warnings and dismisses cleanly on `No`, keeping the subscription `ACTIVE` without firing a cancel request.

---

# 3. Available Add-ons Modal

## TC-BILL-006: Verify Available Add-ons Modal Opens & Lists All Add-on Options
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/billing`.
- **Steps**:
    1. Click **Add Add-on** on a subscription card and wait for `GET /api/subscription-manage/<sub_id>/available-addons/`.
    2. Verify modal title `Available Add-ons`, checkboxes (`Additional Cloud Storage - 10GB`, `Additional Cloud Storage - 50GB` `Stackable`, `Absolute Privacy Shield (APS) data sharing`, `Additional Mobile Device`), pricing labels, and `Close` (`X`) button.
- **Expected Result**: Modal loads all available add-ons and prices cleanly, and closes via `Close` (`X`).

## TC-BILL-007: Verify Add-ons Modal Checkout Button Disabled Until Selection (Edge Guard)
- **Priority**: High
- **Type**: Negative / Edge
- **Pre-conditions**: `Available Add-ons` modal is open on `/billing`.
- **Steps**:
    1. Verify **Checkout** button is **disabled** initially when zero checkboxes are checked.
    2. Check the first add-on checkbox and verify **Checkout** becomes **enabled**.
    3. Uncheck the checkbox and verify **Checkout** returns to **disabled**.
    4. Click **Close (`X`)** without checking out.
- **Expected Result**: Checkout cannot be triggered with empty selection; button enablement accurately mirrors checkbox selection state.

---

# 4. Payment Methods & Stripe Setup Redirect

## TC-BILL-008: Verify Payment Methods Section & Add New Card Stripe Cancel-Return Flow
- **Priority**: High
- **Type**: Positive / E2E
- **Pre-conditions**: User is on `/billing` under `Payment Methods`.
- **Steps**:
    1. Verify `Payment Methods` heading, `"No payment methods saved."` text (when empty), and `Add New Card` button.
    2. Also verify clicking `Manage Payment Method` link updates anchor to `#payment-methods`.
    3. Click **Add New Card** and wait for `POST /api/billing/setup-card/` redirect to `checkout.stripe.com`.
    4. Click **Back** (`Back to BluCygnus sandbox`) on Stripe Hosted Setup.
- **Expected Result**: User is redirected to Stripe Setup session and returns safely to `https://staging.bluknox.com/billing?setup_status=cancelled` with no card added.

---

# 5. Billing History Table, Invoices & Pagination

## TC-BILL-009: Verify Billing History Table Columns, PAID Rows & Invoice PDF Links
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User scrolls to `Billing History` on `/billing`.
- **Steps**:
    1. Verify table headers: `Date`, `Amount`, `Status`, and `Invoice`.
    2. Verify up to 5 invoice rows render by default with `$` amounts, `PAID` status, and `Download` links pointing to `https://pay.stripe.com/invoice/.../pdf`.
- **Expected Result**: All billing history columns, paid statuses, and valid Stripe invoice PDF links render cleanly.

## TC-BILL-010: Verify Billing History Pagination Controls & Page Size Selector
- **Priority**: Medium
- **Type**: Positive / Edge
- **Pre-conditions**: User is on `/billing` → `Billing History` with more than 5 invoices (`Page 1` & `Page 2`).
- **Steps**:
    1. Verify `Previous` pagination button is **disabled** on Page `1`.
    2. Click **Page 2** (or `Next Page`), verify Page `2` becomes active and `Previous` becomes enabled.
    3. Open the `Page Size` dropdown (`5 / page`), verify options (`5 / page`, `10 / page`, `20 / page`, `50 / page`, `100 / page`), select `10 / page`, and confirm rows expand beyond 5 without errors.
- **Expected Result**: Pagination navigation, disabled boundary state on Page 1, and dynamic Page Size switching work accurately.
