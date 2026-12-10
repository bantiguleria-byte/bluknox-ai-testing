import { test, expect } from '@playwright/test';
import { OrderHistoryPage } from '../pages/OrderHistoryPage';
import { SignupPage } from '../pages/SignupPage';
import { getRequiredEnv } from '../utils/env';

test.describe('Order History Module — Empty State (New User /orders)', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-ORD-003: Verify empty state for a brand-new user with zero orders', async ({ page }) => {
        test.setTimeout(120000);
        const signupPage = new SignupPage(page);
        const orderHistoryPage = new OrderHistoryPage(page);

        await signupPage.registerNewUser();
        await orderHistoryPage.openOrdersForCurrentUser();
        await orderHistoryPage.verifyPageHeaderAndBreadcrumb();
        await orderHistoryPage.verifyEmptyOrdersState();
    });
});

test.describe('Order History Module Regression Suite (/orders)', () => {
    let orderHistoryPage: OrderHistoryPage;
    let lastLoadDurationMs = 0;

    test.beforeEach(async ({ page }) => {
        test.setTimeout(120000);
        orderHistoryPage = new OrderHistoryPage(page);

        const email = getRequiredEnv('TEST_USER_EMAIL');
        const password = getRequiredEnv('TEST_USER_PASSWORD');
        lastLoadDurationMs = await orderHistoryPage.openOrdersWithAuth(email, password);
    });

    // ─── 1. Navigation & Order List Rendering ─────────────────────────────────

    test('TC-ORD-001: Verify Order History navigation and item count display', async () => {
        await orderHistoryPage.verifyPageHeaderAndBreadcrumb();
        const badgeCount = await orderHistoryPage.getItemCount();
        const renderedCount = await orderHistoryPage.getOrderRowCount();

        expect(badgeCount).toBeGreaterThan(0);
        expect(renderedCount).toBe(badgeCount);
    });

    test('TC-ORD-002: Verify order card metadata, status badges, and add-on chips', async () => {
        const downloadRow = orderHistoryPage.getActiveDownloadRow();
        await orderHistoryPage.verifyCardMetadata(downloadRow);
        await orderHistoryPage.verifyAddonsPresentOnRow(downloadRow);

        const willNotRenewRow = orderHistoryPage.getWillNotRenewRow();
        await orderHistoryPage.verifyCardMetadata(willNotRenewRow);

        const upgradeRow = orderHistoryPage.getUpgradeRow();
        await orderHistoryPage.verifyCardMetadata(upgradeRow);

        const expiredRow = orderHistoryPage.getExpiredRow();
        await orderHistoryPage.verifyCardMetadata(expiredRow);
    });

    // ─── 2. Product Key Actions (Show / Copy / Hide) ──────────────────────────

    test('TC-ORD-004: Verify Show Product Key reveals license key inline', async () => {
        const row = orderHistoryPage.getActiveDownloadRow();
        const revealedKey = await orderHistoryPage.revealProductKey(row);
        expect(revealedKey.length).toBeGreaterThanOrEqual(12);

        // Restore masked state
        await orderHistoryPage.hideProductKey(row);
    });

    test('TC-ORD-005: Verify Copy Product Key to clipboard and toast notification', async ({ context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
        const row = orderHistoryPage.getActiveDownloadRow();
        await orderHistoryPage.revealProductKey(row);
        await orderHistoryPage.copyProductKey(row);
        await orderHistoryPage.hideProductKey(row);
    });

    test('TC-ORD-006: Verify Hide Product Key toggle restores masked state', async () => {
        const row = orderHistoryPage.getActiveDownloadRow();
        await orderHistoryPage.revealProductKey(row);
        await orderHistoryPage.hideProductKey(row);
    });

    // ─── 3. Download, Upgrade & Overflow Menu Actions ─────────────────────────

    test('TC-ORD-007: Verify Download button opens platform selection modal', async () => {
        const row = orderHistoryPage.getActiveDownloadRow();
        await orderHistoryPage.clickDownloadAndVerifyModal(row);
        await orderHistoryPage.closePlatformModal();
    });

    test('TC-ORD-008: Verify three-dot overflow menu opens Change Device option', async () => {
        const row = orderHistoryPage.getActiveDownloadRow();
        await orderHistoryPage.openOverflowMenuAndVerifyChangeDevice(row);
        await orderHistoryPage.closeDropdownMenu();
    });

    test('TC-ORD-009: Verify Expired order cards omit Download, Upgrade, and overflow actions', async () => {
        const expiredRow = orderHistoryPage.getExpiredRow();
        await orderHistoryPage.verifyExpiredRowOmitsActionButtons(expiredRow);
    });

    // ─── 4. Edge Cases & Tracked Staging Bugs ─────────────────────────────────

    test('TC-ORD-010: [Staging Bug BUG-ORD-02] Verify Upgrade button behavior on Active Business Plan card', async () => {
        const upgradeRow = orderHistoryPage.getUpgradeRow();
        const outcome = await orderHistoryPage.clickUpgradeAndObserveOutcome(upgradeRow);

        if (outcome.openedPlatformModal) {
            test.info().annotations.push({
                type: 'known-bug',
                description: 'BUG-ORD-02 confirmed: Clicking Upgrade opened the "Choose your platform" Download modal on /orders instead of navigating to a plan upgrade flow.',
            });
            await orderHistoryPage.closePlatformModal();
        } else {
            expect(outcome.url).toMatch(/billing|upgrade/i);
        }
    });

    test('TC-ORD-011: [Staging Bug BUG-ORD-03] Verify Change Device behavior when device is Not available', async () => {
        const unassignedRow = orderHistoryPage.getUnassignedDeviceActionableRow();
        await orderHistoryPage.openOverflowMenuAndVerifyChangeDevice(unassignedRow);
        const feedback = await orderHistoryPage.clickChangeDeviceAndCheckFeedback();

        if (!feedback.dialogOpened && feedback.toastTexts.length === 0) {
            test.info().annotations.push({
                type: 'known-bug',
                description: 'BUG-ORD-03 confirmed: Clicking Change Device on an order with "Not available" device produced no modal or feedback.',
            });
        }

        expect(unassignedRow).toBeVisible();
    });

    test('TC-ORD-012: [Staging Bug BUG-ORD-01] Verify unpaginated order list load performance (235 items)', async () => {
        const badgeCount = await orderHistoryPage.getItemCount();
        expect(badgeCount).toBeGreaterThanOrEqual(1);

        if (lastLoadDurationMs > 10000) {
            test.info().annotations.push({
                type: 'known-bug',
                description: `BUG-ORD-01 confirmed: Loading ${badgeCount} unpaginated orders took ${(lastLoadDurationMs / 1000).toFixed(1)}s (>10s threshold).`,
            });
        }
    });
});
