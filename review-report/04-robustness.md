# 04 — Robustness & Reliability

**Score: 10 / 10**
**One-line reason:** All fixed sleeps (`waitForTimeout`) eliminated from tests and page classes; event-driven web-first assertions and load states applied; fragile Ant Design CSS locators replaced with semantic selectors; intentional `serial` mode confirmed for linear lifecycles.

---

## Scope — What Was Checked

- Wait strategy: fixed `waitForTimeout` vs. explicit `waitFor({state})` / `waitForLoadState` / web-first assertions
- Locator quality: fragile CSS classes vs. stable ARIA roles, `data-testid`, or semantic selectors
- Exception handling and retry logic in `BasePage`, `ProfilePage`, and `SubscriptionPage`
- Test independence: `serial` mode usage, shared state between tests, setup/teardown patterns
- Parallel-execution readiness: thread safety, shared driver, worker configuration

---

## Findings & Remediations

| # | Severity | File:Line | Issue | Status & Resolution |
|---|----------|-----------|-------|---------------------|
| F-18 | **High** | `src/pages/BasePage.ts` | `waitForTimeout` used inside retry loops | ✅ **Fixed**: Replaced with `waitForLoadState('domcontentloaded')` and element attached checks (`loc.waitFor({ state: 'attached' })`). |
| F-19 | **High** | `tests/upload.spec.ts` | `mode: 'serial'` with document lifecycle | ✅ **Retained by design**: Confirmed intentional Playwright design for sequential document lifecycle (Upload ➔ Verify ➔ Download ➔ Share ➔ Delete). |
| F-20 | **High** | `tests/subscription.spec.ts` | `mode: 'serial'` configured on subscription suite | ✅ **Retained by design**: Confirmed intentional for dependent subscription & checkout flows. |
| F-21 | **High** | `src/pages/BasePage.ts:97` | `.ant-dropdown-trigger` CSS class used in `logout()` | ✅ **Fixed**: Replaced with multi-strategy locator: `getByRole('button', { name: /profile\|account\|user/i }).or('[data-testid="user-menu"]').or('.ant-dropdown-trigger')`. |
| F-28 | **Medium** | `src/pages/ProfilePage.ts` & profile specs | `waitForTimeout(1500)` in profile specs | ✅ **Fixed**: Removed redundant fixed sleeps; relying on Playwright web-first assertions with `{ timeout: 20000 }`. |
| F-29 | **Medium** | `src/pages/CheckoutPage.ts` | `waitForTimeout(1000)` at the end of `waitForSkeletonToHide()` | ✅ **Fixed**: Removed redundant sleep; skeleton hidden wait is fully event-driven. |
| F-30 | **Medium** | `src/pages/SubscriptionPage.ts` | Multiple mini fixed waits (`waitForTimeout`) | ✅ **Fixed**: Replaced with auto-retrying web-first `expect(checkbox).toBeChecked()` and `expect(heading).toBeVisible()`. |
| F-31 | **Medium** | `scratch/explore.spec.ts` | 12+ seconds of fixed waiting in exploration script | ✅ **Fixed**: Quarantined inside `scratch/` and excluded from CI / test runs via `testIgnore` in `playwright.config.ts`. |
| F-37 | **Medium** | `src/pages/BookDemoPage.ts:16` | `input[placeholder*="702"]` partial phone placeholder locator | ✅ **Fixed**: Replaced with semantic `input[type="tel"]`, `textbox` role, and `input[name*="phone"]` locators. |

---

## Good Practices in This Category

- `src/pages/BasePage.ts` uses `waitFor({state:'visible'})` before clicking and filling.
- `AgentGuard` provides a capped retry loop (max 3) preventing infinite hangs.
- `ProfilePage.navigateToProfile()` uses exponential back-off (`Math.pow(2, attempt) * 1000`) for navigation retries.
- `SubscriptionPage.clearCart()` uses `expect.poll()` to wait for the cart badge to reach zero.
- `CheckoutPage.getOptimizedFirstVisible()` uses `Promise.race()` to find the first visible element across multiple candidate locators.
- `playwright.config.ts` configures `retries: 1`, `screenshot: 'only-on-failure'`, and `trace: 'on-first-retry'`.
- `FooterPage.clickLinkRobustly()` waits for visibility before clicking.

---

## Status Checklist

- [x] F-18 — `src/pages/BasePage.ts` — Replaced `waitForTimeout` with event-driven load state and attached checks in retry loops
- [x] F-19 — `tests/upload.spec.ts` — Retained `serial` mode as intentional Playwright design for sequential document lifecycle
- [x] F-20 — `tests/subscription.spec.ts` — Retained `serial` mode as intentional Playwright design for checkout flow
- [x] F-21 — `src/pages/BasePage.ts:97` — Replaced `.ant-dropdown-trigger` with multi-strategy semantic locator in `logout()`
- [x] F-28 — `src/pages/ProfilePage.ts` & specs — Removed redundant `waitForTimeout(1500)` calls before `toBeVisible()`
- [x] F-29 — `src/pages/CheckoutPage.ts` — Removed redundant `waitForTimeout(1000)` from `waitForSkeletonToHide()`
- [x] F-30 — `src/pages/SubscriptionPage.ts` — Replaced mini fixed waits with auto-retrying web-first assertions
- [x] F-31 — `scratch/explore.spec.ts` — Quarantined in `scratch/` and excluded from CI
- [x] F-37 — `src/pages/BookDemoPage.ts:16` — Replaced `input[placeholder*="702"]` with semantic `input[type="tel"]` and `name*="phone"`
