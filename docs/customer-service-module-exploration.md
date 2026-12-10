# BluKnox — Customer Service (Contact Us) Module Live Exploration

**Date:** 2026-12-04  
**Explorer:** Playwright DOM, Validation & Network Exploration (`https://staging.bluknox.com/contact-us`)  
**Tested States:** Authenticated (`/orders` sidebar → `/contact-us`) & Unauthenticated direct visit  
**Scope:** Sidebar Entry (`Customer Service`) & Standalone Contact Us Page (`/contact-us`)

---

## 1. Navigation & Layout

* **Sidebar Entry (`Profile` / `Order History` / etc.):**
  * Link **`Customer Service`** (`href="/contact-us"`), positioned between `Training Material` and `Logout`.
  * **Async Modal Guard:** When authenticated, the `Primary Subscription Notice` dialog (`Got it`, `View in Billing`, `Close`) can appear over the source tab or `/contact-us` and must be dismissed before interacting.
* **Standalone Route:** `https://staging.bluknox.com/contact-us`
  * Renders standalone with global header + footer (**no `<main>` landmark** and **no Profile sidebar**).
  * Accessible both **authenticated** and **unauthenticated**.
* **Static Company Info Cards:**
  * **Our Address (`H4`):** `Blucygnus, Inc.`, `800 N. State St, Ste 402`, `Dover, DE 19901`
  * **Phone (`H4`):** `+1 (302) 302-3454`

---

## 2. Form Fields, Phone Widget & Submit API

| Element | Selector / Attributes | Observed Behavior & Validation |
|---|---|---|
| Heading | `heading "Contact Us"` (`H4`) | Static page heading (`H3 "Contact Us"` also exists in footer) |
| `* Name` | `#name` (`placeholder="Enter your name"`) | Empty error: `"Please enter your name"` |
| `* Phone Number` | `.react-tel-input` (`input[type="tel"]`, `placeholder="1 (702) 123-4567"`, default `+1`) + `.selected-flag` (`211` country options) | Empty error: `"Please enter your phone number"`<br>Invalid/short phone: `"Please enter a valid phone number"` |
| `* Email` | `#email` (`placeholder="Enter your email"`) | Empty error: `"Please enter your email"` |
| `* Message` | `textarea#message` (`placeholder="Enter your message"`) | Empty error: `"Please enter your message"` |
| Disclaimer Text | `"Submitting a message sends email to the bluknox.com team."` | Displayed beneath Message textarea |
| `Submit` Button | `button[type="submit"]` (`"Submit"`) | Sends `POST https://staging.bluknox.com/api/product_requests/` (`201 Created successfully`), displays toast `"Query Sent Successfully!"`, and resets fields (`#name`, `#email`, `#message` → `""`, phone → `"+1"`) |

---

## 3. Confirmed Validation Defects Discovered Live

1. **`BUG-CS-01` — Whitespace-Only `* Name` and `* Message` Bypass Validation & Submit Empty Strings:**
   * Entering spaces-only (`"   "`) in `#name` and `#message` triggers **zero** validation error, passes form validation, trims both values to empty strings `""`, and dispatches `POST /api/product_requests/` with `{"name":"","phone_no":"17025550199","email":"qa@example.com","message":""}`.
2. **`BUG-CS-02` — Missing Client-Side Email Format Validation:**
   * Entering `"invalid-email"` in `#email` renders **zero** AntD inline validation error (`[]`) instead of rejecting malformed email addresses before submission.

---

## 4. Suggested Playwright Locators

```typescript
const sidebarCustomerService = page.getByRole('link', { name: /Customer Service/i }).first();
const contactHeading         = page.getByRole('heading', { name: 'Contact Us', level: 4 });
const addressHeading         = page.getByRole('heading', { name: 'Our Address', level: 4 });
const phoneHeading           = page.getByRole('heading', { name: 'Phone', level: 4 });
const nameInput              = page.locator('#name');
const phoneInput             = page.locator('.react-tel-input input[type="tel"]').first();
const countryDropdownButton  = page.locator('.react-tel-input .selected-flag').first();
const countryListItems       = page.locator('.react-tel-input .country-list .country');
const emailInput             = page.locator('#email');
const messageTextarea        = page.locator('#message');
const submitButton           = page.getByRole('button', { name: 'Submit' });
const fieldErrors            = page.locator('.ant-form-item-explain-error');
```
