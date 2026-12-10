import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class OrderHistoryPage extends BasePage {
    private readonly breadcrumbNav: Locator;
    private readonly heading: Locator;
    private readonly itemCountBadge: Locator;
    private readonly orderRows: Locator;
    private readonly primarySubModal: Locator;
    private readonly primarySubGotItButton: Locator;
    private readonly primarySubCloseButton: Locator;
    private readonly platformModal: Locator;
    private readonly platformModalCloseButton: Locator;
    private readonly visibleDropdown: Locator;
    private readonly toastMessage: Locator;

    constructor(page: Page) {
        super(page);

        const main = page.locator('main');
        this.breadcrumbNav = main.getByRole('navigation').first();
        this.heading = main.getByRole('heading', { name: 'Order History' });
        this.itemCountBadge = main.getByText(/\d+\s*items?/i).first();
        this.orderRows = main
            .locator('.flex.flex-col.md\\:flex-row')
            .filter({ hasText: /Purchased/i })
            .filter({ has: page.locator('.anticon-calendar') });

        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });
        this.primarySubCloseButton = this.primarySubModal.getByRole('button', { name: 'Close' });

        this.platformModal = page.getByRole('dialog').filter({ hasText: /Choose your platform/i });
        this.platformModalCloseButton = this.platformModal.getByRole('button', { name: 'Close' });
        this.visibleDropdown = page.locator('.ant-dropdown:not(.ant-dropdown-hidden)');
        this.toastMessage = page.locator('.ant-message-notice-content, .ant-notification-notice-message');
    }

    private async clearBrowserCacheSafely() {
        try {
            const cdp = await this.page.context().newCDPSession(this.page);
            await cdp.send('Network.clearBrowserCache');
            await cdp.detach();
        } catch {
            // Non-Chromium fallback
        }
    }

    /** Dismisses the Primary Subscription Notice modal if it appears over `/orders`. */
    async dismissPrimarySubscriptionModal() {
        if (await this.primarySubModal.isVisible().catch(() => false)) {
            if (await this.primarySubGotItButton.isVisible().catch(() => false)) {
                await this.primarySubGotItButton.click();
            } else if (await this.primarySubCloseButton.isVisible().catch(() => false)) {
                await this.primarySubCloseButton.click();
            }
            await expect(this.primarySubModal).toBeHidden({ timeout: 10000 });
        }
    }

    /** Opens `/orders` with existing credentials (handling login redirect and cache recovery) and returns load time in ms. */
    async openOrdersWithAuth(email: string, password: string): Promise<number> {
        const emailField = this.page.getByPlaceholder('Email');
        const settledTarget = this.heading.or(this.primarySubModal).or(emailField).first();

        const startTime = Date.now();
        for (let attempt = 0; attempt < 3; attempt++) {
            if (attempt > 0) {
                await this.clearBrowserCacheSafely();
                await this.navigateTo(`/orders?cb=${Date.now()}`, 'domcontentloaded');
            } else {
                await this.navigateTo('/orders', 'domcontentloaded');
            }

            const settled = await settledTarget
                .waitFor({ state: 'visible', timeout: 20000 })
                .then(() => true)
                .catch(() => false);
            if (settled) break;
        }

        await settledTarget.waitFor({ state: 'visible', timeout: 25000 });

        if (this.page.url().includes('/login') || (await emailField.isVisible().catch(() => false))) {
            await emailField.fill(email);
            await this.page.getByPlaceholder('Password').fill(password);
            await this.page.getByRole('button', { name: 'Sign in' }).click();
            await this.heading
                .or(this.primarySubModal)
                .or(this.page.locator('.ant-avatar, .ant-dropdown-trigger'))
                .first()
                .waitFor({ state: 'visible', timeout: 60000 });

            if (!this.page.url().includes('/orders')) {
                await this.navigateTo('/orders', 'domcontentloaded');
            }
        }

        await this.waitForOrdersReady();
        return Date.now() - startTime;
    }

    /** Navigates directly to `/orders` for an already authenticated session (e.g. newly registered user). */
    async openOrdersForCurrentUser() {
        await this.navigateTo('/orders', 'domcontentloaded');
        for (let attempt = 0; attempt < 2; attempt++) {
            const ready = await this.heading
                .waitFor({ state: 'visible', timeout: 15000 })
                .then(() => true)
                .catch(() => false);
            if (ready) break;
            await this.clearBrowserCacheSafely();
            await this.navigateTo(`/orders?cb=${Date.now()}`, 'domcontentloaded');
        }
        await this.waitForOrdersReady(true);
    }

    /** Waits for Order History heading, item counter, and rows (unless empty `0 items`) to render. */
    async waitForOrdersReady(allowEmpty = false) {
        await expect(this.heading).toBeVisible({ timeout: 30000 });
        await this.dismissPrimarySubscriptionModal();
        await expect(this.itemCountBadge).toBeVisible({ timeout: 30000 });

        if (allowEmpty) {
            await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
            await this.dismissPrimarySubscriptionModal();
            return;
        }

        // Wait up to 60s for unpaginated 235-card payload to render
        await this.orderRows.first().waitFor({ state: 'visible', timeout: 60000 });
        await this.dismissPrimarySubscriptionModal();
    }

    /** Verifies breadcrumb (`User Profile > Orders`) and `Order History` heading. */
    async verifyPageHeaderAndBreadcrumb() {
        await expect(this.heading).toBeVisible();
        await expect(this.breadcrumbNav).toContainText(/User Profile/i);
        await expect(this.breadcrumbNav).toContainText(/Orders/i);
        await expect(this.itemCountBadge).toBeVisible();
    }

    /** Parses the numeric item count from the `N items` badge. */
    async getItemCount(): Promise<number> {
        const text = (await this.itemCountBadge.textContent()) || '';
        const match = text.match(/(\d+)\s*items?/i);
        return match ? parseInt(match[1], 10) : -1;
    }

    /** Returns the number of rendered order rows inside `main`. */
    async getOrderRowCount(): Promise<number> {
        return await this.orderRows.count();
    }

    /** Returns the first order row matching an `Active` or `Will Not Renew` status with Download action. */
    getActiveDownloadRow(): Locator {
        return this.orderRows
            .filter({ has: this.page.getByRole('button', { name: /\bDownload\b/i }) })
            .first();
    }

    /** Returns the first `Will Not Renew` order row. */
    getWillNotRenewRow(): Locator {
        return this.orderRows.filter({ hasText: /Will Not Renew/i }).first();
    }

    /** Returns the first `Active` order row with an `Upgrade` button. */
    getUpgradeRow(): Locator {
        return this.orderRows
            .filter({ has: this.page.getByRole('button', { name: /\bUpgrade\b/i }) })
            .first();
    }

    /** Returns the first `Expired` order row. */
    getExpiredRow(): Locator {
        return this.orderRows.filter({ has: this.page.getByText('Expired', { exact: true }) }).first();
    }

    /** Returns the first order row whose device status reads `Not available`. */
    getUnassignedDeviceActionableRow(): Locator {
        return this.orderRows
            .filter({ hasText: /Not available/i })
            .filter({ has: this.page.locator('button.ant-dropdown-trigger:has(.anticon-more)') })
            .first();
    }

    /** Verifies common product, plan, dates, and device metadata inside a card row. */
    async verifyCardMetadata(row: Locator) {
        await expect(row).toBeVisible({ timeout: 15000 });
        await expect(row).toContainText(/BluKnox/i);
        await expect(row).toContainText(/Personal Plan|Business Plan/i);
        await expect(row).toContainText(/Purchased\s+[A-Z][a-z]{2}\s+\d+,\s+\d{4}/i);
        await expect(row).toContainText(/Expires\s+[A-Z][a-z]{2}\s+\d+,\s+\d{4}/i);
        await expect(row).toContainText(/Not available|\d{2}-\d+/i);
    }

    /** Verifies add-on chips render inside a row that carries add-ons. */
    async verifyAddonsPresentOnRow(row: Locator) {
        await expect(row).toContainText(/\+\s*(Additional|Absolute Privacy|Encrypted Data)/i);
    }

    /** Clicks `Show Product Key` on the given row and returns the revealed license key string. */
    async revealProductKey(row: Locator): Promise<string> {
        await this.dismissPrimarySubscriptionModal();
        const showBtn = row.getByRole('button', { name: /Show Product Key/i });
        await expect(showBtn).toBeVisible({ timeout: 10000 });
        await showBtn.click();

        const copyIcon = row.locator('.anticon-copy');
        const hideIcon = row.locator('.anticon-eye-invisible');
        await expect(copyIcon).toBeVisible({ timeout: 10000 });
        await expect(hideIcon).toBeVisible({ timeout: 10000 });

        const text = (await row.innerText()) || '';
        const keyMatch = text.match(/\b[A-Za-z0-9]{12,32}\b(?=\s*$)/m) || text.match(/\b[A-Za-z0-9]{16}\b/);
        return keyMatch ? keyMatch[0] : '';
    }

    /** Clicks the Copy icon on a row with an expanded product key and verifies the clipboard toast. */
    async copyProductKey(row: Locator) {
        const copyIcon = row.locator('.anticon-copy');
        await expect(copyIcon).toBeVisible({ timeout: 10000 });
        await copyIcon.click();
        await expect(this.toastMessage.filter({ hasText: /Copied to clipboard/i }).first()).toBeVisible({ timeout: 10000 });
    }

    /** Clicks the Hide (`eye-invisible`) icon on an expanded row and verifies `Show Product Key` returns. */
    async hideProductKey(row: Locator) {
        const hideIcon = row.locator('.anticon-eye-invisible');
        await expect(hideIcon).toBeVisible({ timeout: 10000 });
        await hideIcon.click();
        await expect(row.getByRole('button', { name: /Show Product Key/i })).toBeVisible({ timeout: 10000 });
    }

    /** Clicks `Download` on a row and verifies the `Choose your platform` modal opens. */
    async clickDownloadAndVerifyModal(row: Locator) {
        await this.dismissPrimarySubscriptionModal();
        const dlBtn = row.getByRole('button', { name: /\bDownload\b/i }).first();
        await expect(dlBtn).toBeVisible({ timeout: 10000 });
        await dlBtn.click();

        await expect(this.platformModal).toBeVisible({ timeout: 10000 });
        await expect(this.platformModal).toContainText(/MacOS/i);
        await expect(this.platformModal).toContainText(/Windows/i);
        await expect(this.platformModal.getByRole('button', { name: /\bDownload\b/i }).last()).toBeVisible();
    }

    /** Closes the `Choose your platform` modal cleanly via its Close (`X`) button. */
    async closePlatformModal() {
        await expect(this.platformModalCloseButton).toBeVisible({ timeout: 10000 });
        await this.platformModalCloseButton.click();
        await expect(this.platformModal).toBeHidden({ timeout: 10000 });
    }

    /** Opens the three-dot (`⋮`) overflow menu on a row and verifies `Change Device` is visible. */
    async openOverflowMenuAndVerifyChangeDevice(row: Locator) {
        await this.dismissPrimarySubscriptionModal();
        const moreBtn = row.locator('button.ant-dropdown-trigger:has(.anticon-more)').first();
        await expect(moreBtn).toBeVisible({ timeout: 10000 });
        await moreBtn.click();

        await expect(this.visibleDropdown).toBeVisible({ timeout: 10000 });
        await expect(this.visibleDropdown).toContainText(/Change Device/i);
    }

    /** Clicks `Change Device` in the currently open dropdown and checks if a dialog or toast opens. */
    async clickChangeDeviceAndCheckFeedback(): Promise<{ dialogOpened: boolean; toastTexts: string[] }> {
        const item = this.visibleDropdown.getByText(/Change Device/i).first();
        await expect(item).toBeVisible({ timeout: 10000 });
        await item.click();
        await this.page.waitForTimeout(800);

        const dialogOpened = await this.page.getByRole('dialog').isVisible().catch(() => false);
        const toastTexts = (await this.toastMessage.allInnerTexts().catch(() => [])).map((t) => t.trim()).filter(Boolean);
        return { dialogOpened, toastTexts };
    }

    /** Closes any open dropdown menu via Escape. */
    async closeDropdownMenu() {
        await this.page.keyboard.press('Escape');
        await expect(this.visibleDropdown).toBeHidden({ timeout: 5000 }).catch(() => {});
    }

    /** Verifies an expired row has `Show Product Key` only and omits Download, Upgrade, and `⋮`. */
    async verifyExpiredRowOmitsActionButtons(row: Locator) {
        await expect(row).toBeVisible({ timeout: 10000 });
        await expect(row.getByText('Expired', { exact: true })).toBeVisible();
        await expect(row.getByRole('button', { name: /Show Product Key/i })).toBeVisible();
        expect(await row.getByRole('button', { name: /\bDownload\b/i }).count()).toBe(0);
        expect(await row.getByRole('button', { name: /\bUpgrade\b/i }).count()).toBe(0);
        expect(await row.locator('button.ant-dropdown-trigger:has(.anticon-more)').count()).toBe(0);
    }

    /** Clicks `Upgrade` on an active row and inspects whether it opens billing or the platform modal. */
    async clickUpgradeAndObserveOutcome(row: Locator): Promise<{ url: string; openedPlatformModal: boolean }> {
        await this.dismissPrimarySubscriptionModal();
        const upgradeBtn = row.getByRole('button', { name: /\bUpgrade\b/i }).first();
        await expect(upgradeBtn).toBeVisible({ timeout: 10000 });
        await upgradeBtn.click();
        await this.page.waitForTimeout(1200);

        const openedPlatformModal = await this.platformModal.isVisible().catch(() => false);
        return { url: this.page.url(), openedPlatformModal };
    }

    /** Verifies `0 items` empty state with zero rendered order rows. */
    async verifyEmptyOrdersState() {
        expect(await this.getItemCount()).toBe(0);
        expect(await this.getOrderRowCount()).toBe(0);
    }
}
