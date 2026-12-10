import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class BillingPage extends BasePage {
    private readonly main: Locator;
    private readonly breadcrumbNav: Locator;
    private readonly heading: Locator;
    private readonly yourSubscriptionHeading: Locator;
    private readonly paymentMethodsHeading: Locator;
    private readonly billingHistoryHeading: Locator;
    private readonly emptyBillingMessage: Locator;
    private readonly primaryAlertBanner: Locator;
    private readonly subscriptionCards: Locator;

    private readonly primarySubModal: Locator;
    private readonly primarySubGotItButton: Locator;
    private readonly primarySubCloseButton: Locator;

    private readonly availableAddonsModal: Locator;
    private readonly addonCheckboxes: Locator;
    private readonly addonCheckoutButton: Locator;
    private readonly addonCloseButton: Locator;

    private readonly cancelPopconfirm: Locator;
    private readonly visibleSelectDropdown: Locator;

    private readonly noPaymentMethodsText: Locator;
    private readonly addNewCardButton: Locator;

    private readonly billingTableHeaders: Locator;
    private readonly billingTableRows: Locator;
    private readonly pagination: Locator;
    private readonly prevPageButton: Locator;
    private readonly nextPageButton: Locator;
    private readonly pageSizeSelect: Locator;

    constructor(page: Page) {
        super(page);

        this.main = page.locator('main');
        this.breadcrumbNav = this.main.getByRole('navigation').first();
        this.heading = this.main.getByRole('heading', { name: 'Billing & Subscription' });
        this.yourSubscriptionHeading = this.main.getByRole('heading', { name: 'Your Subscription' });
        this.paymentMethodsHeading = this.main.getByRole('heading', { name: 'Payment Methods' });
        this.billingHistoryHeading = this.main.getByRole('heading', { name: 'Billing History' });
        this.emptyBillingMessage = this.main.getByText(/No billing data found/i);

        this.primaryAlertBanner = this.main
            .locator('.ant-alert, [role="alert"]')
            .filter({ hasText: /Primary Subscription/i })
            .first();
        this.subscriptionCards = this.main.locator('.ant-card');

        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });
        this.primarySubCloseButton = this.primarySubModal.getByRole('button', { name: 'Close' });

        this.availableAddonsModal = page.getByRole('dialog').filter({ hasText: /Available Add-ons/i });
        this.addonCheckboxes = this.availableAddonsModal.getByRole('checkbox');
        this.addonCheckoutButton = this.availableAddonsModal.getByRole('button', { name: /Checkout/i });
        this.addonCloseButton = this.availableAddonsModal.getByRole('button', { name: /Close/i });

        this.cancelPopconfirm = page.locator('.ant-popconfirm:visible');
        this.visibleSelectDropdown = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');

        this.noPaymentMethodsText = this.main.getByText(/No payment methods saved/i);
        this.addNewCardButton = this.main.getByRole('button', { name: /Add New Card/i }).first();

        this.billingTableHeaders = this.main.locator('th');
        this.billingTableRows = this.main.locator('tbody tr');
        this.pagination = this.main.locator('.ant-pagination').first();
        this.prevPageButton = this.pagination.locator('.ant-pagination-prev button');
        this.nextPageButton = this.pagination.locator('.ant-pagination-next button');
        this.pageSizeSelect = this.pagination.locator('.ant-select').first();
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

    /** Dismisses the Primary Subscription Notice entry modal if present over `/billing`. */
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

    private async waitForBillingReady() {
        await this.heading.waitFor({ state: 'visible', timeout: 45000 });
        await this.waitForLoaderToDisappear();

        // Wait for either active sections (Payment Methods) or empty-state message after /api/billing/ resolves
        await this.paymentMethodsHeading
            .or(this.emptyBillingMessage)
            .first()
            .waitFor({ state: 'visible', timeout: 45000 });

        // The Primary Subscription Notice modal renders asynchronously right after /api/billing/ finishes
        const modalAppeared = await this.primarySubModal
            .waitFor({ state: 'visible', timeout: 2500 })
            .then(() => true)
            .catch(() => false);

        if (modalAppeared) {
            await this.dismissPrimarySubscriptionModal();
        }
    }

    /** Opens `/billing` with existing credentials (handling login redirect and cache recovery). */
    async openBillingWithAuth(email: string, password: string) {
        const emailField = this.page.getByPlaceholder('Email');
        const settledTarget = this.heading.or(this.primarySubModal).or(emailField).first();

        for (let attempt = 0; attempt < 3; attempt++) {
            if (attempt > 0) {
                await this.clearBrowserCacheSafely();
                await this.navigateTo(`/billing?cb=${Date.now()}`, 'domcontentloaded');
            } else {
                await this.navigateTo('/billing', 'domcontentloaded');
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

            if (!this.page.url().includes('/billing')) {
                await this.navigateTo('/billing', 'domcontentloaded');
            }
        }

        await this.waitForBillingReady();
    }

    /** Opens `/billing` for the already-authenticated session in the current browser context (e.g., new signup). */
    async openBillingForCurrentUser() {
        const settledTarget = this.heading.or(this.emptyBillingMessage).first();

        for (let attempt = 0; attempt < 3; attempt++) {
            if (attempt > 0) {
                await this.clearBrowserCacheSafely();
                await this.navigateTo(`/billing?cb=${Date.now()}`, 'domcontentloaded');
            } else {
                await this.navigateTo('/billing', 'domcontentloaded');
            }

            const settled = await settledTarget
                .waitFor({ state: 'visible', timeout: 20000 })
                .then(() => true)
                .catch(() => false);
            if (settled) break;
        }

        await this.waitForBillingReady();
    }

    // ─── Section Verification Methods ─────────────────────────────────────────

    async verifyNavigationAndSections() {
        await expect(this.page).toHaveURL(/\/billing/);
        await this.dismissPrimarySubscriptionModal();

        const hasNav = (await this.breadcrumbNav.count()) > 0;
        if (hasNav && (await this.breadcrumbNav.isVisible().catch(() => false))) {
            await expect(this.breadcrumbNav).toContainText(/User Profile/i);
            await expect(this.breadcrumbNav).toContainText(/Billing/i);
        } else {
            await expect(this.main).toContainText(/User Profile/i);
            await expect(this.main).toContainText(/Billing/i);
        }

        await expect(this.heading).toBeVisible();
        await expect(this.yourSubscriptionHeading).toBeVisible();
        await expect(this.paymentMethodsHeading).toBeVisible();
        await expect(this.billingHistoryHeading).toBeVisible();

        await expect(this.primaryAlertBanner).toBeVisible();
        await expect(this.primaryAlertBanner).toContainText(/Primary Subscription:/i);
        await expect(this.primaryAlertBanner).toContainText(/Expires/i);
    }

    async verifyEmptyBillingState() {
        await expect(this.page).toHaveURL(/\/billing/);
        await expect(this.main).toContainText(/User Profile/i);
        await expect(this.main).toContainText(/Billing/i);
        await expect(this.heading).toBeVisible();
        await expect(this.emptyBillingMessage).toBeVisible();
        expect(await this.subscriptionCards.count()).toBe(0);
    }

    // ─── Subscription Cards, Change Plan & Cancel Popconfirm ──────────────────

    async verifySubscriptionCardsAndVariants() {
        await this.dismissPrimarySubscriptionModal();

        const cardCount = await this.subscriptionCards.count();
        expect(cardCount).toBeGreaterThan(0);

        let observedStatusCount = 0;
        for (let i = 0; i < cardCount; i++) {
            const card = this.subscriptionCards.nth(i);
            const cardText = await card.innerText();

            const hasValidStatus = /\b(ACTIVE|CANCELED|TRIALING)\b/i.test(cardText);
            if (hasValidStatus) {
                observedStatusCount++;
            }

            await expect(card).toContainText(/EXPIRES ON|NEXT RENEWAL|TRIAL ENDS ON/i);
            await expect(card).toContainText(/UPCOMING CHARGE/i);
            await expect(card).toContainText(/LAST PAYMENT/i);
            await expect(card).toContainText(/AUTO-RENEWAL/i);
            await expect(card.getByRole('heading', { name: /Plan Details/i })).toBeVisible();

            const managePayLink = card.getByRole('link', { name: /Manage Payment Method/i });
            await expect(managePayLink).toBeVisible();
            await expect(managePayLink).toHaveAttribute('href', '#payment-methods');

            const hasCancelBtn = (await card.getByRole('button', { name: /^Cancel Subscription$/i }).count()) > 0;
            const hasEnableAutoRenew = (await card.getByRole('button', { name: /Enable Auto Renew/i }).count()) > 0;
            const isTrialCard = /TRIALING|30-Day Free Trial/i.test(cardText);

            expect(hasCancelBtn || hasEnableAutoRenew || isTrialCard).toBeTruthy();

            if (isTrialCard) {
                await expect(card).toContainText(/\$0\.00/);
            }
        }

        expect(observedStatusCount).toBeGreaterThan(0);
    }

    async verifyChangePlanDropdownOptions() {
        await this.dismissPrimarySubscriptionModal();

        const cardWithChangePlan = this.subscriptionCards
            .filter({ has: this.page.locator('.ant-select') })
            .first();
        await cardWithChangePlan.scrollIntoViewIfNeeded();
        await expect(cardWithChangePlan).toBeVisible();

        const selectTrigger = cardWithChangePlan.locator('.ant-select-selector').first();
        await this.dismissPrimarySubscriptionModal();
        await selectTrigger.click();

        await expect(this.visibleSelectDropdown).toBeVisible({ timeout: 10000 });
        const options = this.visibleSelectDropdown.locator('.ant-select-item-option');
        const optionCount = await options.count();
        expect(optionCount).toBeGreaterThan(0);

        let hasCurrentOption = false;
        let hasDisabledDowngradeOption = false;

        for (let i = 0; i < optionCount; i++) {
            const option = options.nth(i);
            const text = (await option.innerText()).trim();
            if (/\(Current\)/i.test(text)) {
                hasCurrentOption = true;
            }
            if (/Downgrade not available/i.test(text)) {
                hasDisabledDowngradeOption = true;
                const ariaDisabled = await option.getAttribute('aria-disabled');
                const className = (await option.getAttribute('class')) ?? '';
                expect(ariaDisabled === 'true' || className.includes('ant-select-item-option-disabled')).toBeTruthy();
            }
        }

        expect(hasCurrentOption).toBeTruthy();
        expect(hasDisabledDowngradeOption).toBeTruthy();

        await this.page.keyboard.press('Escape');
        await expect(this.visibleSelectDropdown).toBeHidden({ timeout: 5000 });
    }

    async triggerCancelSubscriptionAndDismissSafely() {
        await this.dismissPrimarySubscriptionModal();

        const cancelBtn = this.main.getByRole('button', { name: /^Cancel Subscription$/i }).first();
        await cancelBtn.scrollIntoViewIfNeeded();
        await expect(cancelBtn).toBeVisible();
        await expect(cancelBtn).toBeEnabled();

        await this.dismissPrimarySubscriptionModal();
        await cancelBtn.click();

        await expect(this.cancelPopconfirm).toBeVisible({ timeout: 10000 });
        await expect(this.cancelPopconfirm).toContainText(/Cancel Subscription\?/i);
        await expect(this.cancelPopconfirm).toContainText(/export your data/i);

        const noBtn = this.cancelPopconfirm.getByRole('button', { name: /^No$/i });
        const yesCancelBtn = this.cancelPopconfirm.getByRole('button', { name: /Yes, Cancel/i });

        await expect(noBtn).toBeVisible();
        await expect(yesCancelBtn).toBeVisible();

        // Non-destructive dismissal: never confirm cancellation on shared test subscription
        await noBtn.click();
        await expect(this.cancelPopconfirm).toBeHidden({ timeout: 10000 });
        await expect(cancelBtn).toBeVisible();
    }

    // ─── Available Add-ons Modal ──────────────────────────────────────────────

    async openAvailableAddonsModalAndVerifyOptions() {
        await this.dismissPrimarySubscriptionModal();

        const addAddonBtn = this.main.getByRole('button', { name: /Add Add-on/i }).first();
        await addAddonBtn.scrollIntoViewIfNeeded();
        await expect(addAddonBtn).toBeVisible();

        const addonsResponsePromise = this.page
            .waitForResponse(
                (resp) => resp.url().includes('/available-addons/') && resp.status() === 200,
                { timeout: 20000 }
            )
            .catch(() => null);

        await this.dismissPrimarySubscriptionModal();
        await addAddonBtn.click();
        await addonsResponsePromise;

        await expect(this.availableAddonsModal).toBeVisible({ timeout: 15000 });
        await expect(this.availableAddonsModal).toContainText(/Available Add-ons/i);

        const checkboxCount = await this.addonCheckboxes.count();
        expect(checkboxCount).toBeGreaterThanOrEqual(1);

        await expect(this.availableAddonsModal).toContainText(/\$\d+(\.\d+)?\/(yr|mo)/i);
        await expect(this.availableAddonsModal).toContainText(/Cloud Storage|Privacy Shield|Mobile Device/i);
        await expect(this.addonCloseButton).toBeVisible();
    }

    async verifyAddonCheckoutDisabledUntilSelectedAndClose() {
        await expect(this.availableAddonsModal).toBeVisible();
        await expect(this.addonCheckoutButton).toBeDisabled();

        const firstCheckbox = this.addonCheckboxes.first();
        await firstCheckbox.check();
        await expect(firstCheckbox).toBeChecked();
        await expect(this.addonCheckoutButton).toBeEnabled();

        await firstCheckbox.uncheck();
        await expect(firstCheckbox).not.toBeChecked();
        await expect(this.addonCheckoutButton).toBeDisabled();

        await this.addonCloseButton.click();
        await expect(this.availableAddonsModal).toBeHidden({ timeout: 10000 });
    }

    async closeAvailableAddonsModal() {
        if (await this.availableAddonsModal.isVisible().catch(() => false)) {
            await this.addonCloseButton.click();
            await expect(this.availableAddonsModal).toBeHidden({ timeout: 10000 });
        }
    }

    // ─── Payment Methods & Stripe Hosted Setup Cancel-Return ──────────────────

    async verifyPaymentMethodsAndStripeCancelReturn() {
        await this.dismissPrimarySubscriptionModal();

        const managePaymentLink = this.main.getByRole('link', { name: /Manage Payment Method/i }).first();
        await managePaymentLink.scrollIntoViewIfNeeded();
        await managePaymentLink.click();
        await expect(this.page).toHaveURL(/#payment-methods/);

        await this.paymentMethodsHeading.scrollIntoViewIfNeeded();
        await expect(this.paymentMethodsHeading).toBeVisible();
        await expect(this.addNewCardButton).toBeVisible();

        const savedCardRows = this.main.locator('[id="payment-methods"] .ant-card, [id="payment-methods"] button:has-text("Remove"), [id="payment-methods"] button:has-text("Delete")');
        if ((await savedCardRows.count()) === 0) {
            await expect(this.noPaymentMethodsText).toBeVisible();
        }

        const setupCardResponsePromise = this.page.waitForResponse(
            (resp) => resp.url().includes('/api/billing/setup-card') && resp.request().method() === 'POST',
            { timeout: 30000 }
        );

        await this.dismissPrimarySubscriptionModal();
        await this.addNewCardButton.click();

        const setupResp = await setupCardResponsePromise;
        expect(setupResp.status()).toBe(200);

        await this.page.waitForURL(/checkout\.stripe\.com/i, { timeout: 45000 });

        const stripeBackLink = this.page
            .locator('a[aria-label*="Back"], a[title*="Back"], a:has-text("Back"), button:has-text("Back")')
            .first();
        await stripeBackLink.waitFor({ state: 'visible', timeout: 30000 });
        await stripeBackLink.click();

        await this.page.waitForURL(/\/billing\?setup_status=cancelled/i, { timeout: 45000 });
        await this.waitForBillingReady();
        await expect(this.paymentMethodsHeading).toBeVisible();
    }

    // ─── Billing History Table & Pagination ───────────────────────────────────

    async verifyBillingHistoryTableAndInvoiceLinks() {
        await this.dismissPrimarySubscriptionModal();
        await this.billingHistoryHeading.scrollIntoViewIfNeeded();
        await expect(this.billingHistoryHeading).toBeVisible();

        const headersText = (await this.billingTableHeaders.allInnerTexts()).map((h) => h.trim());
        expect(headersText).toEqual(expect.arrayContaining(['Date', 'Amount', 'Status', 'Invoice']));

        const rowCount = await this.billingTableRows.count();
        expect(rowCount).toBeGreaterThan(0);
        expect(rowCount).toBeLessThanOrEqual(5);

        for (let i = 0; i < rowCount; i++) {
            const row = this.billingTableRows.nth(i);
            await expect(row).toContainText(/\$\d+(\.\d+)?/);
            await expect(row).toContainText(/PAID/i);

            const downloadLink = row.getByRole('link', { name: /Download/i });
            await expect(downloadLink).toBeVisible();
            const href = await downloadLink.getAttribute('href');
            expect(href).toMatch(/^https:\/\/pay\.stripe\.com\/invoice\//i);
        }
    }

    async verifyBillingHistoryPaginationAndPageSize() {
        await this.dismissPrimarySubscriptionModal();
        await this.billingHistoryHeading.scrollIntoViewIfNeeded();
        await expect(this.pagination).toBeVisible();

        const initialRowCount = await this.billingTableRows.count();
        expect(initialRowCount).toBeGreaterThan(0);
        expect(initialRowCount).toBeLessThanOrEqual(5);

        await expect(this.prevPageButton).toBeDisabled();

        const page2Item = this.pagination.locator('.ant-pagination-item-2').first();
        if ((await page2Item.count()) > 0 && (await page2Item.isVisible())) {
            await page2Item.click();
            await expect(page2Item).toHaveClass(/ant-pagination-item-active/);
            await expect(this.prevPageButton).toBeEnabled();
            await expect(this.billingTableRows.first()).toBeVisible();
        } else if (await this.nextPageButton.isEnabled()) {
            await this.nextPageButton.click();
            await expect(this.prevPageButton).toBeEnabled();
        }

        await this.pageSizeSelect.scrollIntoViewIfNeeded();
        await this.pageSizeSelect.click();
        await expect(this.visibleSelectDropdown).toBeVisible({ timeout: 10000 });

        const pageSizeOptions = await this.visibleSelectDropdown
            .locator('.ant-select-item-option')
            .allInnerTexts();
        expect(pageSizeOptions.join(' ')).toMatch(/5 \/ page/);
        expect(pageSizeOptions.join(' ')).toMatch(/10 \/ page/);
        expect(pageSizeOptions.join(' ')).toMatch(/20 \/ page/);
        expect(pageSizeOptions.join(' ')).toMatch(/50 \/ page/);
        expect(pageSizeOptions.join(' ')).toMatch(/100 \/ page/);

        await this.visibleSelectDropdown
            .locator('.ant-select-item-option')
            .filter({ hasText: '10 / page' })
            .first()
            .click();

        await expect(this.visibleSelectDropdown).toBeHidden({ timeout: 5000 });
        await expect
            .poll(async () => this.billingTableRows.count(), { timeout: 10000 })
            .toBeGreaterThan(5);
    }
}
