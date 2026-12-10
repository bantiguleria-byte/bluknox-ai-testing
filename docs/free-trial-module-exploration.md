# BluKnox — Free Trial Module Exploration & DOM Inventory

**Date:** 2026-11-02  
**Explorer:** Browser Subagent via Antigravity IDE  
**Base URL:** https://staging.bluknox.com  
**Target Routes:** `/` (Entry) → `/free-trial/ODQ=` (Presentation & Express Modal)  
**Jira Epic Reference:** [BLUK-57](https://idsil-team-vqrt6a3r.atlassian.net/browse/BLUK-57) (*BluKnox Gold: New Free Trial Flow & Complimentary Add-ons Setup*)  
**Scope:** BluKnox Gold 30-Day Free Trial Flow, Express Activation Dialog, Create Account, and Sign In Forms  
**Status:** **Exploration Complete & Empirically Verified**

---

## 1. Exploration Coverage Checklist

| Scope Item | Target Route / Component | Observed Behavior | Status |
|:---|:---|:---|:---:|
| **Hero CTA Entry Point** | `/` (Hero section) | Primary button `Start Free Trial` routes to `/free-trial/ODQ=` | Verified |
| **Presentation Route** | `/free-trial/ODQ=` | Badges (`30-Day Free Trial`, `No Credit Card Required`), pricing card (`Total Due Today: $0.00`), and 6 feature list items display cleanly | Verified |
| **Activation Modal Trigger** | Pricing Card CTA | Clicking `START 30-DAY FREE TRIAL` renders Ant Design modal dialog (`div[role="dialog"]`) | Verified |
| **Create Account Tab** | Express Modal (Tab 1) | 6 input fields (First Name, Last Name, Email, Country, Password, Confirm Password) and live password rule checklist | Verified |
| **Create Account Validation** | Express Modal (Tab 1) | Empty submission activates inline error messages and red borders across all required inputs | Verified |
| **Sign In Tab** | Express Modal (Tab 2) | Clean tab switch to Email & Password inputs with `Forgot password?` link and submit button | Verified |
| **Sign In Validation** | Express Modal (Tab 2) | Empty submission highlights email and password requirements with error alerts | Verified |
| **Modal Dismissal** | Modal Close Button (`X`) | Clicking close icon dismisses modal overlay and smoothly restores presentation page | Verified |

---

## 2. Hero Section & Entry Point (`https://staging.bluknox.com/`)

### A. Element Inventory
| Element | Tag | Text / Accessible Name | Classification | Verified Playwright Locator |
|---|---|---|:---:|---|
| **Page Heading (H1)** | `H1` | `Work smarter. Stay secure.` | VERIFIED | `page.getByRole('heading', { name: 'Work smarter. Stay secure.', level: 1 })` |
| **Subtitle** | `P` | `Effortless file management with ironclad privacy across all your devices.` | VERIFIED | `page.getByText('Effortless file management with ironclad privacy')` |
| **Pill Link** | `A` | `See BluKnox In Your World arrow-right` | VERIFIED | `page.getByRole('link', { name: /See BluKnox In Your World/i })` |
| **Primary CTA** | `BUTTON` | `Start Free Trial arrow-right` | VERIFIED | `page.getByRole('button', { name: /Start Free Trial/i })` |
| **Secondary CTA** | `BUTTON` | `View Plans` | VERIFIED | `page.getByRole('button', { name: 'View Plans' })` |

### B. Navigation Behavior
- Clicking `Start Free Trial` routes directly to `https://staging.bluknox.com/free-trial/ODQ=` without requiring pre-authentication.

---

## 3. Free Trial Presentation Page (`/free-trial/ODQ=`)

### A. Header Badges & Titles
| Component | Element / Icon | Text | Classification | Verified Playwright Locator |
|---|---|---|:---:|---|
| **Trial Duration Badge** | `clock-circle` icon | `30-Day Free Trial` | VERIFIED | `page.getByText('30-Day Free Trial')` |
| **Zero-Card Badge** | `lock` icon | `No Credit Card Required` | VERIFIED | `page.getByText('No Credit Card Required')` |
| **Main Header (H1)** | `H1` | `Start your free trial today` | VERIFIED | `page.getByRole('heading', { name: 'Start your free trial today', level: 1 })` |
| **Header Subtitle** | `P` | `Get full access to BluKnox Gold for 30 days completely free—no credit card required.` | VERIFIED | `page.getByText(/Get full access to BluKnox Gold for 30 days/i)` |

### B. Instant Trial Activation Pricing Card
| Component | Details | Classification | Verified Playwright Locator |
|---|---|:---:|---|
| **Badge** | `Instant Trial Activation` | VERIFIED | `page.getByText('Instant Trial Activation')` |
| **Pricing Headline** | `Total Due Today: $0.00` | VERIFIED | `page.getByText('Total Due Today: $0.00')` |
| **Bullet Summary** | `30 days full access • No credit card required • Instant setup` | VERIFIED | `page.getByText(/30 days full access/i)` |
| **Activation CTA Button** | `START 30-DAY FREE TRIAL arrow-right` | VERIFIED | `page.getByRole('button', { name: /START 30-DAY FREE TRIAL/i })` |

> **Trigger Behavior:** Clicking `START 30-DAY FREE TRIAL` triggers the on-page Ant Design modal dialog (`div[role="dialog"]`) without changing the URL.

### C. 6 Feature Highlights Grid
Heading: `You will have access to the following major BluKnox features:` (`H2`)

| # | Feature Text | AntD Icon | Classification | Verified Playwright Locator |
|---|---|---|:---:|---|
| 1 | `Easy encryption on your PC and phone` | `safety-certificate` | VERIFIED | `page.getByText('Easy encryption on your PC and phone')` |
| 2 | `2 GB of cloud storage space` | `cloud` | VERIFIED | `page.getByText('2 GB of cloud storage space')` |
| 3 | `BluKnox app on one mobile device` | `mobile` | VERIFIED | `page.getByText('BluKnox app on one mobile device')` |
| 4 | `Offline access to secure data` | `database` | VERIFIED | `page.getByText('Offline access to secure data')` |
| 5 | `Absolute Privacy Shield (APS) data sharing` | `lock` | VERIFIED | `page.getByText('Absolute Privacy Shield (APS) data sharing')` |
| 6 | `No constraint on amount of locally encrypted data` | `hdd` | VERIFIED | `page.getByText('No constraint on amount of locally encrypted data')` |

---

## 4. Express Activation Modal Dialog

- **Container:** `div[role="dialog"].ant-modal` → `page.getByRole('dialog')`
- **Close Button:** `button.ant-modal-close` → `page.getByRole('dialog').getByRole('button', { name: 'Close' })`
- **Tab 1 Toggle:** `button "Create Account"` → `page.getByRole('dialog').getByRole('button', { name: 'Create Account', exact: true })`
- **Tab 2 Toggle:** `button "Sign In"` → `page.getByRole('dialog').getByRole('button', { name: 'Sign In', exact: true })`
- **Dismissal Behavior:** Clicking the close button (`X`) or clicking the backdrop overlay smoothly closes the dialog, removing `div[role="dialog"]` from the active viewport without triggering URL redirects or page refreshes.

---

## 5. Tab 1: 'Create Account' Form Elements & Validation

### A. Form Element Inventory
| Field | Tag | Type | HTML ID | Placeholder | AntD Classes | Classification | Verified Playwright Locator |
|---|---|---|---|---|---|:---:|---|
| **First Name** | `INPUT` | `text` | `expressSignup_first_name` | `First Name` | `ant-input ant-input-lg` | VERIFIED | `page.locator('#expressSignup_first_name')` |
| **Last Name** | `INPUT` | `text` | `expressSignup_last_name` | `Last Name` | `ant-input ant-input-lg` | VERIFIED | `page.locator('#expressSignup_last_name')` |
| **Email Address** | `INPUT` | `text` | `expressSignup_email` | `Email Address` | `ant-input ant-input-lg` | VERIFIED | `page.locator('#expressSignup_email')` |
| **Country** | `INPUT` | `search` | `expressSignup_country` | `Country of Residence` | `ant-select-selection-search-input` | VERIFIED | `page.locator('#expressSignup_country')` |
| **Password** | `INPUT` | `password` | *(dynamic)* | `Password` | `ant-input ant-input-lg` | VERIFIED | `page.getByRole('dialog').getByPlaceholder('Password', { exact: true })` |
| **Confirm Password** | `INPUT` | `password` | `expressSignup_confirmPassword` | `Confirm Password` | `ant-input ant-input-lg` | VERIFIED | `page.locator('#expressSignup_confirmPassword')` |
| **Submit Button** | `BUTTON` | `submit` | *(none)* | `Create Account & Continue` | `ant-btn ant-btn-primary ant-btn-lg` | VERIFIED | `page.getByRole('button', { name: 'Create Account & Continue' })` |
| **Switch to Login** | `BUTTON` | `button` | *(none)* | `Sign in` | `text-secondary` | VERIFIED | `page.getByRole('dialog').locator('button:has-text("Sign in")')` |

### B. Interactive Password Requirements Checklist
Section Header: `Password requirements:`
1. `At least 12 characters`
2. `One uppercase letter`
3. `One lowercase letter`
4. `One number`
5. `One special character`

> **Interactive Behavior:** Each checklist item dynamically updates its icon and status color to green as the condition is satisfied in real time during user typing.

### C. Client-Side Validation Messages (Empty Submit)
Triggered by clicking `Create Account & Continue` when fields are empty:

| Field | Error Message Observed | Trigger | State |
|---|---|---|:---:|
| **First Name** | `Please input first name` | On Submit Click | Verified |
| **Last Name** | `Please input last name` | On Submit Click | Verified |
| **Email Address** | `Please input email` | On Submit Click | Verified |
| **Country** | `Please select your country` | On Submit Click | Verified |
| **Password** | `Please input password`<br>`Password does not meet all requirements.` | On Submit Click | Verified |
| **Confirm Password** | `Please confirm password` | On Submit Click | Verified |

---

## 6. Tab 2: 'Sign In' Form Elements & Validation

### A. Form Element Inventory
| Field | Tag | Type | HTML ID | Placeholder | AntD Classes | Classification | Verified Playwright Locator |
|---|---|---|---|---|---|:---:|---|
| **Email Address** | `INPUT` | `text` | `expressLogin_email` | `Email Address` | `ant-input ant-input-lg` | VERIFIED | `page.locator('#expressLogin_email')` |
| **Password** | `INPUT` | `password` | `expressLogin_password` | `Password` | `ant-input ant-input-lg` | VERIFIED | `page.locator('#expressLogin_password')` |
| **Forgot Password** | `BUTTON` | `button` | *(none)* | `Forgot password?` | `text-xs text-secondary hover:underline` | VERIFIED | `page.getByRole('button', { name: 'Forgot password?' })` |
| **Submit Button** | `BUTTON` | `submit` | *(none)* | `Sign In & Start Free Trial` | `ant-btn ant-btn-primary ant-btn-lg` | VERIFIED | `page.getByRole('button', { name: 'Sign In & Start Free Trial' })` |
| **Switch to Signup**| `BUTTON` | `button` | *(none)* | `Create an account` | `text-secondary font-semibold hover:underline` | VERIFIED | `page.getByRole('dialog').locator('button:has-text("Create an account")')` |

### B. Client-Side Validation Messages (Empty Submit)
Triggered by clicking `Sign In & Start Free Trial` when fields are empty:

| Field | Error Message Observed | Trigger | State |
|---|---|---|:---:|
| **Email Address** | `Please input email` | On Submit Click | Verified |
| **Password** | `Please input password` | On Submit Click | Verified |

---

## 7. Recommended Page Object Model (POM) Locators

```typescript
// pages/FreeTrialPage.ts
import { Page, Locator } from '@playwright/test';

export class FreeTrialPage {
  readonly page: Page;

  // Landing Page Locators
  readonly heroStartFreeTrialButton: Locator;
  readonly pageHeading: Locator;
  readonly pricingCardTotalDue: Locator;
  readonly startTrialCtaButton: Locator;

  // Modal Dialog Container
  readonly modalDialog: Locator;
  readonly modalCloseButton: Locator;
  readonly createAccountTabButton: Locator;
  readonly signInTabButton: Locator;

  // Create Account Form
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly countryInput: Locator;
  readonly signupPasswordInput: Locator;
  readonly signupConfirmPasswordInput: Locator;
  readonly createAccountSubmitButton: Locator;

  // Sign In Form
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly forgotPasswordButton: Locator;
  readonly signInSubmitButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Landing Page
    this.heroStartFreeTrialButton = page.getByRole('button', { name: /Start Free Trial/i });
    this.pageHeading = page.getByRole('heading', { name: 'Start your free trial today', level: 1 });
    this.pricingCardTotalDue = page.getByText('Total Due Today: $0.00');
    this.startTrialCtaButton = page.getByRole('button', { name: /START 30-DAY FREE TRIAL/i });

    // Modal Container & Tabs
    this.modalDialog = page.getByRole('dialog');
    this.modalCloseButton = this.modalDialog.getByRole('button', { name: 'Close' });
    this.createAccountTabButton = this.modalDialog.getByRole('button', { name: 'Create Account', exact: true });
    this.signInTabButton = this.modalDialog.getByRole('button', { name: 'Sign In', exact: true });

    // Create Account Form
    this.firstNameInput = page.locator('#expressSignup_first_name');
    this.lastNameInput = page.locator('#expressSignup_last_name');
    this.signupEmailInput = page.locator('#expressSignup_email');
    this.countryInput = page.locator('#expressSignup_country');
    this.signupPasswordInput = this.modalDialog.getByPlaceholder('Password', { exact: true });
    this.signupConfirmPasswordInput = page.locator('#expressSignup_confirmPassword');
    this.createAccountSubmitButton = page.getByRole('button', { name: 'Create Account & Continue' });

    // Sign In Form
    this.loginEmailInput = page.locator('#expressLogin_email');
    this.loginPasswordInput = page.locator('#expressLogin_password');
    this.forgotPasswordButton = page.getByRole('button', { name: 'Forgot password?' });
    this.signInSubmitButton = page.getByRole('button', { name: 'Sign In & Start Free Trial' });
  }

  async goto(url: string = '/free-trial/ODQ=') {
    await this.page.goto(url);
  }

  async openModal() {
    await this.startTrialCtaButton.click();
    await this.modalDialog.waitFor({ state: 'visible' });
  }

  async switchToCreateAccount() {
    await this.createAccountTabButton.click();
  }

  async switchToSignIn() {
    await this.signInTabButton.click();
  }
}
```

---

## 8. Visual Artifacts & Screenshots

| Artifact Description | File Path |
|---|---|
| Landing Page Hero Entry Point (`/`) | [`scratch/bluknox-landing-page.png`](file:///d:/Bluknox-AI/bluknox-ai-testing/scratch/bluknox-landing-page.png) |
| Free Trial Landing Page (`/free-trial/ODQ=`) | [`scratch/bluknox-free-trial-page.png`](file:///d:/Bluknox-AI/bluknox-ai-testing/scratch/bluknox-free-trial-page.png) |
| Create Account Modal Form | [`scratch/bluknox-free-trial-signup-modal.png`](file:///d:/Bluknox-AI/bluknox-ai-testing/scratch/bluknox-free-trial-signup-modal.png) |
| Create Account Validation State (Empty Fields) | [`scratch/bluknox-free-trial-signup-validation.png`](file:///d:/Bluknox-AI/bluknox-ai-testing/scratch/bluknox-free-trial-signup-validation.png) |
| Sign In Modal Form | [`scratch/bluknox-free-trial-signin-modal.png`](file:///d:/Bluknox-AI/bluknox-ai-testing/scratch/bluknox-free-trial-signin-modal.png) |
| Sign In Validation State (Empty Fields) | [`scratch/bluknox-free-trial-signin-validation.png`](file:///d:/Bluknox-AI/bluknox-ai-testing/scratch/bluknox-free-trial-signin-validation.png) |
| Browser Session Recording (WebP) | `bluknox_free_trial_1793614900560.webp` in brain artifacts |
