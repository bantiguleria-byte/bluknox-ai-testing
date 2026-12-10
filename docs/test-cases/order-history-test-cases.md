# Manual Test Cases: Order History Module

**Route:** `/orders` (`https://staging.bluknox.com/orders`)  
**Reference Exploration:** [order-history-module-exploration.md](../order-history-module-exploration.md)

---

# 1. Navigation & Order List Rendering

## TC-ORD-001: Verify Order History Navigation and Item Count Display
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is logged in with existing orders and any Primary Subscription Notice modal is dismissed.
- **Steps**:
    1. Click **Order History** in the left Profile sidebar (or navigate to `https://staging.bluknox.com/orders`).
    2. Wait for `GET /api/orders/?tag=bluknox` and `GET /api/transfer-device/` to finish loading.
    3. Verify breadcrumb `User Profile > Orders`, heading `Order History`, and the item counter (`N items`, e.g., `235 items`).
- **Expected Result**: Page loads cleanly, heading and breadcrumb display accurately, and the counter text matches the total number of rendered order cards.

## TC-ORD-002: Verify Order Card Metadata, Status Badges, and Add-on Chips
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/orders` with order cards rendered.
- **Steps**:
    1. Inspect active (`Active`), non-renewing (`Will Not Renew`), and expired (`Expired`) order cards.
    2. Verify each card displays Product Title (`BluKnox Classic`), Plan tag (`Personal Plan (per user)` or `Business Plan (per user)`), any attached Add-on chips (`+ Additional Mobile Device`, `+ Absolute Privacy Shield (APS) data sharing`, `+ Additional Cloud Storage - 50GB`, etc.), `Purchased <Date>`, `Expires <Date>`, and Device label (`Not available` or serial ID like `01-011641`).
- **Expected Result**: All metadata fields, status badges, and add-on badges render accurately without truncation or overlap.

## TC-ORD-003: Verify Empty State for a Brand-New User with Zero Orders
- **Priority**: Medium
- **Type**: Edge
- **Pre-conditions**: Register and authenticate as a brand-new user via `/signup`.
- **Steps**:
    1. Navigate to `https://staging.bluknox.com/orders`.
    2. Observe the item counter and main container once `/api/orders/` resolves.
- **Expected Result**: Counter displays `0 items`, no order cards appear, and an empty state (or clean empty container) renders without errors.

---

# 2. Product Key Actions (Show / Copy / Hide)

## TC-ORD-004: Verify Show Product Key Reveals License Key Inline
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/orders` with at least one order card showing `Show Product Key`.
- **Steps**:
    1. Click **Show Product Key** on an order card.
    2. Inspect the revealed license key area on that card.
- **Expected Result**: The masked `Show Product Key` button toggles to reveal the 16-character alphanumeric product key alongside a green **Copy** icon and an **eye-invisible (Hide)** icon; neighboring cards remain collapsed.

## TC-ORD-005: Verify Copy Product Key to Clipboard and Toast Notification
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: Product key is revealed on an order card (`TC-ORD-004`).
- **Steps**:
    1. Click the **Copy** icon (`.anticon-copy`) beside the revealed product key.
    2. Observe feedback notification (and optionally verify clipboard content).
- **Expected Result**: Toast message `"Copied to clipboard!"` appears and the exact product key string is copied to the clipboard.

## TC-ORD-006: Verify Hide Product Key Toggle Restores Masked State
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: Product key is revealed on an order card (`TC-ORD-004`).
- **Steps**:
    1. Click the **Hide** (`eye-invisible`) icon beside the revealed product key.
- **Expected Result**: The product key disappears from view and the `Show Product Key` button returns.

---

# 3. Download, Upgrade & Overflow Menu (`⋮`) Actions

## TC-ORD-007: Verify Download Button Opens Platform Selection Modal
- **Priority**: High
- **Type**: Positive
- **Pre-conditions**: User is on `/orders` viewing an `Active` or `Will Not Renew` card with a **Download** button.
- **Steps**:
    1. Click the orange **Download** button on the card.
    2. Inspect the opened modal dialog.
    3. Click **Close (`X`)** to dismiss the modal.
- **Expected Result**: The `Choose your platform` modal opens displaying `MacOS` (`Download the Mac version`), `Windows` (`Download the Windows version`), and a `Download` button, and closes cleanly on clicking `X`.

## TC-ORD-008: Verify Three-Dot Overflow Menu (`⋮`) Opens Change Device Option
- **Priority**: Medium
- **Type**: Positive
- **Pre-conditions**: User is on `/orders` viewing an `Active` or `Will Not Renew` card.
- **Steps**:
    1. Click the **`⋮` (`more`)** button beside `Download` / `Upgrade`.
    2. Verify the dropdown menu opens displaying `Change Device`.
    3. Press `Escape` or click outside to close the menu cleanly.
- **Expected Result**: Overflow dropdown renders `Change Device` without UI clipping or errors.

## TC-ORD-009: Verify Expired Order Cards Omit Action Buttons
- **Priority**: Medium
- **Type**: Negative / State Guard
- **Pre-conditions**: User is on `/orders` with at least one `Expired` order card.
- **Steps**:
    1. Locate an order card labeled `Expired`.
    2. Verify interactive controls present on that card.
- **Expected Result**: `Download`, `Upgrade`, and `⋮` overflow actions are NOT shown on expired cards (only `Show Product Key` remains accessible).

---

# 4. Edge Cases & Tracked Staging Bugs

## TC-ORD-010: [Staging Bug BUG-ORD-02] Verify Upgrade Button Behavior on Active Business Plan Card
- **Priority**: Medium
- **Type**: Edge / Staging Bug (`BUG-ORD-02`)
- **Pre-conditions**: User is on `/orders` viewing an active card displaying an **Upgrade** button (e.g., card with bound device `01-011641`).
- **Steps**:
    1. Click the orange **Upgrade** button on the card.
    2. Observe the resulting navigation or modal.
- **Expected Result**: Clicking `Upgrade` should open a plan upgrade flow or redirect to `/billing`. *(Known Staging Bug `BUG-ORD-02`: currently opens the `Choose your platform` download modal instead.)*

## TC-ORD-011: [Staging Bug BUG-ORD-03] Verify Change Device Behavior When Device Is "Not available"
- **Priority**: Low
- **Type**: Edge / Staging Bug (`BUG-ORD-03`)
- **Pre-conditions**: User is on `/orders` viewing a card where device displays `Not available`.
- **Steps**:
    1. Open the `⋮` overflow menu on that card.
    2. Click **Change Device**.
- **Expected Result**: Either `Change Device` should be disabled/hidden when no device is assigned, or an informational modal/message should explain no device is bound. *(Known Staging Bug `BUG-ORD-03`: clicking `Change Device` produces no modal or visible feedback.)*

## TC-ORD-012: [Staging Bug BUG-ORD-01] Verify Unpaginated Order List Load Performance (`235 items`)
- **Priority**: High
- **Type**: Edge / Performance (`BUG-ORD-01`)
- **Pre-conditions**: Account has 200+ orders (`banti.guleria@idsil.com`).
- **Steps**:
    1. Navigate to `/orders` and monitor `GET /api/orders/?tag=bluknox` (`413 KB`) until cards finish rendering.
- **Expected Result**: Page renders within a reasonable time (<10s) without freezing the browser tab or timing out accessibility tree inspection (ideally via server/client pagination).
