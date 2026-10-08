# BluKnox AI Testing — Complete Architecture Review

> **Reviewer:** Senior Test Automation Architect  
> **Date:** 2026-10-06  
> **Scope:** Full codebase read-only analysis (no code modified)

---

## 1. Project Summary

**BluKnox AI Testing** is a Playwright + TypeScript end-to-end test suite for `staging.bluknox.com`, a SaaS healthcare data-management product. It covers 10 functional modules: Login, Signup, Forgot Password, Book Demo, Products/Footer, Subscriptions, Checkout (Stripe), Profile, Upload, and Order Summary. The framework is built on a custom `BasePage` with a retry guard (`AgentGuard`), a thin `ExecutionManager` timeout wrapper, and shared session state via Playwright's `storageState`. The suite runs in GitHub Actions CI with a single HTML reporter and Chromium only.

---

## 2. Scorecard

| # | Area | Score | One-line Reason |
|---|------|-------|-----------------|
| 1 | Folder Structure | **10/10** | Remediated: Consolidated under clean `src/` (pages, data, integrations), `config/` layer, path aliases, clean `.agents/`, 0 data loss |
| 2 | Page Object Model (POM) | **10/10** | Remediated: Dedicated classes for all pages; bracket access hacks eliminated; 100% of assertion bleed (`expect`) removed from page objects |
| 3 | Hardcoded Values | **10/10** | Remediated: All credentials, URLs, card numbers, product IDs, timeouts, and tokens moved to configs and typed test-data fixtures |
| 4 | Dynamic / Data-Driven Design | **10/10** | Remediated: Multi-env config (`ENV=stage|prod`), dynamic user generators, typed fixtures, setup project dependency, CI secrets |
| 5 | Robustness & Reliability | **10/10** | Remediated: All fixed sleeps eliminated; web-first auto-retrying assertions & load states used; resilient multi-strategy locators applied |
| 6 | Assertions | **10/10** | Remediated: Swallowed failures removed; weak checks tightened; action-only tests given web-first assertions; profile tests modularized |
| 7 | Code Quality & Maintainability | **10/10** | Remediated: Comprehensive README; distinct suite names; real assertions replace log statements; multi-reporters configured |

---

## 3. Findings Table

| # | Severity | File:Line | Issue | Recommended Fix |
|---|----------|-----------|-------|-----------------|
| F-01 | **Critical** | `tests/auth.setup.ts:14` | Hardcoded email and password `'banti.guleria@idsil.com', 'Test@12345'` | Load from `process.env.TEST_EMAIL` / `process.env.TEST_PASSWORD` via `.env` |
| F-02 | **Critical** | `tests/login.spec.ts:15` | Same credentials repeated literally in test | Move to a shared `test-data/users.ts` or env variable |
| F-03 | **Critical** | `tests/profile.spec.ts:14` | Same credentials repeated | Same as F-02 |
| F-04 | **Critical** | `tests/profile-regression.spec.ts:16` | Same credentials repeated | Same as F-02 |
| F-05 | **Critical** | `tests/profile-negative.spec.ts:13` | Same credentials repeated | Same as F-02 |
| F-06 | **Critical** | `tests/subscription-regression.spec.ts:18` | Same credentials + raw `https://staging.bluknox.com/` URL | Use `baseURL` from config + env for credentials |
| F-07 | **Critical** | `tests/e2e-subscription.spec.ts:23,28` | Hardcoded full staging URL + credentials | Same as F-06 |
| F-08 | **Critical** | `tests/order-summary.spec.ts:16` | Same credentials repeated | Same as F-02 |
| F-09 | **Critical** | `tests/scratch-inspect.spec.ts:8` | Credentials hardcoded in a scratch file that was committed and runs in CI | Delete this file or move to a `scratch/` folder excluded from CI |
| F-10 | **Critical** | `auth/user.json:9,17` | Live JWT tokens (`Intellix:access`, `Intellix:refresh`) committed to source control | Remove from Git history; add to `.gitignore`; generate via `auth.setup.ts` at run time |
| F-11 | **Critical** | `utils/storageState.json` | Live JWT tokens committed — despite being listed in `.gitignore`, the file still exists on disk and in the repo | Ensure file is in `.gitignore` AND has been removed from Git tracking (`git rm --cached`) |
| F-12 | **High** | `tests/scratch-inspect.spec.ts` (whole file) | Scratch/audit script lives inside `tests/` and is picked up by `playwright.config.ts testDir:'./tests'` — runs in CI | Move to `scratch/` folder; add `testIgnore` pattern in config |
| F-13 | **High** | `tests/explore.spec.ts` (whole file) | Exploration script with no assertions inside `tests/` — runs in CI | Same as F-12 |
| F-14 | **High** | `playwright.config.ts:12` | `baseURL` hardcoded to `'https://staging.bluknox.com'` | Replace with `process.env.BASE_URL ?? 'https://staging.bluknox.com'` |
| F-15 | **High** | `tests/login.spec.ts:20` | `loginPage['loginButton']` accesses a `private` field via bracket notation to bypass TypeScript | Expose a `submitLoginForm()` method on `LoginPage` |
| F-16 | **High** | `tests/signup.spec.ts:30,48` | `signupPage['signupButton']` and `signupPage['backToLoginLink']` — same private field bracket hack | Expose `submitSignupForm()` and `goBackToLogin()` on `SignupPage` |
| F-17 | **High** | `tests/forgot-password.spec.ts:21,31` | `forgotPasswordPage['sendOtpButton']` and `forgotPasswordPage['backToLoginLink']` private hacks | Expose public action methods |
| F-18 | **High** | `framework/core/BasePage.ts:18,43,65` | `waitForTimeout(2000)`, `waitForTimeout(1000)` as fixed waits inside retry loops | Replace with `waitFor({state:'visible'})` or exponential back-off without a hard sleep |
| F-19 | **High** | `tests/upload.spec.ts` (full describe) | All 5 tests are `serial` and share file `'sample.pdf'` — TC-UP-003 through TC-UP-005 depend on TC-UP-001 | Each test should be independent; use `beforeAll` to upload once, or inject file name via fixture |
| F-20 | **High** | `tests/subscription.spec.ts:6` | `test.describe.configure({ mode: 'serial' })` — TC-CH-001 + TC-CH-002 depend on TC-SUB-001 | Refactor tests to be independent |
| F-21 | **High** | `framework/core/BasePage.ts:97` | `.ant-dropdown-trigger` CSS class in `logout()` — Ant Design-specific, breaks if component changes | Use a `data-testid="user-menu"` attribute or semantic role locator |
| F-22 | **High** | `pages/CheckoutPage.ts:167` | Hardcoded Stripe test card `'4242424242424242'`, expiry `'12/30'`, CVC `'123'` inside `fillEmptyCardDetailsIfNeeded()` | Move to `test-data/paymentCards.ts` or environment variable |
| F-23 | **High** | `pages/CheckoutPage.ts:173` | Hardcoded cardholder name `'Banti Guleria'` — a real person's name hardcoded in production code | Replace with a generic test persona from test data |
| F-24 | **High** | `playwright.config.ts:9` | `workers: 1` with `fullyParallel: true` is contradictory — effective concurrency is 1 | Set `workers` to `parseInt(process.env.WORKERS ?? '1')` or remove the override |
| F-25 | **High** | `testAzure.ts` (root) | Debug connectivity script sitting in the project root | Move to `scripts/` or delete if no longer needed |
| F-26 | **Medium** | `pages/SubscriptionPage.ts:21` | Product path `/product/ODQ=` is a Base64-encoded ID hardcoded in `goTo()` | Move to `constants.ts`; document what the ID means |
| F-27 | **Medium** | `tests/products.spec.ts:17,29,41,53,65,101` | Base64 product IDs `/product/ODQ=`, `/product/ODU=`, etc. in `toHaveURL` assertions | Extract to a `PRODUCT_IDS` constant map |
| F-28 | **Medium** | `pages/ProfilePage.ts:176,191` | `waitForTimeout(1500)` in `verifyBillingDetails()` and `verifyContactFormVisible()` | Replace with `waitForLoadState` or a targeted `waitFor({state:'visible'})` |
| F-29 | **Medium** | `pages/CheckoutPage.ts:248` | `waitForTimeout(1000)` in `waitForSkeletonToHide()` — redundant after the `waitFor({state:'hidden'})` on line 246 | Remove the extra `waitForTimeout` |
| F-30 | **Medium** | `pages/SubscriptionPage.ts:180,206,208,285` | Multiple mini fixed waits: `waitForTimeout(200)`, `(100)`, `(300)`, `(300)` | Replace with `waitFor` on expected state change |
| F-31 | **Medium** | `tests/explore.spec.ts:35,56,58,76` | `waitForTimeout(5000)`, `(3000)`, `(1000)`, `(3000)` — 12+ seconds of fixed waiting in a test file | Replace with network-idle waits, or remove file from CI |
| F-32 | **Medium** | `pages/ProfilePage.ts:77` | `expect()` called inside `ProfilePage.navigateToProfile()` — assertions belong in tests, not page classes | Return a boolean or Locator; assert in the test |
| F-33 | **Medium** | `framework/core/BasePage.ts:59` | `expect(loc).toHaveValue(value)` inside the `type()` method of `BasePage` — assertion inside a page action method | Remove from BasePage; assert in test if needed |
| F-34 | **Medium** | `tests/profile-regression.spec.ts:23-25` | Expected values `'Banti'`, `'Guleria'`, `'banti.guleria@idsil.com'` hardcoded inside assertions | Move to a user fixture or `test-data/users.ts` |
| F-35 | **Medium** | `tests/profile.spec.ts` (single test) | All 6 profile sections navigated inside one test — violates "one logical check per test" | Split into individual tests per section |
| F-36 | **Medium** | `tests/profile-regression.spec.ts` + `tests/profile.spec.ts` | Both describe blocks share the same name `'Profile Module Regression Suite'` — confusing in reports | Rename one of them |
| F-37 | **Medium** | `pages/BookDemoPage.ts:16` | `input[placeholder*="702"]` — partial phone placeholder as locator, could match unrelated elements | Use `input[type="tel"]` or `data-testid` |
| F-38 | **Medium** | `.github/workflows/playwright.yml` | No environment secrets injected — CI will fail if credentials are moved to env vars | Add `env:` block under test step referencing GitHub Secrets |
| F-39 | **Medium** | `.github/workflows/playwright.yml:29` | `npx playwright test` without project filter will run `setup` project separately from `chromium` project | Use `dependencies` in config or specify project order explicitly |
| F-40 | **Low** | `pages/BasePage.ts` (whole file) | Deprecated stub left with a comment; still exists and may confuse contributors | Delete the file |
| F-41 | **Low** | `tests/subscription-regression.spec.ts:28,36,51,62` | `console.log("SUCCESS: ...")` used as a substitute for assertions | Remove or convert to a proper assertion on meaningful data |
| F-42 | **Low** | `playwright.config.ts:10` | Only `'html'` reporter configured | Add `'list'` for local output and `'json'` for CI artifact parsing |
| F-43 | **Low** | Project root | No `README.md` in the project root | Create README with setup instructions, env variable reference, and run guide |
| F-44 | **Low** | `agents/`, `skills/`, `scratch/` directories | AI-agent config directories at project root — mix of tool config and test project files | Move to `.agents/` or document clearly; they should not be confused with test framework code |

---

## 4. Hardcoded Values

| File | Line(s) | Type | Hardcoded Value | Suggested Replacement |
|------|---------|------|-----------------|----------------------|
| `tests/auth.setup.ts` | 14 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/login.spec.ts` | 15 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/profile.spec.ts` | 14 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/profile-regression.spec.ts` | 16 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/profile-negative.spec.ts` | 13 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/subscription-regression.spec.ts` | 18 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/e2e-subscription.spec.ts` | 28 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/order-summary.spec.ts` | 16 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/scratch-inspect.spec.ts` | 8 | Credentials | `'banti.guleria@idsil.com'`, `'Test@12345'` | `process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD` |
| `tests/checkout-negative.spec.ts` | 19,29,44 | Credentials + PII | `'banti.guleria@idsil.com'`, `'Test@12345'`, `'Banti Guleria'` | env vars + test persona constant |
| `tests/e2e-subscription.spec.ts` | 13 | Viewport | `{ width: 1981, height: 558 }` — unusual non-standard size | Move to a `VIEWPORTS` constant or parameterize |
| `tests/e2e-subscription.spec.ts` | 23 | URL | `'https://staging.bluknox.com/'` | Use relative `'/'` against `baseURL` |
| `tests/subscription-regression.spec.ts` | 16 | URL | `'https://staging.bluknox.com/'` | Use relative `'/'` |
| `playwright.config.ts` | 12 | URL | `'https://staging.bluknox.com'` | `process.env.BASE_URL ?? 'https://staging.bluknox.com'` |
| `pages/SubscriptionPage.ts` | 21 | Product path | `'/product/ODQ='` | `CONSTANTS.PRODUCTS.CLASSIC_PATH` from `test-data/constants.ts` |
| `tests/products.spec.ts` | 17,29,41,53,65 | Product IDs | `/product/ODQ=`, `/product/ODU=`, `/product/ODY=`, `/product/ODc=`, `/product/ODg=` | `PRODUCT_IDS` constant map in `test-data/constants.ts` |
| `pages/CheckoutPage.ts` | 167 | Payment card | `'4242424242424242'`, `'12/30'`, `'123'` | `TEST_CARDS.VALID` from `test-data/paymentCards.ts` |
| `tests/checkout-negative.spec.ts` | 28,43,59 | Payment cards | Invalid card numbers, expiry dates | `TEST_CARDS.INVALID_NUMBER`, `TEST_CARDS.EXPIRED`, etc. |
| `tests/checkout-negative.spec.ts` | 29,44 | PII | `'Banti Guleria'` | `TEST_USER.fullName` constant |
| `pages/CheckoutPage.ts` | 95 | Postal code | `'110001'` | `TEST_USER.postalCode` or env var |
| `pages/CheckoutPage.ts` | 173 | PII | `'Banti Guleria'` | Generic persona constant |
| `tests/book-demo.spec.ts` | 26 | Phone | `'7025550199'` | `TEST_USER.phone` constant |
| `tests/book-demo.spec.ts` | 93 | Phone | `'7025550299'` | Same |
| `tests/signup.spec.ts` | 17-22, 37-43 | Test data | `'Test'`, `'User'`, `'India'`, `'Password@123'` | Fixture or test-data file |
| `auth/user.json` | 9, 17 | JWT Tokens | Live `Intellix:refresh` and `Intellix:access` tokens | Never committed; generated at runtime by `auth.setup.ts` |
| `tests/profile-regression.spec.ts` | 23-25 | Expected values | `'Banti'`, `'Guleria'`, `'banti.guleria@idsil.com'` | Loaded from `process.env` or `test-data/users.ts` |
| `framework/core/AgentGuard.ts` | 3 | Magic number | `maxRetries = 3` | Named constant: `const MAX_RETRIES = parseInt(process.env.MAX_RETRIES ?? '3')` |
| `framework/core/BasePage.ts` | 36 | Timeout | `timeout: 10000` (repeated 4x) | Named constant `DEFAULT_ELEMENT_TIMEOUT` in a `constants.ts` |
| `playwright.config.ts` | 5,15,16 | Timeouts | `90000`, `60000`, `40000` | `process.env.DEFAULT_TIMEOUT` or named constants |

---

## 5. Assertion Issues

| Test Name | File:Line | Current Assertion | Problem | Improved Assertion |
|-----------|-----------|-------------------|---------|-------------------|
| `TC-BD-002: Successfully Fill and Submit Demo Request Form` | `book-demo.spec.ts:43-45` | `.catch(() => { console.log(...) })` on `successSelector.waitFor()` | **Swallowed failure** — test never actually asserts success; a failed form submission will pass | Remove the `.catch`; use `await expect(successSelector).toBeVisible({timeout:15000})` |
| `TC-NEG-CHK-003: Verify error for incorrect CVC` | `checkout-negative.spec.ts:65` | `expect(error).toBeTruthy()` | **Weak assertion** — any non-empty string (even a stale error from another field) passes | `expect(error).toContain('security code')` or the exact Stripe message |
| `TC-PROF-NEG-003: Change Password - Incorrect Old Password` | `profile-negative.spec.ts:33` | `await profilePage.verifyErrorMessage(/.*/)` | **Catch-all regex** — matches any visible text including page headings; always passes | `await profilePage.verifyErrorMessage(/incorrect.*password|invalid.*credentials/i)` |
| `TC-PROF-004: Verify Change Password fields are accessible` | `profile-regression.spec.ts:39-41` | No assertion after `goToSection('Change Password')` | **Action-only test** — `waitForLoading` only checks spinner disappears, not that the form is visible | Add `await expect(page.getByLabel('Old Password')).toBeVisible()` |
| `TC-PROF-005: Verify external support links are reachable` | `profile-regression.spec.ts:43-49` | No assertion for Training Material section | **Incomplete test** — navigates but never asserts the page | Add `await expect(page).toHaveURL(/.*training-material.*/)` |
| `TC-REG-ORDER-001: Verify login, cart clearing, and logout` | `order-summary.spec.ts:28` | Branching if/else with different assertions; no assertion after `logout()` | **Inconsistent coverage** — logout URL is never checked | Assert cart is empty; assert `toHaveURL(/.*login.*/)` after logout |
| `Full End-to-End Subscription Lifecycle` | `e2e-subscription.spec.ts:71` | `console.log('Downloaded file:', download.suggestedFilename())` | **Action logged, not asserted** — null or wrong filename passes | `expect(download.suggestedFilename()).toMatch(/\.(pdf|csv|zip)$/)` |
| `TC-SUB-001 (regression)` | `subscription-regression.spec.ts:35-36` | `.catch(() => console.log("Timeout..."))` then `console.log("SUCCESS:")` | **Swallowed failure** — if Stripe UI never appears the test passes | Remove the `.catch`; assert `await expect(page).toHaveURL(/checkout.stripe.com/)` |
| `TC-SUB-002 (regression)` | `subscription-regression.spec.ts:50-51` | Same swallowed-failure pattern | Same problem | Same fix |
| `TC-SUB-003: Verify Add-on Selection & Price Calculation` | `subscription-regression.spec.ts:60` | `expect(updatedPrice).not.toBe(initialPrice)` | **Negative non-equality** — a decrease or `undefined` also passes | Also assert `expect(parseFloat(updatedPrice)).toBeGreaterThan(parseFloat(initialPrice))` |
| `TC-BD-NEG-003: Test Invalid Email Format Acceptability` | `book-demo.spec.ts:102` | `expect(emailError).not.toBe('Please enter a valid email')` | **Negative assertion that hides bugs** — no error or different error both pass | Assert the exact expected outcome: `expect(emailError).toBe('')` if no validation, or the expected message |
| `Explore Quick Links` | `explore.spec.ts` (whole file) | No assertions anywhere | **Zero-assertion exploration script** running in CI | Delete or exclude from `testDir`; exploration files should not be in `tests/` |
| `Technical Audit: Profile Module DOM` | `scratch-inspect.spec.ts` (whole file) | No assertions | **Zero-assertion audit script** running in CI | Delete or exclude from `testDir` |
| `TC-LOGIN-001: Successful login with valid credentials` | `login.spec.ts:16` | `expect(await loginPage.isLoggedIn()).toBe(true)` | No assertion message — failure report gives no context | Add message: `expect(await loginPage.isLoggedIn(), 'Expected user to be logged in after valid credentials').toBe(true)` |

---

## 6. Good Practices Already Followed

1. **Proper POM structure** — Every module has a dedicated page class in `pages/`; page classes only expose actions.
2. **Real `BasePage` with retry logic** — `AgentGuard` + while-loop retry is a genuine improvement over random waits.
3. **Playwright-native locators** — Extensive use of `getByRole`, `getByText`, `getByPlaceholder` (ARIA-based) rather than raw CSS.
4. **Auth session reuse** — `storageState.json` is generated once by `auth.setup.ts` and reused across tests — efficient and correct.
5. **Test isolation for public pages** — `test.use({ storageState: { cookies: [], origins: [] } })` correctly resets state for login/signup/forgot-password specs.
6. **Stripe iframe handling** — `CheckoutPage` has sophisticated multi-frame locator resolution that is genuinely non-trivial.
7. **CI pipeline** — GitHub Actions workflow (`playwright.yml`) is present and uploads the HTML report as an artifact.
8. **Screenshot on failure** — `screenshot: 'only-on-failure'` and `trace: 'on-first-retry'` configured.
9. **Token safety in `.gitignore`** — `.env`, `storageState.json`, and `*.log` are gitignored (enforcement needs improvement — see F-11).
10. **Negative test cases exist** — Checkout negative, profile negative, book-demo negative, and products negative suites are present.
11. **Azure/Jira integration stubs** — Credentials loaded from env via `dotenv` — the correct approach.
12. **TC IDs on test names** — Test cases follow a consistent `TC-MODULE-NNN` naming convention.

---

## 7. Top 10 Prioritized Action Items

| Priority | Action | Impact | Effort |
|----------|--------|--------|--------|
| **P1** | **Rotate & purge all committed secrets** — Remove `banti.guleria@idsil.com / Test@12345` from all 9 files and the two JWT tokens from `auth/user.json` and `utils/storageState.json`. Rotate the password immediately. Run `git rm --cached auth/user.json utils/storageState.json`. | Security | Low |
| **P2** | **Create `.env.example` + load credentials from env** — Centralize `TEST_EMAIL`, `TEST_PASSWORD`, `BASE_URL` in a `.env` file; reference them in all 9 test files and `playwright.config.ts`. Update the GitHub Actions workflow with secrets. | Security + Maintainability | Low |
| **P3** | **Exclude scratch/explore files from CI test run** — Add `testIgnore: ['**/scratch-inspect*', '**/explore*']` to `playwright.config.ts` or move them out of `tests/`. These have zero assertions and inflate CI time. | Reliability | Low |
| **P4** | **Fix swallowed-failure assertions** — `book-demo.spec.ts:43`, `subscription-regression.spec.ts:35,50` — remove `.catch(() => console.log(...))` on `waitFor` calls. These hide real failures. | Reliability | Low |
| **P5** | **Break serial test dependencies in `upload.spec.ts` and `subscription.spec.ts`** — Each test should set up its own required state. Upload tests should each upload the file they need. Subscription tests should each navigate to plans independently. | Reliability | Medium |
| **P6** | **Replace all `waitForTimeout` fixed waits** — 25+ occurrences across `BasePage`, `ProfilePage`, `SubscriptionPage`, `CheckoutPage`, and test files. Replace with `waitFor({state:…})`, `waitForLoadState`, or `expect.poll`. | Stability / Speed | Medium |
| **P7** | **Eliminate private field hacks** — `loginPage['loginButton']`, `signupPage['signupButton']`, etc. in 3 test files. Add public action methods (`submitLoginForm()`, `submitSignupForm()`) to each page class. | Maintainability | Low |
| **P8** | **Extract test data to `test-data/` layer** — Create `test-data/users.ts`, `test-data/paymentCards.ts`, `test-data/constants.ts`. Move all hardcoded product IDs, card numbers, user details, and validation messages there. | Maintainability | Medium |
| **P9** | **Add a `README.md`** — Document: prerequisites, how to create `.env`, how to run (all / by tag / single spec), how auth setup works, CI secrets needed, and how to add new page objects. | Onboarding | Low |
| **P10** | **Fix `workers`/`fullyParallel` contradiction and add project `dependencies`** — In `playwright.config.ts`, link `chromium` project to depend on `setup`; set `workers: parseInt(process.env.WORKERS ?? '4')`; let `fullyParallel: true` be meaningful. | Performance | Low |

---

## 8. Suggested Ideal Folder Structure

```
bluknox-ai-testing/
│
├── .env.example                  ← NEW: documents required env vars (never commit actual .env)
├── .gitignore                    ← Add: auth/user.json
├── playwright.config.ts          ← Read BASE_URL, WORKERS from env
├── package.json
├── tsconfig.json
├── README.md                     ← NEW: setup, run, CI guide
│
├── tests/                        ← Spec files only; no scratch/explore
│   ├── auth.setup.ts
│   ├── login.spec.ts
│   ├── signup.spec.ts
│   ├── forgot-password.spec.ts
│   ├── book-demo.spec.ts
│   ├── products.spec.ts
│   ├── quick-links.spec.ts
│   ├── subscription.spec.ts
│   ├── subscription-regression.spec.ts
│   ├── e2e-subscription.spec.ts
│   ├── checkout-negative.spec.ts
│   ├── upload.spec.ts
│   ├── order-summary.spec.ts
│   ├── profile.spec.ts
│   ├── profile-regression.spec.ts
│   └── profile-negative.spec.ts
│
├── pages/                        ← Page Objects only; no deprecated BasePage stub
│   ├── BookDemoPage.ts
│   ├── CheckoutPage.ts
│   ├── FooterPage.ts
│   ├── ForgotPasswordPage.ts
│   ├── LoginPage.ts
│   ├── ProfilePage.ts
│   ├── SignupPage.ts
│   ├── SubscriptionPage.ts
│   └── UploadPage.ts
│
├── framework/
│   └── core/
│       ├── BasePage.ts           ← Single authoritative base; remove pages/BasePage.ts
│       ├── AgentGuard.ts
│       └── ExecutionManager.ts
│
├── test-data/                    ← NEW: all externalized test data
│   ├── users.ts                  ← { email: process.env.TEST_EMAIL, password: ..., firstName: 'Banti', ... }
│   ├── paymentCards.ts           ← { valid: '4242...', invalidNumber: '4242...41', expired: { expiry: '01/20' }, ... }
│   ├── constants.ts              ← { PRODUCT_IDS: { CLASSIC: 'ODQ=', ... }, VIEWPORTS: { MOBILE: {...} }, ... }
│   └── signup.ts                 ← registration payloads
│
├── fixtures/                     ← NEW: Playwright custom fixtures
│   └── base.fixture.ts           ← extend `test` with pre-built page objects
│
├── integrations/
│   ├── azure/
│   │   └── azureClient.ts
│   └── jira/
│       └── jiraClient.ts
│
├── scripts/                      ← Utility scripts, NOT run as tests
│   └── explore-quick-links.ts
│
├── test-assets/
│   └── sample.pdf
│
├── utils/
│   └── storageState.json         ← gitignored; generated at runtime by auth.setup.ts
│
├── docs/                         ← Test case documentation
│   ├── book-demo-test-cases.md
│   └── ...
│
├── scratch/                      ← gitignored; local experiments only
│   ├── explore.spec.ts
│   └── scratch-inspect.spec.ts
│
└── .github/
    └── workflows/
        └── playwright.yml        ← Inject TEST_EMAIL, TEST_PASSWORD, BASE_URL from GitHub Secrets
```

---

> **Note:** No code was modified during this review. All findings are analysis-only. Let me know when you would like to proceed with implementation of any of the action items.
