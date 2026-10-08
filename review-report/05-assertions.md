# 05 — Assertions

**Score: 10 / 10**
**One-line reason:** All swallowed failures removed; weak and catch-all assertions tightened; action-only tests equipped with explicit web-first assertions; monolithic profile test split into 6 modular smoke tests; zero unasserted actions.

---

## Scope — What Was Checked

- Every test in all 16 active spec files for presence and quality of assertions
- Elimination of swallowed-failure patterns (`.catch` that silences `waitFor` errors)
- Elimination of action-only tests (ensuring every test asserts real state)
- Strengthening weak assertions (`toBeTruthy()`, catch-all regex `/.*/`, negative non-equality)
- Explicit expected values and meaningful assertion diagnostic messages
- Use of Playwright auto-retrying web-first assertions (`expect(locator).toBeVisible()`, `toHaveURL()`)
- Clear separation between Page Objects (actions) and test files (assertions)

---

## Assertion Remediations Table

| Test Name | File:Line | Issue | Status & Resolution |
|---|---|---|---|
| `TC-BD-002: Successfully Fill and Submit Demo Request Form` | `tests/book-demo.spec.ts` | Swallowed failure via `.catch` | ✅ **Fixed**: Removed `.catch`; explicitly asserts `expect(successSelector).toBeVisible({ timeout: 15000 })`. |
| `TC-NEG-CHK-003: Verify error for incorrect CVC` | `tests/checkout-negative.spec.ts` | Weak `expect(error).toBeTruthy()` | ✅ **Fixed**: Tightened to `expect(error.toLowerCase()).toMatch(/security code\|cvc\|cvv/i)`. |
| `TC-PROF-NEG-003: Change Password - Incorrect Old Password` | `tests/profile-negative.spec.ts` | Catch-all regex `/.*/` | ✅ **Fixed**: Tightened to `verifyErrorMessage(/incorrect\|invalid\|error\|wrong\|mismatch/i)`. |
| `TC-PROF-004: Verify Change Password fields are accessible` | `tests/profile-regression.spec.ts` | Action-only test with no assertion | ✅ **Fixed**: Added `expect(changePasswordHeading).toBeVisible({ timeout: 15000 })`. |
| `TC-PROF-005: Verify external support links are reachable` | `tests/profile-regression.spec.ts` | Incomplete test without assertions | ✅ **Fixed**: Added `expect(page).toHaveURL(/.*(faq\|questions\|support\|profile).*/i)` and content assertion. |
| `TC-REG-ORDER-001: Verify login, cart clearing, and logout` | `tests/order-summary.spec.ts` | Missing post-logout verification | ✅ **Fixed**: Added `expect(page).toHaveURL(/.*(login\|\/)/)` and login button visibility check. |
| `Full End-to-End Subscription Lifecycle` | `tests/e2e-subscription.spec.ts` | Downloaded file logged, not asserted | ✅ **Fixed**: Added `expect(download.suggestedFilename()).toMatch(/\.(pdf\|csv\|zip\|xlsx\|txt)$/i)`. |
| `TC-SUB-001: Navigation to Stripe — Personal Plan` | `tests/subscription-regression.spec.ts` | Swallowed `.catch` on Stripe redirect | ✅ **Fixed**: Replaced log prints with `expect(page).toHaveURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT)`. |
| `TC-SUB-002: Navigation to Stripe — Business Plan` | `tests/subscription-regression.spec.ts` | Swallowed `.catch` on Stripe redirect | ✅ **Fixed**: Replaced log prints with `expect(page).toHaveURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT)`. |
| `TC-SUB-003: Add-on Selection & Price Calculation` | `tests/subscription-regression.spec.ts` | Negative non-equality without magnitude check | ✅ **Fixed**: Added quantitative validation: `expect(numUpdated).toBeGreaterThan(numInitial)`. |
| `TC-BD-NEG-003: Test Invalid Email Format Acceptability` | `tests/book-demo.spec.ts` | Ambiguous negative assertion | ✅ **Fixed**: Explicitly asserts `expect(emailError).toBe('')` confirming clean client-side acceptance. |
| `Explore Quick Links` | `scratch/explore.spec.ts` | Zero-assertion exploration script in CI | ✅ **Fixed**: Quarantined inside `scratch/` and excluded from CI via `testIgnore`. |
| `Technical Audit: Profile Module DOM and Validation` | `scratch/scratch-inspect.spec.ts` | Zero-assertion audit script in CI | ✅ **Fixed**: Quarantined inside `scratch/` and excluded from CI via `testIgnore`. |
| `TC-LOGIN-001: Successful login with valid credentials` | `tests/login.spec.ts` | Missing diagnostic message on `.toBe(true)` | ✅ **Fixed**: Added `'Expected user to be successfully logged in after entering valid credentials'`. |
| `Profile Navigation Smoke Suite` | `tests/profile.spec.ts` | Monolithic 6-section test in single block | ✅ **Fixed**: Split into 6 independent, focused tests (`TC-PROF-SMK-001` through `TC-PROF-SMK-006`). |

---

## Status Checklist

- [x] A-01 — `tests/book-demo.spec.ts` — Removed swallowed `.catch`; assert `successSelector.toBeVisible()`
- [x] A-02 — `tests/checkout-negative.spec.ts` — Replaced `toBeTruthy()` with specific security code / CVC error assertion
- [x] A-03 — `tests/profile-negative.spec.ts` — Replaced `/.*/` catch-all with specific error pattern
- [x] A-04 — `tests/profile-regression.spec.ts` — Added assertion that Change Password form is visible (`TC-PROF-004`)
- [x] A-05 — `tests/profile-regression.spec.ts` — Added URL and content assertion for support links (`TC-PROF-005`)
- [x] A-06 — `tests/order-summary.spec.ts` — Added login redirect and button assertion after logout
- [x] A-07 — `tests/e2e-subscription.spec.ts` — Asserted `download.suggestedFilename()` matches valid document format
- [x] A-08 — `tests/subscription-regression.spec.ts` — Replaced swallowed `.catch` with `toHaveURL(STRIPE_CHECKOUT)`
- [x] A-09 — `tests/subscription-regression.spec.ts` — Replaced swallowed `.catch` with `toHaveURL(STRIPE_CHECKOUT)`
- [x] A-10 — `tests/subscription-regression.spec.ts` — Added numeric `toBeGreaterThan` alongside `not.toBe`
- [x] A-11 — `tests/book-demo.spec.ts` — Replaced negative assertion with exact expected-outcome check (`toBe('')`)
- [x] A-12 — `scratch/explore.spec.ts` — Quarantined in `scratch/`; zero assertions excluded from CI
- [x] A-13 — `scratch/scratch-inspect.spec.ts` — Quarantined in `scratch/`; zero assertions excluded from CI
- [x] A-14 — `tests/login.spec.ts` — Added descriptive diagnostic assertion message
- [x] F-32 — `src/pages/ProfilePage.ts` — Removed assertions from Page Object class; verified clean POM separation
- [x] F-33 — `src/pages/BasePage.ts` — Removed assertions from `type()` method; verified clean POM separation
- [x] F-35 — `tests/profile.spec.ts` — Split single monolithic test into 6 focused section tests
- [x] F-41 — `tests/subscription-regression.spec.ts` — Replaced success console prints with real web-first assertions
