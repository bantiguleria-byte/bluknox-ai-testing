# BluKnox — Send a Gift Module Live Exploration & DOM Inventory

**Date:** 2026-12-24  
**Explorer:** Chrome DevTools Browser Subagent (`chrome_devtools` MCP) + User E2E Screenshots  
**Base URL:** `https://staging.bluknox.com`  
**Flow Routes:** `/` → `/m/send-gift?gift=true` → `/product/OTU=?gift=true` → `/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true` → `checkout.stripe.com` → `/?gift_success=true&code=<CODE>` → `/m/redeem-gift?code=<CODE>`  
**Related Module:** [redeem-gift-module-exploration.md](./redeem-gift-module-exploration.md)  
**Scope:** Entry card, Send a Gift marketing/FAQ page, Gift plan selection (`Monthly`/`Annually`), auth redirect guard, gift checkout customize lockouts & `Review & Confirm Purchase` modal, Stripe Checkout handoff, `Gift Purchase Successful!` modal, pre-filled redeem URL, and mobile responsiveness (`375x667`).

---

## 1. End-to-End Flow Summary

1. **Step 1 — Landing Hero Card (`/`):** Clicking **`Send a Gift`** (`a.bk-mini-card[href="/m/send-gift?gift=true"]`) navigates to `/m/send-gift?gift=true`.
2. **Step 2 — Send a Gift Page (`/m/send-gift?gift=true`):** Displays `Back to Home`, `Give the gift of privacy.`, `Buy a gift` (hero) / `Buy a gift →` (BluKnox Gold card), `Have a gift code? Redeem it`, `9` BluKnox Gold features, `4` How-it-works steps, `Received a gift?` (`Redeem a gift →`), and `5` native `<details>` FAQ items.
3. **Step 3 — Gift Plan Selection (`/product/OTU=?gift=true`):** Displays `Purchasing as a Gift` banner, `Monthly`/`Annually` toggle (`role="switch"`), and `3` plan cards (`Business Plan (per user)`, `Personal Plan (per user)`, `Promotional Plan`).
   - **Auth Guard:** Clicking `SELECT PLAN` while unauthenticated (or visiting `/checkout/customize?...&gift=true` directly) redirects to `/login?redirectTo=%2Fcheckout%2Fcustomize...`.
4. **Step 4 — Gift Customize & Confirm (`/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true`):**
   - Requires authentication. Displays `Customizations unavailable for gifts` alert, **disabled** Mobile Device Seats (`-` / `+`, locked at `1`), **disabled** Cloud Storage dropdown (`2 GB (Included in Plan) — $0.00`), `Auto-Renew: Disabled`, and `Monthly`/`Annual` billing-cycle segmented radio control.
   - Clicking `Proceed to Checkout` opens `Review & Confirm Purchase` (`Disclaimer`, `Cancel`, `Proceed`). Clicking `Proceed` calls `POST /api/checkout/` (`200`) and redirects to Stripe Checkout (`BluKnox Gold - Personal Plan (per user) (Gift)`).
5. **Step 5 — Gift Purchase Success Modal (`/?gift_success=true&code=<GIFT_CODE>`):**
   - Completing Stripe payment redirects back to `/?gift_success=true&code=<GIFT_CODE>`, rendering the `🎉 Gift Purchase Successful!` modal with the coupon code, `Copy Code` button, clickable `/m/redeem-gift?code=<GIFT_CODE>` link, `Receipt sent:` notice, `Done` button, and `X` close button.
6. **Step 6 — Pre-Filled Redeem Link (`/m/redeem-gift?code=<GIFT_CODE>`):**
   - Opening the shareable redemption link auto-populates `#rg-code` with `<GIFT_CODE>`.

---

## 2. Exploration Coverage Checklist

| Scope Item | Route / Component | Observed Result | Status |
|---|---|---|:---:|
| Landing `Send a Gift` mini-card | `/` | Unique `a.bk-mini-card[href="/m/send-gift?gift=true"]` routes cleanly | Verified |
| Send a Gift page & FAQ accordion | `/m/send-gift?gift=true` | `Buy a gift` x2, `Redeem` CTAs x2, 9 features, 4 steps, 5 `<details>` FAQ items | Verified |
| Gift plan selection & Monthly/Annual toggle | `/product/OTU=?gift=true` | Business (`$6.99/mo` ↔ `$69.99/yr`), Personal (`$3.99/mo` ↔ `$23.88/yr`), Promo (`$5.00 / 3 Months`) | Verified |
| Unauthenticated checkout guard | `/product/OTU=?gift=true` → `/checkout/customize` | Redirects to `/login?redirectTo=...` (`GET /api/auth/profile/` → `401`) | Verified |
| Authenticated Gift Customize lockouts | `/checkout/customize?...&gift=true` | `-`/`+` buttons & `#cloud-storage-select` verified `disabled`; `Auto-Renew: Disabled`; `Monthly`/`Annual` updates price | Verified |
| `Review & Confirm Purchase` modal → Stripe | `/checkout/customize?...&gift=true` | `Cancel` hides modal (`display: none`); `Proceed` → `POST /api/checkout/` (`200`) → `checkout.stripe.com` | Verified |
| Stripe card payment completion | `checkout.stripe.com` → `/?gift_success=true&code=...` | Observed via user E2E screenshots (`BluKnox Gold - Personal Plan (per user) (Gift)` → `GIFT-GKMP-3SZ6-YHS4`) | Verified (Visual) |
| Gift Purchase Successful modal | `/?gift_success=true&code=GIFT-GKMP-3SZ6-YHS4` | Renders `🎉 Gift Purchase Successful!`, code, `Copy Code`, redeem link, `Done` resets URL to `/` | Verified |
| Pre-filled Redeem URL | `/m/redeem-gift?code=GIFT-GKMP-3SZ6-YHS4` | `#rg-code` auto-populates with `GIFT-GKMP-3SZ6-YHS4` | Verified |
| Mobile responsiveness (`375x667`) | All Gift routes | `scrollWidth === 375` (zero horizontal overflow) on `/m/send-gift`, `/product/OTU=`, `/checkout/customize`, `/m/redeem-gift` | Verified |

---

## 3. Verified Playwright Locators & Strict-Mode Notes

### A. Step 1 & Step 2 (`/` → `/m/send-gift?gift=true`)
| Element | Tag / Attrs | Match Count | Classification | Verified Playwright Locator | Strict-Mode Notes |
|---|---|---|---|---|---|
| Hero `Send a Gift` Card | `a.bk-mini-card[href="/m/send-gift?gift=true"]` | 1 | **VERIFIED** | `page.getByRole('link', { name: /Send a Gift/i })` | Unique on `/` |
| `Back to Home` | `a.sg-home[href="/?gift=true"]` | 1 | **VERIFIED** | `page.getByRole('link', { name: 'Back to Home' })` | Links to `/?gift=true` |
| Heading (`<h1>`) | `h1#sg-title` | 1 | **VERIFIED** | `page.locator('#sg-title')` | `"Give the gift of privacy."` |
| Hero `Buy a gift` | `a.sg-btn.sg-primary[href="/product/OTU=?gift=true"]` | **2** (substring) | **VERIFIED** | `page.getByRole('link', { name: 'Buy a gift', exact: true })` | **Warning:** Substring `/buy a gift/i` matches 2 (`Buy a gift` + `Buy a gift →`) |
| Card `Buy a gift →` | `a.sg-btn.sg-primary[href="/product/OTU=?gift=true"]` | **2** (substring) | **VERIFIED** | `page.getByRole('link', { name: 'Buy a gift →', exact: true })` | Inside BluKnox Gold feature card |
| `Have a gift code? Redeem it` | `a.sg-btn.sg-ghost[href="/m/redeem-gift?gift=true"]` | 1 | **VERIFIED** | `page.getByRole('link', { name: 'Have a gift code? Redeem it' })` | Hero secondary CTA |
| `Redeem a gift →` | `a.sg-btn[href="/m/redeem-gift?gift=true"]` | 1 | **VERIFIED** | `page.getByRole('link', { name: 'Redeem a gift →' })` | Inside `section.sg-received` |
| FAQ Accordion Items | `.sg-faq-list details` (`5` items) | 5 | **VERIFIED** | `page.locator('.sg-faq-list details')` | 1st item (`Does my recipient need a credit card?`) open by default |
| `Contact us` Link | `a[href="/contact-us?gift=true"]` | 1 | **VERIFIED** | `page.getByRole('link', { name: 'Contact us' })` | Below FAQ list |

### B. Step 3 — Gift Plan Selection (`/product/OTU=?gift=true`)
| Element | Tag / Role | Match Count | Classification | Verified Playwright Locator | Strict-Mode Notes |
|---|---|---|---|---|---|
| `All Products` Link | `a[href="/#product-section?gift=true"]` | **2** | **VERIFIED** | `page.getByRole('link', { name: /All Products/i }).first()` | Top & bottom of page; use `.first()` |
| `Try Free for 30 Days` | `span` | 1 | **VERIFIED** | `page.getByText('Try Free for 30 Days', { exact: true })` | Non-interactive badge (`cursor: auto`) |
| `Purchasing as a Gift` Banner | `h4` + `<p>` | 1 | **VERIFIED** | `page.getByText(/Purchasing as a Gift/i)` | Gift checkout notice |
| `Pick the plan of your choice` | `h1` | 1 | **VERIFIED** | `page.getByRole('heading', { name: 'Pick the plan of your choice', level: 1 })` | Main `<h1>` |
| Monthly / Annually Switch | `button[role="switch"]` | 1 | **VERIFIED** | `page.getByRole('switch')` | `aria-checked="false"` (Monthly) / `"true"` (Annually) |
| Plan Cards & `SELECT PLAN` | `h3` + `button` | **3** (`SELECT PLAN`) | **VERIFIED** | Scope inside card container, e.g. `page.locator('div').filter({ has: page.getByRole('heading', { name: 'Personal Plan (per user)', level: 3 }) }).getByRole('button', { name: 'SELECT PLAN' }).first()` | 3 cards: `Business Plan (per user)`, `Personal Plan (per user)`, `Promotional Plan` |

### C. Step 4 — Gift Customize & Confirm Modal (`/checkout/customize?...&gift=true`)
| Element | Tag / Attrs | Match Count | Classification | Verified Playwright Locator | Notes |
|---|---|---|---|---|---|
| `Back to Plans` | `button[type="button"]` | 1 | **VERIFIED** | `page.getByRole('button', { name: /Back to Plans/i })` | `<button>`, not `<a>` |
| Customize Heading | `h1` | 1 | **VERIFIED** | `page.getByRole('heading', { name: /Customize Your Personal Plan/i, level: 1 })` | Displays `$3.99 One-time payment` (Monthly) / `$23.88` (Annual) |
| Billing Cycle Radio Group | `div[role="radiogroup"]` | 1 | **VERIFIED** | `page.getByRole('radio', { name: 'Monthly' })` / `getByRole('radio', { name: 'Annual' })` | `Annual` updates summary to `$23.88/yr` without changing URL |
| Gift Lockout Alert | `div[role="alert"].ant-alert-info` | 1 | **VERIFIED** | `page.getByRole('alert')` | `"Customizations unavailable for gifts"` |
| Mobile Seats `-` / `+` | `button[disabled]` | 1 each | **VERIFIED** | `page.getByRole('button', { name: 'Decrease Additional Mobile Device' })` / `Increase Additional Mobile Device` | Both have `disabled=""` |
| Cloud Storage Select | `input#cloud-storage-select[disabled]` | 1 | **VERIFIED** | `page.locator('#cloud-storage-select')` | `disabled=""`, shows `"2 GB (Included in Plan) — $0.00"` |
| Auto-Renew Tag | `span.ant-tag-gold` | 1 | **VERIFIED** | `page.getByText('Disabled', { exact: true })` | Inside `Order Summary` |
| `Proceed to Checkout` | `button[type="button"].ant-btn-primary` | 1 | **VERIFIED** | `page.getByRole('button', { name: /Proceed to Checkout/i })` | Opens confirmation dialog |
| Confirm Modal | `div[role="dialog"]` | 1 | **VERIFIED** | `page.getByRole('dialog', { name: 'Review & Confirm Purchase' })` | `Cancel` hides via `display: none` (keeps `[role="dialog"]` mounted — use `toBeHidden()`, not `toHaveCount(0)`!) |
| Confirm `Cancel` / `Proceed` | `button` inside dialog | 1 each | **VERIFIED** | `dialog.getByRole('button', { name: 'Cancel', exact: true })` / `dialog.getByRole('button', { name: 'Proceed', exact: true })` | `Proceed` calls `POST /api/checkout/` (`200`) → `checkout.stripe.com` |

### D. Step 5 & Step 6 — Success Modal & Pre-filled Redeem
| Element | Tag / Attrs | Match Count | Classification | Verified Playwright Locator | Notes |
|---|---|---|---|---|---|
| Success Dialog | `div[role="dialog"].rounded-3xl` | 1 | **VERIFIED** | `page.getByRole('dialog')` | Renders on `/?gift_success=true&code=<CODE>` (even unauthenticated) |
| Success Heading | `h2` | 1 | **VERIFIED** | `page.getByRole('heading', { name: /Gift Purchase Successful!/i, level: 2 })` | `"🎉 Gift Purchase Successful!"` |
| Coupon Code Display | `span.font-mono` | 1 | **VERIFIED** | `dialog.locator('span.font-mono')` | Displays `GIFT-XXXX-XXXX-XXXX` |
| `Copy Code` Button | `button` | 1 | **VERIFIED** | `dialog.getByRole('button', { name: /Copy Code/i })` | Copies coupon code |
| Redeem Links | `a[href*="/m/redeem-gift"]` | **2** | **VERIFIED** | `dialog.locator('a[href*="/m/redeem-gift"]').first()` | Both open `/m/redeem-gift?code=<CODE>` (`target="_blank"`) |
| `Done` / `X` Close | `button` | 1 each | **VERIFIED** | `dialog.getByRole('button', { name: 'Done', exact: true })` / `dialog.getByRole('button', { name: 'Close' })` | `Done` closes modal & clears query string to `/` |
| Pre-filled Code Input | `input#rg-code` | 1 | **VERIFIED** | `page.locator('#rg-code')` | Auto-populates `value` from `?code=<CODE>` |

---

## 4. Network & Console Findings
- **APIs Observed:**
  - `GET /api/m/send-gift` (`301`) → `GET /api/m/send-gift/` (`200`) + `GET /media/marketing/send-gift.html?...` (`200`)
  - `GET /api/products/?tag=bluknox` (`200`), `GET /api/products/95/?tag=bluknox` (`200`), `GET /api/white_notes/?tag=bluknox&q=95` (`200`)
  - `GET /api/auth/profile/` (`401` unauthenticated → triggers `/login?redirectTo=...` on checkout routes; `200` authenticated)
  - `POST /api/checkout/` (`200` on `Proceed` → returns Stripe `checkout.stripe.com` URL for `BluKnox Gold - Personal Plan (per user) (Gift)`)
  - `GET /api/m/redeem-gift` (`301`) → `GET /api/m/redeem-gift/` (`200`)
- **Console:** Zero uncaught JS runtime errors; `401` logged on unauthenticated `/api/auth/profile/` check.
