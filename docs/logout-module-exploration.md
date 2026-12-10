# BluKnox — Logout Module Live Exploration

**Date:** 2026-12-04  
**Explorer:** Playwright DOM, Storage & Session Guard Exploration (`https://staging.bluknox.com/profile` & header `.ant-dropdown-trigger`)  
**Isolation Strategy:** Fresh disposable test users created via `/signup` (`SignupPage.registerNewUser()`) — avoids invalidating `utils/storageState.json` or shared credentials  
**Scope:** Sidebar `Logout` Item & Header Avatar Dropdown `Logout`

---

## 1. Entry Points & DOM Structure

1. **Left Profile Sidebar (`aside`):**
   * Element: `<li class="ant-menu-item ant-menu-item-only-child" role="menuitem">` → `<span class="ant-menu-title-content">` → `<span class="text-base cursor-pointer">` → `<span>Logout</span>`
   * Clicking the inner `<span class="text-base cursor-pointer">` (`aside` → `getByText('Logout', { exact: true })`) logs the user out immediately with **zero** confirmation dialog and **zero** toast notice.
2. **Top-Right Header Avatar Dropdown:**
   * Trigger: `.ant-dropdown-trigger` in `<header>`
   * Dropdown items (`.ant-dropdown:not(.ant-dropdown-hidden)`): **`Logout`** and **`View Profile`**.

---

## 2. Session Clearing, Redirect & Route Guards Observed

* **`localStorage` Keys Before Logout:**
  * Contains `Intellix:access` and `Intellix:refresh` tokens.
* **Immediately After Logout:**
  * `Intellix:access` and `Intellix:refresh` are cleared from `localStorage`.
  * Browser redirects to `/` (`https://staging.bluknox.com/`).
  * Global header switches from authenticated controls (`bell`, avatar) to unauthenticated `Log in`, `Sign Up`, and `Start Free Trial`.
* **Post-Logout Security & Back-Button Guards:**
  * `page.goBack()` immediately redirects back to **`/login`** (cannot re-enter `/profile`).
  * Visiting protected routes **`/profile`**, **`/orders`**, **`/billing`**, or **`/change-password`** after logout redirects cleanly to **`/login`**.
* **Re-Login After Logout:**
  * Signing back in with the same email & password restores a clean authenticated session.

---

## 3. Confirmed Issues Discovered Live

1. **`BUG-LOGOUT-01` — Sidebar `Logout` Click Handler Bound Only to Inner `<span>` (Not Full `menuitem` Row):**
   * Clicking the outer `<li role="menuitem">` row center / padding triggers **no** logout (`Intellix:access` & `Intellix:refresh` stay in `localStorage`, URL remains `/profile`). Only clicking directly on the inner `<span>Logout</span>` text/icon works.
2. **`BUG-LOGOUT-02` — Client-Only Logout Does Not Invalidate Active JWT Server-Side:**
   * Logout executes purely client-side (`localStorage` clear) with **zero** `/api/auth/logout/` API call. Replaying the previously captured `Intellix:access` `Bearer` token against `GET /api/auth/profile/` after logout still returns HTTP **`200`** until natural token expiration.

---

## 4. Suggested Playwright Locators

```typescript
const sidebarLogoutMenuItem = page.locator('aside').getByRole('menuitem', { name: /Logout/i });
const sidebarLogoutLabel    = page.locator('aside').getByText('Logout', { exact: true });
const headerAvatarDropdown  = page.locator('.ant-dropdown-trigger').first();
const visibleDropdownMenu   = page.locator('.ant-dropdown:not(.ant-dropdown-hidden)');
const headerLogoutOption    = visibleDropdownMenu.getByText('Logout', { exact: true }).first();
const loginHeaderLink       = page.getByRole('link', { name: /Log in/i }).or(page.getByRole('button', { name: /Log in/i })).first();
```
