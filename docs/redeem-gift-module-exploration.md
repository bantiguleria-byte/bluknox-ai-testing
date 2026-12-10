# BluKnox — Redeem Gift Module Live Exploration

**Date:** 2026-12-03  
**Explorer:** Playwright DOM, Input Masking & Network Exploration (`https://staging.bluknox.com/profile` → `/m/redeem-gift`)  
**Tested States:** Authenticated (`banti.guleria@idsil.com`) & Unauthenticated (logged-out)  
**Scope:** Profile Sidebar Entry (`Redeem Gift`) & Standalone Page (`/m/redeem-gift`)

---

## 1. Navigation & Page Architecture

* **Sidebar Entry on `/profile`:**
  * Sidebar link (`a.text-base[href="/m/redeem-gift"]`, text `Redeem Gift`) listed between `Billing` and `Change Password`.
  * **Important Timing Finding:** Just like `/orders` and `/billing`, `/profile` may display an asynchronous `Primary Subscription Notice` modal (`Got it`, `View in Billing`, `Close`) after `/api/billing/` resolves, which intercepts pointer clicks on the sidebar `Redeem Gift` link unless dismissed first.
* **Standalone Route:** `https://staging.bluknox.com/m/redeem-gift`
  * Loaded dynamically via `GET /api/m/redeem-gift/` (`200 OK`) returning signed HTML (`redeem-gift.html`).
  * Unlike Profile tabs (`/profile`, `/orders`, `/billing`), `/m/redeem-gift` renders a standalone layout with **no `<main>` landmark** and **no left Profile sidebar**. Instead, content sits inside `div.rg-page` → `section.rg-card`.
  * Accessible both **logged in** and **logged out**.

---

## 2. DOM & Element Inventory (`.rg-page` / `section.rg-card`)

| Element | Selector / Role | Attributes & Observed Text | Notes |
|---|---|---|---|
| Back to Home | `a.rg-home` / `getByRole('link', { name: 'Back to Home' })` | `href="/"` | Navigates cleanly back to `https://staging.bluknox.com/`. |
| Card Region | `section.rg-card` | Accessible heading from `#rg-title` | Scopes `sign up` link cleanly away from navbar `Sign Up`. |
| Gift Icon | `span.rg-icon` | Decorative icon container | Rendered above `Redeem a Gift`. |
| Heading | `h1#rg-title` | `"Redeem a Gift"` | Primary page title (`H1`). |
| Intro Copy | `p.rg-intro` | `"Congratulations on receiving a gift of BluKnox Gold product! You only need to enter your coupon code to redeem your gift and download BluKnox on your PC and phone. A valid BluKnox account is needed. Please sign up if you don’t already have an account."` | Embedded `<a href="/signup">sign up</a>` link. |
| Label | `label[for="rg-code"]` | `"Enter Gift Coupon Code:"` | Linked directly to `#rg-code`. |
| Coupon Input | `input#rg-code` (`name="gift_code"`) | `type="text"`, `placeholder="GIFT-XXXX-XXXX-XXXX"`, `maxLength=19` | **Auto-uppercases** typed letters (`gift12ab34cd56ef` → `GIFT12AB34CD56EF`) without auto-inserting `-`; truncates at **19 characters**. |
| Submit Button | `getByRole('button', { name: 'Redeem Gift' })` | Text `"Redeem Gift"`, always enabled | Validates empty field client-side; submits coupon to API when non-empty. |

> **Locator Conflict Note:** When logged out, the header also contains `<a href="/signup">Sign Up</a>`. Any click or assertion on the inline `"sign up"` link **must** be scoped inside `section.rg-card` (or `p.rg-intro`) to avoid Playwright strict mode violations.

---

## 3. Input Formatting, Validation & Network Findings

1. **Empty Submission (`#rg-code` blank):**
   * Client-side check displays AntD toast (`.ant-message-notice-content`): **`"Please enter your gift coupon code."`**
   * Zero `/api/redeem-gift/` requests are sent.
2. **Input Masking & Length Boundary:**
   * Lowercase input `gift12ab34cd56ef` is automatically uppercased to `GIFT12AB34CD56EF` (no hyphens auto-added).
   * Typing `25` characters (`GIFT-1234-5678-9012-EXTRA`) is capped by `maxLength=19` at **`GIFT-1234-5678-9012`**.
3. **Invalid / Short Code Behavior (Authenticated):**
   * Submitting `GIFT-1234` or `GIFT-0000-0000-0000` calls `POST https://staging.bluknox.com/api/redeem-gift/` → HTTP `404` (`{"status":false,"status_code":404,"message":"Invalid gift coupon code."}`).
   * Displays `.ant-message-notice-content`: **`"Invalid gift coupon code."`** (observed rendered as duplicate notice elements in AntD message container).
4. **Invalid Code Behavior (Logged Out):**
   * Submitting `GIFT-0000-0000-0000` while unauthenticated calls `GET https://staging.bluknox.com/api/redeem-gift/validate/?code=GIFT-0000-0000-0000` → HTTP `404` (`{"status":false,"status_code":404,"message":"Invalid gift coupon code."}`).
   * Displays `.ant-message-notice-content`: **`"Invalid gift coupon code."`**, remaining on `/m/redeem-gift`.

---

## 4. Suggested Playwright Locators

```typescript
const sidebarRedeemLink = page.getByRole('link', { name: /Redeem Gift/i }).first();
const redeemPageRoot    = page.locator('.rg-page');
const backToHomeLink    = page.locator('a.rg-home');
const redeemCard        = page.locator('section.rg-card');
const redeemHeading     = page.locator('#rg-title');
const introSignUpLink   = redeemCard.getByRole('link', { name: 'sign up', exact: true });
const couponInput       = page.locator('#rg-code');
const redeemButton      = redeemCard.getByRole('button', { name: /Redeem Gift/i });
const toastMessage      = page.locator('.ant-message-notice-content');
```
