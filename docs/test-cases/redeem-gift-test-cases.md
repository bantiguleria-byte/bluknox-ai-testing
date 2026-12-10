# Manual Test Cases: Redeem Gift Module

**Route:** `/profile` → sidebar `Redeem Gift` → `/m/redeem-gift` (`https://staging.bluknox.com/m/redeem-gift`)  
**Reference Exploration:** [redeem-gift-module-exploration.md](../redeem-gift-module-exploration.md)

---

# 1. Navigation & Page Structure

## TC-RG-001: Verify Profile Sidebar Navigation to Redeem Gift & Page Layout
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is authenticated on `/profile`.
- **Steps**:
    1. Navigate to `https://staging.bluknox.com/profile` and dismiss any `Primary Subscription Notice` modal if present.
    2. Click **Redeem Gift** in the left profile navigation menu.
    3. Verify redirect to `https://staging.bluknox.com/m/redeem-gift` and visibility of `Back to Home` link, `Redeem a Gift` (`#rg-title`), instructional paragraph, `Enter Gift Coupon Code:` label, `#rg-code` input (`placeholder="GIFT-XXXX-XXXX-XXXX"`), and `Redeem Gift` button.
- **Expected Result**: Clicking `Redeem Gift` navigates cleanly to `/m/redeem-gift` and renders the complete Redeem a Gift card layout.

## TC-RG-002: Verify "Back to Home" Link Navigates to Landing Page
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: User is on `/m/redeem-gift`.
- **Steps**:
    1. Click the **Back to Home** link (`a.rg-home`).
    2. Observe browser URL.
- **Expected Result**: Browser navigates cleanly back to `/` (`https://staging.bluknox.com/`).

## TC-RG-003: Verify Inline "sign up" Link Navigates to Signup (Logged Out)
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: User is logged out on `https://staging.bluknox.com/m/redeem-gift`.
- **Steps**:
    1. Locate the inline **sign up** link inside `section.rg-card` (`Please sign up if you don’t already have an account`).
    2. Click **sign up**.
- **Expected Result**: User is navigated cleanly to `/signup`.

---

# 2. Coupon Code Formatting & Boundary Checks

## TC-RG-004: Verify Empty Coupon Submission Validation
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: User is on `/m/redeem-gift` with an empty coupon field.
- **Steps**:
    1. Leave `Enter Gift Coupon Code:` blank.
    2. Click **Redeem Gift**.
- **Expected Result**: Client-side validation triggers error toast `"Please enter your gift coupon code."` and does not send any `/api/redeem-gift/` request.

## TC-RG-005: Verify Coupon Input Auto-Uppercase Conversion & 19-Character Max Length
- **Priority**: Medium
- **Type**: Boundary / Edge
- **Pre-conditions**: User is on `/m/redeem-gift`.
- **Steps**:
    1. Type lowercase alphanumeric characters (`gift12ab34cd56ef`) into `#rg-code` and read the input value.
    2. Clear the input and type 25 characters (`GIFT-1234-5678-9012-EXTRA`).
- **Expected Result**: Typed letters convert automatically to uppercase (`GIFT12AB34CD56EF`) and input caps strictly at 19 characters (`GIFT-1234-5678-9012`).

---

# 3. Invalid & Unauthenticated Redemption Handling

## TC-RG-006: Verify Invalid Full-Format Coupon Submission (Authenticated)
- **Priority**: High
- **Type**: Negative
- **Pre-conditions**: User is logged in on `/m/redeem-gift`.
- **Steps**:
    1. Enter fake full-format code `GIFT-0000-0000-0000` into `#rg-code`.
    2. Click **Redeem Gift**.
    3. Observe API response and UI toast.
- **Expected Result**: `POST /api/redeem-gift/` returns HTTP `404` (`"Invalid gift coupon code."`) and the page displays error toast `"Invalid gift coupon code."` without navigating away.

## TC-RG-007: Verify Partial / Short Coupon Code Submission Rejection
- **Priority**: Medium
- **Type**: Negative
- **Pre-conditions**: User is logged in on `/m/redeem-gift`.
- **Steps**:
    1. Enter short partial code `GIFT-1234` into `#rg-code`.
    2. Click **Redeem Gift**.
- **Expected Result**: Error toast `"Invalid gift coupon code."` is shown and user remains on `/m/redeem-gift`.

## TC-RG-008: Verify Unauthenticated Coupon Validation Endpoint Behavior
- **Priority**: High
- **Type**: Negative / Security
- **Pre-conditions**: User is logged out on `https://staging.bluknox.com/m/redeem-gift`.
- **Steps**:
    1. Enter fake code `GIFT-0000-0000-0000` into `#rg-code`.
    2. Click **Redeem Gift**.
    3. Inspect API request and UI feedback.
- **Expected Result**: `GET /api/redeem-gift/validate/?code=GIFT-0000-0000-0000` returns HTTP `404` and displays `"Invalid gift coupon code."` cleanly without unhandled errors.

---

# 4. Seeded / Valid Coupon Flow (Manual Only — No Shared Staging Code)

## TC-RG-009: Verify Valid Unused Gift Coupon Redemption *(Manual / Requires Valid Test Code)*
- **Priority**: High
- **Type**: Positive (Manual Only unless a valid staging test coupon is provided)
- **Pre-conditions**: User is authenticated with a valid, unredeemed BluKnox Gold gift coupon code (`GIFT-XXXX-XXXX-XXXX`).
- **Steps**:
    1. Navigate to `/m/redeem-gift`, enter the valid gift coupon code, and click **Redeem Gift**.
    2. Confirm success message and check `/billing` and `/orders` for the activated BluKnox Gold license.
- **Expected Result**: Coupon is redeemed once, subscription/license appears in the user's account, and reusing the same code is rejected.


