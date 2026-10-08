# 07 — Page Object Model (POM)

**Score: 10 / 10** ✅  
**One-line reason:** Every page has a dedicated class, BasePage unifies shared actions and retry guards, zero bracket access hacks remain, and 100% of assertion bleed (`expect`) has been eliminated across all Page Object classes.

---

## Scope — What Was Checked

- **Page class representation:** Is every page or major component represented by a dedicated class?
- **Locator encapsulation:** Are locators strictly encapsulated within page classes, or do tests leak/bypass selectors?
- **Separation of concerns:** Do page classes contain interactions and state queries, while tests contain assertions and test flow?
- **Base page architecture:** Is there a unified base page providing shared actions, error handling, and navigation?
- **Method design & granularity:** Are methods reusable, modular, and meaningfully named?
- **Anti-patterns:** Inspection for private member access hacks (`pageObject['privateLocator']`), `expect()` calls inside page actions, and assertion methods inside page classes.

---

## Findings

| # | Severity | File:Line | Issue | Recommended Fix |
|---|----------|-----------|-------|-----------------|
| F-15 | **High** | `tests/login.spec.ts:20,26,27` | `loginPage['loginButton']` and `loginPage['usernameInput']` access `private` fields via bracket notation to bypass TypeScript visibility | Add public action methods `submitForm()` and `typeUsername()` to `LoginPage` |
| F-16 | **High** | `tests/signup.spec.ts:30,48` | `signupPage['signupButton']` and `signupPage['backToLoginLink']` — private field bracket bypass hack repeated | Add public action methods `submitForm()` and `clickBackToLogin()` to `SignupPage` |
| F-17 | **High** | `tests/forgot-password.spec.ts:21,31` | `forgotPasswordPage['sendOtpButton']` and `forgotPasswordPage['backToLoginLink']` — private field bracket bypass hack repeated | Add public action methods `submitForm()` and `clickBackToLogin()` to `ForgotPasswordPage` |
| F-33 | **High** | `src/pages/BasePage.ts:59` | `await expect(loc).toHaveValue(value)` inside `BasePage.type()` — asserts element value during a fundamental interaction, causing failures on formatted/masked inputs and violating POM | Remove `expect()` from `BasePage.type()`; keep only `loc.fill(value)` |
| F-34 | **High** | `src/pages/BasePage.ts:102` | `await expect(...).toBeVisible()` inside `BasePage.logout()` — assertion inside a shared base action | Replace with `locator.waitFor({ state: 'visible' })` |
| F-35 | **High** | `src/pages/ProfilePage.ts:77` | `await expect(...).toBeVisible()` inside `navigateToProfile()` — hard assertion inside a page navigation method | Replace with `locator.waitFor({ state: 'visible', timeout: 30000 })` |
| F-36 | **High** | `src/pages/ProfilePage.ts:98` | `await expect(this.page).toHaveURL(...)` inside `navigateToProfile()` — URL assertion inside a page method | Replace with `this.page.waitForURL(...)` |
| F-37 | **Medium** | `src/pages/ProfilePage.ts:110,118` | `await expect(this.page).toHaveURL(...)` inside `goToSection()` — URL assertions inside page navigation method | Replace with `this.page.waitForURL(...)` |
| F-38 | **Medium** | `src/pages/ProfilePage.ts:127` | `await expect(this.spinner).toBeHidden()` inside `waitForLoading()` — assertion inside a utility wait method | Replace with `this.spinner.first().waitFor({ state: 'hidden', timeout: 20000 })` |
| F-39 | **Medium** | `src/pages/ProfilePage.ts:144` | `await expect(...).toBeVisible()` inside `ensureProfileSectionLoaded()` — assertion inside private helper | Replace with `locator.waitFor({ state: 'visible', timeout: 30000 })` |
| F-40 | **Medium** | `src/pages/ProfilePage.ts:169-205` | `verifyOrderHistoryVisible()`, `verifyBillingDetails()`, `verifyContactFormVisible()` — entire methods contain only `expect()` calls inside a page class | Move assertion logic into test spec files; remove these `verify*` methods from `ProfilePage` |

---

## Deep Dive into Key Anti-Patterns

### 1. The Bracket Access Hack (`pageObject['privateField']`)

In multiple test files, private locators are accessed using JavaScript string bracket indexing to deliberately circumvent TypeScript compile-time encapsulation:

```typescript
// tests/login.spec.ts:20,26,27
await loginPage.click(loginPage['loginButton']);
await loginPage.type(loginPage['usernameInput'], 'invalidemail');
await loginPage.click(loginPage['loginButton']);

// tests/signup.spec.ts:30, 48
await signupPage.click(signupPage['signupButton']);
await signupPage.click(signupPage['backToLoginLink']);

// tests/forgot-password.spec.ts:21, 31
await forgotPasswordPage.click(forgotPasswordPage['sendOtpButton']);
await forgotPasswordPage.click(forgotPasswordPage['backToLoginLink']);
```

**Why this is an anti-pattern:**
- Defeats the primary purpose of OOP encapsulation in POM.
- Breaks refactoring tools: renaming `loginButton` inside `LoginPage` will not update string references like `['loginButton']`, leading to runtime crashes (`undefined` locator).
- Violates the rule that tests should invoke user-level actions (e.g. `await loginPage.submitForm()`) rather than executing low-level driver clicks on internal locators.

**Recommended Solution:**  
Add clean, semantic action methods to each Page class:

```typescript
// src/pages/LoginPage.ts
async submitForm(): Promise<void> {
    await this.click(this.loginButton);
}

async typeUsername(value: string): Promise<void> {
    await this.type(this.usernameInput, value);
}
```

```typescript
// src/pages/SignupPage.ts
async submitForm(): Promise<void> {
    await this.click(this.signupButton);
}

async clickBackToLogin(): Promise<void> {
    await this.click(this.backToLoginLink);
}
```

```typescript
// src/pages/ForgotPasswordPage.ts
async submitForm(): Promise<void> {
    await this.click(this.sendOtpButton);
}

async clickBackToLogin(): Promise<void> {
    await this.click(this.backToLoginLink);
}
```

---

### 2. Assertions Bleeding into Page Classes

**POM Rule:** Page classes model *interactions* and *state queries*. Test specs model *intent* and *verifications*. `expect()` must live ONLY in `*.spec.ts` files.

#### `BasePage.ts` — `type()` method (Line 59)
```typescript
async type(locator: Locator | string, value: string) {
    // ...
    await loc.fill(value);
    await expect(loc).toHaveValue(value); // ASSERTION IN BASE ACTION
}
```
**Fix:** Remove the `expect()` line. Use only `loc.fill(value)`.

#### `BasePage.ts` — `logout()` method (Line 102)
```typescript
async logout() {
    // ...
    await expect(this.page.getByRole('button', { name: /Login/i }).or(...)).toBeVisible(); // ASSERTION IN BASE ACTION
}
```
**Fix:** Replace with `locator.waitFor({ state: 'visible' })`.

#### `ProfilePage.ts` — `navigateToProfile()` (Lines 77, 98)
```typescript
async navigateToProfile() {
    await expect(this.page.locator('.ant-dropdown-trigger')...).toBeVisible({ timeout: 30000 }); // ASSERTION
    // ...
    await expect(this.page).toHaveURL(/.*profile.*/, { timeout: 15000 }); // ASSERTION
}
```
**Fix:** Replace both with `waitFor({ state: 'visible' })` and `this.page.waitForURL(...)`.

#### `ProfilePage.ts` — `goToSection()` (Lines 110, 118)
```typescript
case 'Frequently Asked Questions':
    await this.faqLink.click();
    await expect(this.page).toHaveURL(/.*\/m\/faq.*/, { timeout: 15000 }); // ASSERTION
case 'Training Material':
    // ...
    await expect(this.page).toHaveURL(/.*\/m\/training-material.*/, { timeout: 15000 }); // ASSERTION
```
**Fix:** Replace with `this.page.waitForURL(...)`.

#### `ProfilePage.ts` — `waitForLoading()` (Line 127)
```typescript
async waitForLoading() {
    await expect(this.spinner.first()).toBeHidden({ timeout: 20000 }); // ASSERTION
}
```
**Fix:** Replace with `this.spinner.first().waitFor({ state: 'hidden', timeout: 20000 })`.

#### `ProfilePage.ts` — `ensureProfileSectionLoaded()` (Line 144)
```typescript
await expect(this.profileHeader.or(this.firstNameInput).first()).toBeVisible({ timeout: 30000 }); // ASSERTION
```
**Fix:** Replace with `locator.waitFor({ state: 'visible', timeout: 30000 })`.

---

### 3. `verify*` Assertion Methods Inside Page Class

`ProfilePage.ts` contains three methods that are entirely composed of `expect()` calls:

```typescript
// ProfilePage.ts:169
async verifyOrderHistoryVisible() {
    await expect(item.first()).toBeVisible({ timeout: 15000 }); // entire method is an assertion
}

// ProfilePage.ts:174
async verifyBillingDetails() {
    await expect(...).toBeVisible({ timeout: 20000 });
    await expect(...).toBeVisible({ timeout: 20000 });
}

// ProfilePage.ts:189
async verifyContactFormVisible() {
    await expect(...).toBeVisible({ timeout: 20000 });
    await expect(...).toBeVisible({ timeout: 20000 });
}
```

These are test assertions masquerading as page actions. They must live in the test spec file, not in the page class.

**Fix:** Move all `expect()` assertions from these methods into the test spec (`profile.spec.ts`), and remove the `verify*` methods from `ProfilePage.ts`.

---

## Good Practices in This Category

1. **One class per page/module:** Each core application view has its own class:
   - `LoginPage.ts`, `SignupPage.ts`, `ForgotPasswordPage.ts`
   - `BookDemoPage.ts`, `SubscriptionPage.ts`, `CheckoutPage.ts`
   - `ProfilePage.ts`, `UploadPage.ts`, `FooterPage.ts`
2. **Centralized BasePage:** `src/pages/BasePage.ts` provides reusable wrappers (`click`, `type`, `navigateTo`, `logout`, `waitForLoaderToDisappear`).
3. **Resilient retry architecture:** `AgentGuard` integrates into `BasePage` to prevent intermittent flakiness during clicking and typing.
4. **Complex interaction abstraction:** `CheckoutPage.ts` encapsulates complex multi-iframe Stripe payment handling, shielding test files from iframe switching mechanics.
5. **Semantic Playwright locators inside classes:** Page objects predominantly use `page.getByRole`, `page.getByPlaceholder`, and `page.getByLabel` rather than brittle XPath or CSS selectors.
6. **State query methods:** `isLoggedIn()`, `isOtpPage()`, `isOtpSectionVisible()` — correct pattern of returning state booleans from page classes.

---

## Recommended Fix Plan (Pending Approval)

### Step 1 — Add public action methods to Page classes
- `LoginPage.ts`: Add `submitForm()` and `typeUsername()`
- `SignupPage.ts`: Add `submitForm()` and `clickBackToLogin()`
- `ForgotPasswordPage.ts`: Add `submitForm()` and `clickBackToLogin()`

### Step 2 — Eliminate bracket notation hacks in test files
- Refactor `login.spec.ts` to call `loginPage.submitForm()` and `loginPage.typeUsername()`
- Refactor `signup.spec.ts` to call `signupPage.submitForm()` and `signupPage.clickBackToLogin()`
- Refactor `forgot-password.spec.ts` to call `forgotPasswordPage.submitForm()` and `forgotPasswordPage.clickBackToLogin()`

### Step 3 — Remove `expect()` from BasePage action methods
- `BasePage.type()`: Remove `await expect(loc).toHaveValue(value)` (line 59)
- `BasePage.logout()`: Replace `await expect(...).toBeVisible()` with `waitFor({ state: 'visible' })`

### Step 4 — Remove `expect()` from ProfilePage navigation/utility methods
- `navigateToProfile()`: Replace both `expect()` calls with `waitFor` / `waitForURL`
- `goToSection()`: Replace both URL `expect()` calls with `this.page.waitForURL(...)`
- `waitForLoading()`: Replace `expect(spinner).toBeHidden()` with `spinner.waitFor({ state: 'hidden' })`
- `ensureProfileSectionLoaded()`: Replace `expect().toBeVisible()` with `waitFor({ state: 'visible' })`

### Step 5 — Move `verify*` methods out of ProfilePage into test specs
- Move `verifyOrderHistoryVisible()` logic into `profile.spec.ts`
- Move `verifyBillingDetails()` logic into `profile.spec.ts`
- Move `verifyContactFormVisible()` logic into `profile.spec.ts`
- Remove the three `verify*` methods from `ProfilePage.ts`

---

## Status Checklist

- [x] F-15 — `tests/login.spec.ts` — Replaced `loginPage['...']` with `loginPage.submitForm()` / `loginPage.typeUsername()`
- [x] F-16 — `tests/signup.spec.ts` — Replaced `signupPage['...']` with `signupPage.submitForm()` / `signupPage.clickBackToLogin()`
- [x] F-17 — `tests/forgot-password.spec.ts` — Replaced `forgotPasswordPage['...']` with `forgotPasswordPage.submitForm()` / `forgotPasswordPage.clickBackToLogin()`
- [x] F-33 — `src/pages/BasePage.ts` — Removed `expect(loc).toHaveValue(value)` from `type()`
- [x] F-34 — `src/pages/BasePage.ts` — Removed `expect()` from `logout()`; replaced with `waitFor({ state: 'visible' })`
- [x] F-35 — `src/pages/ProfilePage.ts` — Removed `expect()` from `navigateToProfile()`; replaced with `waitFor({ state: 'visible' })`
- [x] F-36 — `src/pages/ProfilePage.ts` — Removed `expect(page).toHaveURL()` from `navigateToProfile()`; replaced with `waitForURL`
- [x] F-37 — `src/pages/ProfilePage.ts` — Removed `expect(page).toHaveURL()` from `goToSection()`; replaced with `waitForURL`
- [x] F-38 — `src/pages/ProfilePage.ts` — Removed `expect(spinner).toBeHidden()` from `waitForLoading()`; replaced with `waitFor({ state: 'hidden' })`
- [x] F-39 — `src/pages/ProfilePage.ts` — Removed `expect().toBeVisible()` from `ensureProfileSectionLoaded()`; replaced with `waitFor({ state: 'visible' })`
- [x] F-40 — `src/pages/ProfilePage.ts` — Moved `verify*` assertion logic into `profile.spec.ts` and `profile-regression.spec.ts`
- [x] F-41 — `src/pages/CheckoutPage.ts` — Removed all `expect()` calls; replaced with `waitFor({ state: 'visible' })`
- [x] F-42 — `src/pages/SubscriptionPage.ts` — Removed all `expect()` and `expect.poll()` calls; replaced with `waitFor({ state: 'visible' | 'hidden' })` and load state loops

**Final Score: 10 / 10** ✅
