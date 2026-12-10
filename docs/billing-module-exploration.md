# BluKnox — Billing & Subscription Module Live Exploration

**Date:** 2026-12-03  
**Explorer:** Playwright DOM & Network Exploration (`https://staging.bluknox.com/billing`) + User Screenshot (`TRIALING` Free Trial card)  
**Authenticated Accounts:** `banti.guleria@idsil.com` (multi-subscription) & fresh signup empty-state check  
**Scope:** Billing & Subscription Route (`/billing`)

---

## 1. Navigation, Entry Modal & Empty State

* **URL:** `https://staging.bluknox.com/billing`
* **Breadcrumb:** `User Profile > Billing`
* **Page Heading:** `Billing & Subscription` (`level="2"`)
* **Entry Modal (`Primary Subscription Notice`):**
  * Appears asynchronously **after** `/api/billing/` renders for multi-subscription accounts (`Got it`, `View in Billing`, `Close`).
* **Empty State (Brand-New User):**
  * Displays breadcrumb `User Profile > Billing`, heading `Billing & Subscription`, and text: **`"No billing data found"`**.
* **API Calls Observed:**
  * `GET /api/billing/` (`200 OK`)
  * `GET /api/products/?tag=bluknox` (`200 OK`)
  * `GET /api/subscription-manage/<sub_id>/available-addons/` (`200 OK`)
  * `POST /api/billing/setup-card/` (`200 OK`, returns Stripe Setup session URL)

---

## 2. Section-by-Section DOM & Element Inventory

### A. Your Subscription (`heading "Your Subscription"`, `level="4"`)
* **Top Info Banner (`[role="alert"]` / `.ant-alert`):**
  * `"Primary Subscription: BluKnox Classic — Business Plan (per user) (Expires October 8, 2027) Going forward, this will be your primary subscription..."`
* **Subscription Cards (`.ant-card` — 4 cards rendered for test account):**
  * **Card Variants Observed:**
    1. `ACTIVE` + `Primary Subscription` badge (`EXPIRES ON`, `Enable Auto Renew`, disabled `Cancellation Scheduled`)
    2. `ACTIVE` auto-renewing (`NEXT RENEWAL`, `Cancel Subscription`)
    3. `CANCELED` (`EXPIRES ON`, `Enable Auto Renew`)
    4. `TRIALING` / `30-Day Free Trial` *(from live trial account view)*: `TRIAL ENDS ON`, `$0.00` (`Complimentary Free Trial` / `No charge during trial`), `AUTO-RENEWAL: N Days Left`, `Plan Details` (`$3.99/month`, `1 Device included • 2 GB Cloud Storage`)
  * **Card Elements & Actions:**
    * Link: `Manage Payment Method` (`href="#payment-methods"`)
    * Subsection Headings (`level="5"`): `Plan Details`, `Active Add-ons`
    * **Cancel Subscription Popconfirm (`.ant-popconfirm:visible`):**
      * Title: `Cancel Subscription?`
      * Body: `"Are you sure? This will cancel your plan at the end of the billing period. If you proceed, please export your data from BluKnox on your PC..."`
      * Buttons: `No`, `Yes, Cancel`
    * **Change Plan Combobox (`CHANGE PLAN:`):**
      * `.ant-select` inside card -> `.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option`
      * Options observed:
        * `Personal Plan (per user) ($47.88/year) (Downgrade not available)` *(disabled)*
        * `Business Plan (per user) ($107.88/year) (Current)` *(active)*
        * `Business Plan (per user) ($107.88/year)`
        * `Business Plan (per user) ($24.00/year) (Downgrade not available)` *(disabled)*
    * **Add Add-on Button & `Available Add-ons` Modal (`role="dialog"`):**
      * Trigger: `button "Add Add-on"` -> calls `GET /api/subscription-manage/<sub_id>/available-addons/`
      * Checkboxes:
        * `Additional Cloud Storage - 10GB` (`$12.00/yr`)
        * `Additional Cloud Storage - 50GB` `Stackable` (`$30.00/yr`)
        * `Absolute Privacy Shield (APS) data sharing` (`$17.88/yr`)
        * `Additional Mobile Device` (`$8.99/yr`)
      * `Checkout` button: **`disabled` initially**, becomes **enabled** when ≥1 checkbox is checked, returns to **`disabled`** when unchecked.
      * `Close` (`X`) button dismisses modal cleanly.
    * **Active Add-on Delete Icons:** Trash/delete buttons beside listed add-ons (`.ant-btn-dangerous.ant-btn-icon-only`).

### B. Payment Methods (`heading "Payment Methods"`, `level="4"`)
* **`Add New Card` Button:** Calls `POST /api/billing/setup-card/` and redirects browser to Stripe hosted setup (`https://checkout.stripe.com/g/pay/cs_test_...`).
* **Cancel Return Flow:** Clicking `Back` (`Back to BluCygnus sandbox`) on Stripe redirects cleanly back to `https://staging.bluknox.com/billing?setup_status=cancelled`.
* **Empty State:** Displays `"No payment methods saved."` when no card is saved.

### C. Billing History (`heading "Billing History"`, `level="4"`)
* **Table Columns (`th`):** `Date`, `Amount`, `Status`, `Invoice`
* **Rows (`tbody tr`):** 5 rows on page 1 (`PAID` badge + `download Download` link pointing to `https://pay.stripe.com/invoice/.../pdf?s=ap`).
* **Pagination (`.ant-pagination`):**
  * `Previous` button (`.ant-pagination-prev button` — disabled on page 1)
  * Page numbers (`1`, `2`) + `Next Page` (`.ant-pagination-next button`)
  * `Page Size` selector (`.ant-pagination .ant-select`): `5 / page`, `10 / page`, `20 / page`, `50 / page`, `100 / page`

---

## 3. Suggested Playwright Locators

```typescript
const billingHeading       = page.locator('main').getByRole('heading', { name: 'Billing & Subscription' });
const subscriptionHeading  = page.locator('main').getByRole('heading', { name: 'Your Subscription' });
const paymentMethodsHeading= page.locator('main').getByRole('heading', { name: 'Payment Methods' });
const billingHistoryHeading= page.locator('main').getByRole('heading', { name: 'Billing History' });
const primaryAlertBanner   = page.locator('main .ant-alert, main [role="alert"]').filter({ hasText: /Primary Subscription/i });
const subscriptionCards    = page.locator('main .ant-card');

const addAddonBtn          = page.locator('main').getByRole('button', { name: /Add Add-on/i }).first();
const availableAddonsModal = page.getByRole('dialog').filter({ hasText: /Available Add-ons/i });
const addonCheckoutBtn     = availableAddonsModal.getByRole('button', { name: /Checkout/i });
const cancelSubBtn         = page.locator('main').getByRole('button', { name: /^Cancel Subscription$/i }).first();
const cancelPopconfirm     = page.locator('.ant-popconfirm:visible');

const addNewCardBtn        = page.locator('main').getByRole('button', { name: /Add New Card/i }).first();
const billingTableHeaders  = page.locator('main th');
const billingTableRows     = page.locator('main tbody tr');
const pageSizeSelect       = page.locator('main .ant-pagination .ant-select').first();
```
