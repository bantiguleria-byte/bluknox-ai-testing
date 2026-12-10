# BluKnox — Profile Module Live Exploration

**Date:** 2026-12-03  
**Explorer:** Chrome DevTools Browser Subagent (Antigravity AI)  
**Base URL:** `https://staging.bluknox.com`  
**Authenticated Account:** `banti.guleria@idsil.com`  
**Scope:** Complete Profile Module (`/profile`, `/orders`, `/billing`, `/m/redeem-gift`, `/change-password`, `/m/training-material`, `/m/faq`, `/contact-us`)

---

## 1. Global Shell & Entry Behavior

### Top Header (`banner`)
Present across all Profile and standalone pages:

| Element | Role / Text | URL / Action | Suggested Locator |
|---|---|---|---|
| Brand Logo | `link "BluKnox®"` | `https://staging.bluknox.com/` | `page.getByRole('link', { name: /BluKnox/i })` |
| How It Works | `button "How It Works"` | Navigates to `/#protected` | `page.getByRole('banner').getByRole('button', { name: 'How It Works' })` |
| Stories | `link "Stories"` | `/m/bluknox-in-your-daily-life` | `page.getByRole('banner').getByRole('link', { name: 'Stories' })` |
| Cool Tricks | `button "Cool Tricks"` | Dropdown / navigation | `page.getByRole('banner').getByRole('button', { name: 'Cool Tricks' })` |
| Plans | `button "Plans"` | Plans section/dropdown | `page.getByRole('banner').getByRole('button', { name: 'Plans' })` |
| About Us | `link "About Us"` | `/about-us` | `page.getByRole('banner').getByRole('link', { name: 'About Us' })` |
| Upload Button | `button "cloud-upload"` | Opens upload flow | `page.getByRole('button', { name: 'cloud-upload' })` |
| Notifications Bell | `button "bell"` + superscript unread count (`7`) | Opens `Notifications` drawer (`Mark all as read`) | `page.getByRole('button', { name: 'bell' })` |
| Profile Avatar | `img` (`blank-profile-CQFvQvjp.webp`) | Header user dropdown trigger | `page.locator('.ant-dropdown-trigger, .ant-avatar').first()` |

### Left Profile Sidebar (`complementary` / `aside`)
Present on `/profile`, `/orders`, `/billing`, and `/change-password`. Exits sidebar shell when navigating to `/m/redeem-gift`, `/m/training-material`, or `/contact-us`.

| Element | Role / Exact Label | Target URL | Suggested Locator |
|---|---|---|---|
| Sidebar Profile Picture | `img "User"` | — | `page.getByRole('complementary').getByRole('img', { name: 'User' })` |
| Sidebar User Name | `heading "Banti Guleria"` (`level="4"`) | — | `page.getByRole('complementary').getByRole('heading', { level: 4 })` |
| Profile | `menuitem "user Profile"` / `link` | `/profile` | `page.getByRole('complementary').getByRole('link', { name: /Profile/i })` |
| Order History | `menuitem "shopping Order History"` / `link` | `/orders` | `page.getByRole('complementary').getByRole('link', { name: /Order History/i })` |
| Billing | `menuitem "credit-card Billing"` / `link` | `/billing` | `page.getByRole('complementary').getByRole('link', { name: /Billing/i })` |
| Redeem Gift *(New)* | `menuitem "gift Redeem Gift"` / `link` | `/m/redeem-gift` | `page.getByRole('complementary').getByRole('link', { name: /Redeem Gift/i })` |
| Change Password | `menuitem "lock Change Password"` / `link` | `/change-password` | `page.getByRole('complementary').getByRole('link', { name: /Change Password/i })` |
| Training Material | `menuitem "book Training Material"` / `link` | `/m/training-material` | `page.getByRole('complementary').getByRole('link', { name: /Training Material/i })` |
| Customer Service | `menuitem "info-circle Customer Service"` / `link` | `/contact-us` | `page.getByRole('complementary').getByRole('link', { name: /Customer Service/i })` |
| Logout | `menuitem "logout Logout"` | Logs user out | `page.getByRole('complementary').getByRole('menuitem', { name: /Logout/i })` |

> **Sidebar Drift Note:** `Frequently Asked Questions` is **no longer present** in the live Profile sidebar; it has been replaced by `Redeem Gift` and `Training Material`.

### Entry Modal — Primary Subscription Notice
Triggered automatically upon loading `/profile` or `/billing` for multi-subscription accounts:

| Element | Role / Exact Text | Action | Suggested Locator |
|---|---|---|---|
| Modal Dialog | `dialog "info-circle Primary Subscription Notice"` | Blocks background interaction until dismissed | `page.getByRole('dialog', { name: /Primary Subscription Notice/i })` |
| Close (X) Button | `button "Close"` | Dismisses modal | `dialog.getByRole('button', { name: 'Close' })` |
| Got it Button | `button "Got it"` | Dismisses modal | `dialog.getByRole('button', { name: 'Got it' })` |
| View in Billing Button | `button "arrow-right View in Billing"` | Navigates to `/billing` | `dialog.getByRole('button', { name: /View in Billing/i })` |

---

## 2. Section-by-Section DOM & Element Inventory

### A. Profile → Basic Details
**URL:** `https://staging.bluknox.com/profile`  
**Breadcrumb:** `link "User Profile right Profile"` (`User Profile > Profile`)  
**Section Heading:** `heading "Profile Settings"` (`level="4"`)

| Element | Role / Exact Name | Attributes / State | Observed Validation / Notes | Suggested Locator |
|---|---|---|---|---|
| Basic Details Tab | `button "Basic Details"` | Active by default | Switches to Basic Details form | `page.getByRole('button', { name: 'Basic Details' })` |
| Address Details Tab | `button "Address Details"` | Client-side tab switch | Switches to Address Details form | `page.getByRole('button', { name: 'Address Details' })` |
| Profile Picture | `img "Profile Picture"` | `blank-profile-CQFvQvjp.webp` | Displays current avatar | `page.getByRole('img', { name: 'Profile Picture' })` |
| Camera Upload Button | `button "camera"` | Clickable overlay | Opens native file chooser | `page.getByRole('button', { name: 'camera' })` |
| First Name | `textbox "* First Name"` | `required`, value `"Banti"` | Empty triggers `"First name is required"` (`invalid="true"`) | `page.getByRole('textbox', { name: /First Name/i })` |
| Last Name | `textbox "* Last Name"` | `required`, value `"Guleria"` | Mandatory field | `page.getByRole('textbox', { name: /Last Name/i })` |
| Email | `textbox "* Email"` | `required`, value `"banti.guleria@idsil.com"` | Email field | `page.getByRole('textbox', { name: /Email/i })` |
| Mobile Number | `textbox "1 (702) 123-4567"` | Optional, placeholder `"1 (702) 123-4567"` | Numeric phone field | `page.getByPlaceholder('1 (702) 123-4567')` |
| Country Dial-Code Trigger | `button` (`haspopup="listbox"`) | Shows blank grey flag box initially | Opens country dial-code listbox (e.g., `"India+91"`) | `page.locator('form button[aria-haspopup="listbox"]')` |
| Gender Radios | `radio "Male"`, `radio "Female"`, `radio "Others"` | `Male` checked by default | Single-select radio group | `page.getByRole('radio', { name: /^Male/i })` |
| Save Button | `button "Save"` | Visually dimmed until dirty | Saves profile changes | `page.getByRole('button', { name: 'Save' })` |
| Delete Account Button | `button "Delete Account"` | Warning text above button | Immediately logs user out & deletes account | `page.getByRole('button', { name: 'Delete Account' })` |

---

### B. Profile → Address Details
**URL:** `https://staging.bluknox.com/profile` (via `button "Address Details"`)  
**Section Heading:** `heading "Address Details"` (`level="4"`)  
**API Calls Observed:** `GET /api/auth/country-list/`, `GET /api/auth/address/`

| Element | Role / Exact Name | Attributes / State | Notes | Suggested Locator |
|---|---|---|---|---|
| Address 1 | `textbox "Address 1"` | Optional, placeholder `"Enter Address Line 1"` | Text input | `page.getByRole('textbox', { name: 'Address 1' })` |
| Address 2 | `textbox "Address 2"` | Optional, placeholder `"Enter Address Line 2"` | Text input | `page.getByRole('textbox', { name: 'Address 2' })` |
| Country | `combobox "* Country"` | `required`, `autocomplete="list"`, `haspopup="listbox"` | Briefly `disabled` while country/address APIs load; placeholder `"Country"` | `page.getByRole('combobox', { name: /Country/i })` |
| State | `combobox "State"` | Optional, `autocomplete="list"`, `haspopup="listbox"` | Loads states for selected country; **Bug:** placeholder text reads `"Country of Residence"` | `page.getByRole('combobox', { name: 'State' })` |
| City | `textbox "City"` | Optional, placeholder `"Enter City"` | Text input | `page.getByRole('textbox', { name: 'City' })` |
| Pin Code | `textbox "Pin Code"` | Optional, placeholder `"Enter PinCode"` | Text input | `page.getByRole('textbox', { name: 'Pin Code' })` |
| Save Button | `button "Save"` | Submits address form | Persists address changes | `page.getByRole('button', { name: 'Save' })` |

---

### C. Order History
**URL:** `https://staging.bluknox.com/orders`  
**Breadcrumb:** `link "User Profile right Orders"` (`User Profile > Orders`)  
**Section Heading:** `heading "Order History"` (`level="4"`)  
**API Calls Observed:** `GET /api/orders/?tag=bluknox` (HTTP 200, `413,356` bytes), `GET /api/transfer-device/` (HTTP 200)

| Element | Role / Exact Text | Observed Behavior | Suggested Locator |
|---|---|---|---|
| Heading | `heading "Order History"` (`level="4"`) | Renders immediately | `page.getByRole('heading', { name: 'Order History' })` |
| Counter | Text `"0 items"` | Displayed with spinner during load | `page.getByText(/\d+\s*items/i)` |
| Order List / Cards | `.ant-card` | **Staging Bug:** Large `413 KB` response freezes/crashes the browser tab before cards finish rendering | `page.locator('.ant-card')` |

---

### D. Billing & Subscription
**URL:** `https://staging.bluknox.com/billing`  
**Breadcrumb:** `link "User Profile right Billing"` (`User Profile > Billing`)  
**Page Heading:** `heading "Billing & Subscription"` (`level="2"`)

#### Subsection 1: `heading "Your Subscription"` (`level="4"`)
| Element | Role / Exact Text | Behavior / Values Observed | Suggested Locator |
|---|---|---|---|
| Primary Info Alert | `alert` | `"Primary Subscription: BluKnox Classic — Business Plan (per user) (Expires October 8, 2027)..."` | `page.getByRole('alert').filter({ hasText: /Primary Subscription/i })` |
| Subscription Cards | Static text blocks per subscription | Shows product (`BluKnox Classic`), status (`ACTIVE` / `CANCELED`), `Primary Subscription`, `EXPIRES ON` / `NEXT RENEWAL`, `UPCOMING CHARGE`, `LAST PAYMENT`, `AUTO-RENEWAL` (`Days Left`) | `page.getByText('Primary Subscription').first()` |
| Manage Payment Method Link | `link "Manage Payment Method"` | `#payment-methods` | `page.getByRole('link', { name: 'Manage Payment Method' }).first()` |
| Plan Details Heading | `heading "Plan Details"` (`level="5"`) | Per card | `page.getByRole('heading', { name: 'Plan Details' }).first()` |
| Auto-Renew / Cancel Buttons | `button "sync Enable Auto Renew"`, `button "Cancellation Scheduled"` (`disabled`), `button "Cancel Subscription"` | Rendered conditionally per subscription renewal status | `page.getByRole('button', { name: /Enable Auto Renew|Cancel Subscription|Cancellation Scheduled/i })` |
| Change Plan Combobox | `combobox` (`autocomplete="list"`, `haspopup="listbox"`) | Labeled `"CHANGE PLAN:"`, `"Select a different product or plan"` | `page.locator('.ant-select-selector').first()` |
| Active Add-ons Heading | `heading "Active Add-ons"` (`level="5"`) | Lists active add-ons with `button "delete"` | `page.getByRole('heading', { name: 'Active Add-ons' }).first()` |
| Add Add-on Button | `button "plus Add Add-on"` | Opens `Available Add-ons` modal | `page.getByRole('button', { name: /Add Add-on/i }).first()` |

#### Available Add-ons Modal (`dialog "appstore-add Available Add-ons"`)
| Element | Role / Exact Text | State | Suggested Locator |
|---|---|---|---|
| Modal Container | `dialog "appstore-add Available Add-ons"` | Modal overlay | `page.getByRole('dialog', { name: /Available Add-ons/i })` |
| Close Button | `button "Close"` | Enabled | `dialog.getByRole('button', { name: 'Close' })` |
| Add-on Checkboxes | 4 `checkbox` options: `Additional Cloud Storage - 10GB` (`$12.00/yr`), `Additional Cloud Storage - 50GB` `Stackable` (`$30.00/yr`), `Absolute Privacy Shield (APS) data sharing` (`$17.88/yr`), `Additional Mobile Device` (`$8.99/yr`) | Unchecked by default | `dialog.getByRole('checkbox')` |
| Checkout Button | `button "Checkout"` | `disabled` until at least one add-on is checked | `dialog.getByRole('button', { name: 'Checkout' })` |

#### Subsection 2 & 3: Payment Methods & Billing History
| Element | Role / Exact Name | Behavior / Details | Suggested Locator |
|---|---|---|---|
| Payment Methods Heading | `heading "Payment Methods"` (`level="4"`) | Section header | `page.getByRole('heading', { name: 'Payment Methods' })` |
| Add New Card Button | `button "plus Add New Card"` | Redirects to Stripe Setup (`checkout.stripe.com`), cancel URL `/billing?setup_status=cancelled` | `page.getByRole('button', { name: /Add New Card/i })` |
| Empty Payment State | Text `"No payment methods saved."` | Shown when no card is saved | `page.getByText('No payment methods saved.')` |
| Billing History Heading | `heading "Billing History"` (`level="4"`) | Table columns: `Date`, `Amount`, `Status` (`PAID`), `Invoice` | `page.getByRole('heading', { name: 'Billing History' })` |
| Download Invoice Link | `link "download Download"` | Points to `https://pay.stripe.com/invoice/.../pdf?s=ap` | `page.getByRole('link', { name: /Download/i }).first()` |
| Pagination Controls | `button "left"`, `listitem "1"`, `listitem "2"`, `listitem "Next Page"` -> `button "right"` | Previous disabled on page 1 | `page.getByRole('listitem', { name: 'Next Page' })` |
| Page Size Combobox | `combobox "Page Size"` | Default `"5 / page"` | `page.getByRole('combobox', { name: 'Page Size' })` |

---

### E. Redeem Gift *(New Standalone Page)*
**URL:** `https://staging.bluknox.com/m/redeem-gift`  
**Layout:** Standalone page (`link "Back to Home"` + full footer; no Profile sidebar)

| Element | Role / Exact Name | Observed Behavior / Validation | Suggested Locator |
|---|---|---|---|
| Back to Home | `link "Back to Home"` | Returns to `/` | `page.getByRole('link', { name: 'Back to Home' })` |
| Region & Heading | `region "Redeem a Gift"` / `heading "Redeem a Gift"` (`level="1"`) | Main card heading | `page.getByRole('heading', { name: 'Redeem a Gift', level: 1 })` |
| Sign up Link | `link "sign up"` | Navigates to `/signup` | `page.getByRole('region', { name: 'Redeem a Gift' }).getByRole('link', { name: 'sign up' })` |
| Coupon Code Input | `textbox "Enter Gift Coupon Code:"` | Text input | `page.getByRole('textbox', { name: /Enter Gift Coupon Code/i })` |
| Redeem Gift Button | `button "Redeem Gift"` | Empty submit shows `image "exclamation-circle"` + `"Please enter your gift coupon code."` | `page.getByRole('button', { name: 'Redeem Gift' })` |

---

### F. Change Password
**URL:** `https://staging.bluknox.com/change-password`  
**Breadcrumb:** `link "User Profile right Change password"` (`User Profile > Change password`)  
**Section Heading:** `heading "Change Password"` (`level="4"`)

| Element | Role / Exact Name | Validation / Attributes | Suggested Locator |
|---|---|---|---|
| Old Password | `textbox "* Old Password"` | `required`, password input + `img "eye-invisible"` toggle | `page.getByRole('textbox', { name: /Old Password/i })` |
| New Password | `textbox "* New Password"` | `required`, password input + `img "eye-invisible"` toggle; `<12` chars/missing rules shows `"Password must be at least 12 characters and include uppercase, lowercase, number, and special character"` | `page.getByRole('textbox', { name: /New Password/i })` |
| Confirm Password | `textbox "* Confirm Password"` | `required`, password input + `img "eye-invisible"` toggle; mismatch shows `"Passwords do not match!"` | `page.getByRole('textbox', { name: /Confirm Password/i })` |
| Save Button | `button "Save"` | Submits password change | `page.getByRole('button', { name: 'Save' })` |

---

### G. Training Material & FAQ *(Standalone CMS Pages)*
**URL:** `https://staging.bluknox.com/m/training-material` (also rendered at `/m/faq`)  
**Layout:** Standalone page with global header + footer (no Profile sidebar)

| Section / Element | Role / Exact Text | Notes | Suggested Locator |
|---|---|---|---|
| Functions Section | `heading "BluKnox Functions"` (`level="3"`) | 19 article links | `page.getByRole('heading', { name: 'BluKnox Functions' })` |
| Videos Section | `heading "YouTube Educational Videos"` (`level="3"`) | 7 video links | `page.getByRole('heading', { name: 'YouTube Educational Videos' })` |
| Stories Section | `heading "BluKnox in Your Daily Life"` (`level="3"`) | 11 story links | `page.getByRole('heading', { name: 'BluKnox in Your Daily Life' })` |
| Article Links | `link` items (37 total) | **Staging Bug:** Links use hardcoded `https://bluknox.com/m/...` instead of `staging.bluknox.com` | `page.locator('a[href*="/m/"]')` |

---

### H. Customer Service (Contact Us)
**URL:** `https://staging.bluknox.com/contact-us`  
**Layout:** Standalone Contact Us page with footer (no Profile sidebar)

| Element | Role / Exact Name | Attributes / Empty Submit Error | Suggested Locator |
|---|---|---|---|
| Heading | `heading "Contact Us"` (`level="4"`) | Static heading | `page.getByRole('heading', { name: 'Contact Us', level: 4 })` |
| Name Input | `textbox "* Name"` | `required`; empty error `"Please enter your name"` | `page.getByRole('textbox', { name: /Name/i })` |
| Phone Input | `textbox "1 (702) 123-4567"` | Default `"+1"`; empty error `"Please enter your phone number"` | `page.getByPlaceholder('1 (702) 123-4567')` |
| Phone Country Selector | `button "United States: + 1"` (`haspopup="listbox"`) | Country code picker | `page.getByRole('button', { name: /United States: \+ 1/i })` |
| Email Input | `textbox "* Email"` | `required`; empty error `"Please enter your email"` | `page.getByRole('textbox', { name: /Email/i })` |
| Message Textarea | `textbox "* Message"` (`multiline`) | `required`; empty error `"Please enter your message"` | `page.getByRole('textbox', { name: /Message/i })` |
| Submit Button | `button "Submit"` | Submits support inquiry | `page.getByRole('button', { name: 'Submit' })` |

---

## 3. Consolidated Playwright Locator Reference

```typescript
// ─── Entry Modal ──────────────────────────────────────────────────────────────
const primarySubModal        = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
const primarySubGotItBtn     = primarySubModal.getByRole('button', { name: 'Got it' });
const primarySubViewBilling  = primarySubModal.getByRole('button', { name: /View in Billing/i });

// ─── Left Sidebar ─────────────────────────────────────────────────────────────
const sidebar                = page.getByRole('complementary');
const navProfile             = sidebar.getByRole('link', { name: /Profile/i });
const navOrderHistory        = sidebar.getByRole('link', { name: /Order History/i });
const navBilling             = sidebar.getByRole('link', { name: /Billing/i });
const navRedeemGift          = sidebar.getByRole('link', { name: /Redeem Gift/i });
const navChangePassword      = sidebar.getByRole('link', { name: /Change Password/i });
const navTrainingMaterial    = sidebar.getByRole('link', { name: /Training Material/i });
const navCustomerService     = sidebar.getByRole('link', { name: /Customer Service/i });
const navLogout              = sidebar.getByRole('menuitem', { name: /Logout/i });

// ─── Profile: Basic Details & Address Details Tabs ────────────────────────────
const basicDetailsTab        = page.getByRole('button', { name: 'Basic Details' });
const addressDetailsTab      = page.getByRole('button', { name: 'Address Details' });
const firstNameInput         = page.getByRole('textbox', { name: /First Name/i });
const lastNameInput          = page.getByRole('textbox', { name: /Last Name/i });
const emailInput             = page.getByRole('textbox', { name: /Email/i });
const mobileInput            = page.getByPlaceholder('1 (702) 123-4567');
const genderMaleRadio        = page.getByRole('radio', { name: /^Male/i });
const genderFemaleRadio      = page.getByRole('radio', { name: /^Female/i });
const genderOthersRadio      = page.getByRole('radio', { name: /^Others/i });
const deleteAccountBtn       = page.getByRole('button', { name: 'Delete Account' });

const address1Input          = page.getByRole('textbox', { name: 'Address 1' });
const address2Input          = page.getByRole('textbox', { name: 'Address 2' });
const countryCombobox        = page.getByRole('combobox', { name: /Country/i });
const stateCombobox          = page.getByRole('combobox', { name: 'State' });
const cityInput              = page.getByRole('textbox', { name: 'City' });
const pinCodeInput           = page.getByRole('textbox', { name: 'Pin Code' });

// ─── Billing & Add-ons Modal ──────────────────────────────────────────────────
const addAddonBtn            = page.getByRole('button', { name: /Add Add-on/i }).first();
const availableAddonsModal   = page.getByRole('dialog', { name: /Available Add-ons/i });
const addonCheckoutBtn       = availableAddonsModal.getByRole('button', { name: 'Checkout' });
const addNewCardBtn          = page.getByRole('button', { name: /Add New Card/i });
const billingPageSizeCombo   = page.getByRole('combobox', { name: 'Page Size' });

// ─── Redeem Gift & Change Password & Customer Service ─────────────────────────
const giftCouponInput        = page.getByRole('textbox', { name: /Enter Gift Coupon Code/i });
const redeemGiftBtn          = page.getByRole('button', { name: 'Redeem Gift' });
const oldPasswordInput       = page.getByRole('textbox', { name: /Old Password/i });
const newPasswordInput       = page.getByRole('textbox', { name: /New Password/i });
const confirmPasswordInput   = page.getByRole('textbox', { name: /Confirm Password/i });
const contactSubmitBtn       = page.getByRole('button', { name: 'Submit' });
```

---

## 4. Summary of Live Staging Bugs Discovered

| Bug ID | Area | Summary | Observed Behavior |
|---|---|---|---|
| **BUG-PROF-01** | Order History (`/orders`) | Tab freeze / renderer crash on large order dataset | `GET /api/orders/?tag=bluknox` returns `413,356` bytes (`200 OK`), UI remains stuck on spinner with `"0 items"`, then crashes the Chrome tab (`Target closed`). |
| **BUG-PROF-02** | Address Details (`/profile`) | Incorrect placeholder on `State` combobox | The `State` dropdown placeholder displays `"Country of Residence"` instead of `"Select State"` / `"State"`. |
| **BUG-PROF-03** | Basic Details (`/profile`) | Blank mobile country dial-code flag on initial load | Country code selector button next to Mobile Number renders an empty grey flag box until a country is manually selected. |
| **BUG-PROF-04** | Training Material (`/m/training-material`) | Hardcoded production links on staging | All 37 CMS article/video/story links point to `https://bluknox.com/m/...` instead of `https://staging.bluknox.com/m/...`. |
