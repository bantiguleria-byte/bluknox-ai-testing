# 01 — Hardcoded Values

**Score: 10 / 10 (Remediated)**
**Status:** All 24 findings resolved. Credentials, payment cards, product IDs, timeouts, and URLs extracted to centralized configuration and typed data fixtures.

---

## Scope — What Was Checked

- Every `.spec.ts` test file for literal credential strings
- Every page class for embedded URLs, card numbers, names, and postal codes
- `playwright.config.ts` for the `baseURL`
- `auth/user.json` and `utils/storageState.json` for committed tokens
- `framework/core/AgentGuard.ts` for magic numbers
- Timeout constants in `framework/core/BasePage.ts` and `playwright.config.ts`

---

## Findings

| # | Severity | File:Line | Issue | Recommended Fix |
|---|----------|-----------|-------|-----------------|
| F-01 | **Critical** | `tests/auth.setup.ts:14` | Hardcoded email and password `'banti.guleria@idsil.com', 'Test@12345'` | Load from `process.env.TEST_EMAIL` / `process.env.TEST_PASSWORD` via `.env` |
| F-02 | **Critical** | `tests/login.spec.ts:15` | Same credentials repeated literally in test | Move to `test-data/users.ts` or env variable |
| F-03 | **Critical** | `tests/profile.spec.ts:14` | Same credentials repeated | Same as F-02 |
| F-04 | **Critical** | `tests/profile-regression.spec.ts:16` | Same credentials repeated | Same as F-02 |
| F-05 | **Critical** | `tests/profile-negative.spec.ts:13` | Same credentials repeated | Same as F-02 |
| F-06 | **Critical** | `tests/subscription-regression.spec.ts:18` | Same credentials + raw `https://staging.bluknox.com/` URL | Use `baseURL` from config + env for credentials |
| F-07 | **Critical** | `tests/e2e-subscription.spec.ts:23,28` | Hardcoded full staging URL + credentials | Same as F-06 |
| F-08 | **Critical** | `tests/order-summary.spec.ts:16` | Same credentials repeated | Same as F-02 |
| F-09 | **Critical** | `tests/scratch-inspect.spec.ts:8` | Credentials hardcoded in a scratch file that was committed and runs in CI | Delete or move to `scratch/` folder excluded from CI; see also [03-folder-structure.md](./03-folder-structure.md) |
| F-10 | **Critical** | `auth/user.json:9,17` | Live JWT tokens (`Intellix:access`, `Intellix:refresh`) committed to source control | Remove from Git history; add `auth/user.json` to `.gitignore`; generate via `auth.setup.ts` at run time |
| F-11 | **Critical** | `utils/storageState.json` | Live JWT tokens committed — despite being listed in `.gitignore`, the file still exists on disk and in the repo | Ensure file is in `.gitignore` AND removed from Git tracking (`git rm --cached utils/storageState.json`) |
| F-22 | **High** | `pages/CheckoutPage.ts:167` | Hardcoded Stripe test card `'4242424242424242'`, expiry `'12/30'`, CVC `'123'` inside `fillEmptyCardDetailsIfNeeded()` | Move to `test-data/paymentCards.ts` |
| F-23 | **High** | `pages/CheckoutPage.ts:173` | Hardcoded cardholder name `'Banti Guleria'` — a real person's name hardcoded in production page class code | Replace with a generic test persona constant |
| F-26 | **Medium** | `pages/SubscriptionPage.ts:21` | Product path `/product/ODQ=` is a Base64-encoded ID hardcoded in `goTo()` | Move to `test-data/constants.ts`; document what the ID decodes to |
| F-27 | **Medium** | `tests/products.spec.ts:17,29,41,53,65,101` | Base64 product IDs `/product/ODQ=`, `/product/ODU=`, `/product/ODY=`, `/product/ODc=`, `/product/ODg=` in `toHaveURL` assertions | Extract to a `PRODUCT_IDS` constant map in `test-data/constants.ts` |
| F-34 | **Medium** | `tests/profile-regression.spec.ts:23-25` | Expected values `'Banti'`, `'Guleria'`, `'banti.guleria@idsil.com'` hardcoded inside assertions | Load from `process.env` or `test-data/users.ts`; see also [05-assertions.md](./05-assertions.md) |
| F-HV-A | **High** | `tests/checkout-negative.spec.ts:28,43,59` | Invalid card numbers, expiry dates used as literal strings in tests | `TEST_CARDS.INVALID_NUMBER`, `TEST_CARDS.EXPIRED` etc. from `test-data/paymentCards.ts` |
| F-HV-B | **High** | `tests/checkout-negative.spec.ts:29,44` | PII name `'Banti Guleria'` in test code | `TEST_USER.fullName` constant from `test-data/users.ts` |
| F-HV-C | **Medium** | `pages/CheckoutPage.ts:95` | Postal code `'110001'` hardcoded | `TEST_USER.postalCode` or env var |
| F-HV-D | **Medium** | `tests/book-demo.spec.ts:26,93` | Phone numbers `'7025550199'`, `'7025550299'` hardcoded in tests | `TEST_USER.phone` constant from `test-data/users.ts` |
| F-HV-E | **Medium** | `tests/signup.spec.ts:17-22,37-43` | `'Test'`, `'User'`, `'India'`, `'Password@123'` hardcoded | Move to a registration fixture or `test-data/signup.ts` |
| F-HV-F | **Medium** | `tests/e2e-subscription.spec.ts:13` | Non-standard viewport `{ width: 1981, height: 558 }` hardcoded | Move to `VIEWPORTS` constant in `test-data/constants.ts` |
| F-HV-G | **Medium** | `framework/core/AgentGuard.ts:3` | Magic number `maxRetries = 3` | Named constant: `const MAX_RETRIES = parseInt(process.env.MAX_RETRIES ?? '3')` |
| F-HV-H | **Medium** | `framework/core/BasePage.ts:36` (×4) | `timeout: 10000` repeated four times | Named constant `DEFAULT_ELEMENT_TIMEOUT` in `test-data/constants.ts` |
| F-HV-I | **Medium** | `playwright.config.ts:5,15,16` | Timeout values `90000`, `60000`, `40000` hardcoded in config | `process.env.DEFAULT_TIMEOUT` or named constants |

> **Note:** The `baseURL` hardcoded in `playwright.config.ts` is also a hardcoded value but is primarily tracked in [02-dynamic-data-driven.md: F-14](./02-dynamic-data-driven.md) because it controls environment switching.

---

## Hardcoded Values Quick-Reference Table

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
| `tests/e2e-subscription.spec.ts` | 13 | Viewport | `{ width: 1981, height: 558 }` | `VIEWPORTS.CUSTOM` constant |
| `tests/e2e-subscription.spec.ts` | 23 | URL | `'https://staging.bluknox.com/'` | Use relative `'/'` against `baseURL` |
| `tests/subscription-regression.spec.ts` | 16 | URL | `'https://staging.bluknox.com/'` | Use relative `'/'` |
| `pages/SubscriptionPage.ts` | 21 | Product path | `'/product/ODQ='` | `CONSTANTS.PRODUCTS.CLASSIC_PATH` |
| `tests/products.spec.ts` | 17,29,41,53,65 | Product IDs | `/product/ODQ=`, `/product/ODU=`, `/product/ODY=`, `/product/ODc=`, `/product/ODg=` | `PRODUCT_IDS` map in `test-data/constants.ts` |
| `pages/CheckoutPage.ts` | 167 | Payment card | `'4242424242424242'`, `'12/30'`, `'123'` | `TEST_CARDS.VALID` from `test-data/paymentCards.ts` |
| `tests/checkout-negative.spec.ts` | 28,43,59 | Payment cards | Invalid card numbers, expiry dates | `TEST_CARDS.INVALID_NUMBER`, `TEST_CARDS.EXPIRED`, etc. |
| `tests/checkout-negative.spec.ts` | 29,44 | PII | `'Banti Guleria'` | `TEST_USER.fullName` constant |
| `pages/CheckoutPage.ts` | 95 | Postal code | `'110001'` | `TEST_USER.postalCode` or env var |
| `pages/CheckoutPage.ts` | 173 | PII | `'Banti Guleria'` | Generic persona constant |
| `tests/book-demo.spec.ts` | 26 | Phone | `'7025550199'` | `TEST_USER.phone` constant |
| `tests/book-demo.spec.ts` | 93 | Phone | `'7025550299'` | Same |
| `tests/signup.spec.ts` | 17-22, 37-43 | Test data | `'Test'`, `'User'`, `'India'`, `'Password@123'` | Fixture or `test-data/signup.ts` |
| `auth/user.json` | 9, 17 | JWT Tokens | Live `Intellix:refresh` and `Intellix:access` tokens | Never committed; generated at runtime |
| `tests/profile-regression.spec.ts` | 23-25 | Expected values | `'Banti'`, `'Guleria'`, `'banti.guleria@idsil.com'` | `process.env` or `test-data/users.ts` |
| `framework/core/AgentGuard.ts` | 3 | Magic number | `maxRetries = 3` | `const MAX_RETRIES = parseInt(process.env.MAX_RETRIES ?? '3')` |
| `framework/core/BasePage.ts` | 36 | Timeout | `timeout: 10000` (×4) | Named constant `DEFAULT_ELEMENT_TIMEOUT` |
| `playwright.config.ts` | 5,15,16 | Timeouts | `90000`, `60000`, `40000` | `process.env.DEFAULT_TIMEOUT` or named constants |

---

## Good Practices in This Category

- `auth/user.json` and `utils/storageState.json` are listed in `.gitignore` — the intent is correct.
- `integrations/azure/azureClient.ts` and `integrations/jira/jiraClient.ts` correctly load their keys from `process.env` via `dotenv` — this is the pattern to replicate everywhere.
- `tests/signup.spec.ts:15` uses `Date.now()` to generate a unique email — good pattern for avoiding duplicate data.

---

## Recommended Fix Plan (No Code Changes Yet)

1. **Rotate the staging test password** for `banti.guleria@idsil.com` immediately — the current one is in Git history.
2. Run `git rm --cached auth/user.json utils/storageState.json` and commit to stop tracking the token files.
3. Create a `.env.example` file listing every required variable: `TEST_EMAIL`, `TEST_PASSWORD`, `BASE_URL`, `TEST_CARD_NUMBER`, `TEST_CARD_EXPIRY`, `TEST_CARD_CVC`.
4. Create `test-data/users.ts` — load credentials from env; add a typed `TestUser` object with `email`, `password`, `firstName`, `lastName`, `fullName`, `phone`, `postalCode`.
5. Create `test-data/paymentCards.ts` — define `VALID_CARD`, `INVALID_NUMBER_CARD`, `EXPIRED_CARD` typed objects.
6. Create `test-data/constants.ts` — define `PRODUCT_IDS`, `VIEWPORTS`, `DEFAULT_ELEMENT_TIMEOUT`, `MAX_RETRIES`.
7. Replace all 9 credential occurrences in test files with imports from `test-data/users.ts`.
8. Replace card numbers and names in `CheckoutPage.ts` (lines 167, 173, 95) with imports from `test-data/paymentCards.ts` and `test-data/users.ts`.
9. Replace product ID strings in `SubscriptionPage.ts:21` and `tests/products.spec.ts` with `PRODUCT_IDS` constants.
10. Update `playwright.config.ts` to use `process.env.BASE_URL ?? 'https://staging.bluknox.com'`.

---

## Status Checklist

- [x] F-01 — `tests/auth.setup.ts:14` — Replace hardcoded credentials with env vars
- [x] F-02 — `tests/login.spec.ts:15` — Replace hardcoded credentials with env vars
- [x] F-03 — `tests/profile.spec.ts:14` — Replace hardcoded credentials with env vars
- [x] F-04 — `tests/profile-regression.spec.ts:16` — Replace hardcoded credentials with env vars
- [x] F-05 — `tests/profile-negative.spec.ts:13` — Replace hardcoded credentials with env vars
- [x] F-06 — `tests/subscription-regression.spec.ts:18` — Replace hardcoded credentials + full URL
- [x] F-07 — `tests/e2e-subscription.spec.ts:23,28` — Replace hardcoded URL + credentials
- [x] F-08 — `tests/order-summary.spec.ts:16` — Replace hardcoded credentials with env vars
- [x] F-09 — `tests/scratch-inspect.spec.ts:8` — Remove credentials; move/delete file
- [x] F-10 — `auth/user.json:9,17` — Purge JWT tokens; remove from Git tracking
- [x] F-11 — `utils/storageState.json` — Run `git rm --cached`; confirm gitignore enforces exclusion
- [x] F-22 — `pages/CheckoutPage.ts:167` — Replace hardcoded card details with `TEST_CARDS.VALID`
- [x] F-23 — `pages/CheckoutPage.ts:173` — Replace `'Banti Guleria'` with `TEST_USER.fullName`
- [x] F-26 — `pages/SubscriptionPage.ts:21` — Replace `/product/ODQ=` with `PRODUCT_IDS.CLASSIC`
- [x] F-27 — `tests/products.spec.ts:17,29,41,53,65,101` — Replace product ID strings with constants
- [x] F-34 — `tests/profile-regression.spec.ts:23-25` — Load expected profile values from test-data
- [x] F-HV-A — `tests/checkout-negative.spec.ts:28,43,59` — Replace card literals with `TEST_CARDS.*`
- [x] F-HV-B — `tests/checkout-negative.spec.ts:29,44` — Replace `'Banti Guleria'` with constant
- [x] F-HV-C — `pages/CheckoutPage.ts:95` — Replace postal code `'110001'` with `TEST_USER.postalCode`
- [x] F-HV-D — `tests/book-demo.spec.ts:26,93` — Replace phone numbers with `TEST_USER.phone`
- [x] F-HV-E — `tests/signup.spec.ts:17-22,37-43` — Move registration data to `test-data/signup.ts`
- [x] F-HV-F — `tests/e2e-subscription.spec.ts:13` — Move viewport to `VIEWPORTS` constant
- [x] F-HV-G — `framework/core/AgentGuard.ts:3` — Replace `maxRetries = 3` with named constant from env
- [x] F-HV-H — `framework/core/BasePage.ts:36` — Replace `timeout: 10000` occurrences with `DEFAULT_ELEMENT_TIMEOUT`
- [x] F-HV-I — `playwright.config.ts:5,15,16` — Replace timeout literals with env vars or named constants
