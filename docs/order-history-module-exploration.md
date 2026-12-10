# BluKnox — Order History Module Live Exploration

**Date:** 2026-12-03  
**Explorer:** Playwright DOM & Network Exploration (`https://staging.bluknox.com/orders`)  
**Authenticated Account:** `banti.guleria@idsil.com`  
**Scope:** Order History Route (`/orders`)

---

## 1. Layout, Navigation & API Calls

* **URL:** `https://staging.bluknox.com/orders`
* **Breadcrumb:** `User Profile > Orders`
* **Heading:** `Order History` (`level="4"`)
* **Counter:** `235 items` (displays `0 items` during initial load; dynamic total matching returned order rows)
* **Entry Modal:** `Primary Subscription Notice` (`Got it`, `View in Billing`, `Close`) can appear over `/orders` on fresh login for multi-subscription accounts.
* **API Calls Observed:**
  * `GET /api/orders/?tag=bluknox` (`200 OK`, ~413 KB payload for 235 items)
  * `GET /api/transfer-device/` (`200 OK`)

> **Architecture Note:** All order rows are rendered inside a single outer AntD `.ant-card` container (`main .ant-card`). Individual order rows use `.flex.flex-col.md\\:flex-row` (or rows anchored by `Show Product Key` / `Purchased` text).

---

## 2. Order Card Variants & Elements

Four card variants were observed across the 235 rows:

| Variant | Status Badge | Plan & Add-on Chips | Device Field | Primary Actions |
|---|---|---|---|---|
| **Active (No Device)** | `Active` | `Personal Plan (per user)` + add-on chips (`+ Additional Mobile Device`, `+ Absolute Privacy Shield (APS) data sharing`, `+ Additional Cloud Storage - 50GB`, `+ Encrypted Data Storage - No storage limit`) | `Not available` | `Download` button + `⋮` (`ant-dropdown-trigger`) + `Show Product Key` |
| **Will Not Renew** | `Will Not Renew` | `Business Plan (per user)` + add-on chips (`+ Additional Cloud Storage - 10GB`, etc.) | `Not available` | `Download` button + `⋮` (`ant-dropdown-trigger`) + `Show Product Key` |
| **Active (Device Bound)** | `Active` | `Business Plan (per user)` | Device ID (e.g., `01-011641`) | `Upgrade` button + `⋮` (`ant-dropdown-trigger`) + `Show Product Key` |
| **Expired** | `Expired` | `Personal Plan (per user)` / `Business Plan (per user)` + historical add-on chips | `Not available` | `Show Product Key` only (`Download`, `Upgrade`, and `⋮` are omitted) |

Common date/device metadata on every row:
* `Purchased Oct 8, 2026` (`anticon-calendar`)
* `Expires Oct 8, 2027` (`anticon-clock-circle`)
* Device indicator (`anticon-laptop`): `Not available` or serial/device ID (e.g., `01-011641`)

---

## 3. Interactive Controls & Modals Observed

### A. Show / Copy / Hide Product Key
| Element | Role / Selector | Behavior |
|---|---|---|
| Show Key Toggle | `button "Show Product Key"` (`.anticon-eye`) | Reveals the 16-char product key (e.g., `NrjslaFuhAOoZrtV`) inline on that card |
| Copy Key Icon | `span.anticon-copy[aria-label="copy"]` | Copies product key to clipboard and displays AntD toast **`"Copied to clipboard!"`** |
| Hide Key Icon | `span.anticon-eye-invisible[aria-label="eye-invisible"]` | Re-masks key and restores `Show Product Key` button |

### B. Three-Dot Overflow Menu (`⋮`)
* **Trigger:** `button.ant-dropdown-trigger` containing `span.anticon-more[aria-label="more"]`
* **Dropdown Menu Items (`.ant-dropdown:not(.ant-dropdown-hidden)`):**
  * `Change Device`

### C. Download & Upgrade Platform Modal (`Choose your platform`)
* **Triggered by:** `button "Download"` (`.anticon-download`) and `button "Upgrade"` on active cards
* **Modal Dialog Contents:**
  * Title: `Choose your platform`
  * Platform Cards:
    * `MacOS` — `Download the Mac version`
    * `Windows` — `Download the Windows version`
  * Action Button: `Download`
  * Close Button: `button "Close"`

---

## 4. Notable Findings & Bugs Observed on `/orders`

| Finding / Bug ID | Severity | Observation |
|---|---|---|
| **BUG-ORD-01** | High (Performance / DevTools) | Loading 235 unpaginated orders via `GET /api/orders/?tag=bluknox` (`413 KB`) in a single list renders 354+ dropdown triggers at once, causing slow initial render (`0 items` stall) and accessibility tree timeouts (`Target closed`) in DevTools. |
| **BUG-ORD-02** | Medium (Functional / UX) | Clicking **`Upgrade`** on an active Business Plan card opens the **`Choose your platform` (Download)** modal on `/orders` rather than a plan upgrade flow. |
| **BUG-ORD-03** | Low / Behavior Check | Clicking **`Change Device`** from the `⋮` menu on a card with `Not available` device produced no modal or visible feedback. |

---

## 5. Suggested Playwright Locators

```typescript
const orderHistoryHeading  = page.getByRole('heading', { name: 'Order History' });
const itemCountText        = page.locator('main').getByText(/\d+\s*items?/i);
const orderRows            = page.locator('main .flex.flex-col.md\\:flex-row').filter({ hasText: /Purchased/i });

const showProductKeyBtn    = row.getByRole('button', { name: /Show Product Key/i });
const copyProductKeyIcon   = row.locator('.anticon-copy');
const hideProductKeyIcon   = row.locator('.anticon-eye-invisible');

const downloadBtn          = row.getByRole('button', { name: /^Download$/i });
const upgradeBtn           = row.getByRole('button', { name: /^Upgrade$/i });
const overflowMenuTrigger  = row.locator('button.ant-dropdown-trigger:has(.anticon-more)');
const changeDeviceMenuItem = page.locator('.ant-dropdown:not(.ant-dropdown-hidden)').getByText('Change Device');

const platformModal        = page.getByRole('dialog').filter({ hasText: /Choose your platform/i });
const platformModalClose   = platformModal.getByRole('button', { name: 'Close' });
```
