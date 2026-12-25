import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class RedeemGiftPage extends BasePage {
    private readonly profileHeading: Locator;
    private readonly sidebarRedeemGiftLink: Locator;
    private readonly primarySubModal: Locator;
    private readonly primarySubGotItButton: Locator;
    private readonly primarySubCloseButton: Locator;

    private readonly pageRoot: Locator;
    private readonly backToHomeLink: Locator;
    private readonly redeemCard: Locator;
    private readonly redeemHeading: Locator;
    private readonly introParagraph: Locator;
    private readonly introSignUpLink: Locator;
    private readonly couponLabel: Locator;
    private readonly couponInput: Locator;
    private readonly redeemButton: Locator;
    private readonly toastMessages: Locator;

    constructor(page: Page) {
        super(page);

        this.profileHeading = page.locator('main').getByRole('heading', { name: 'Profile Settings' });
        this.sidebarRedeemGiftLink = page.getByRole('link', { name: /Redeem Gift/i }).first();

        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });
        this.primarySubCloseButton = this.primarySubModal.getByRole('button', { name: 'Close' });

        this.pageRoot = page.locator('.rg-page');
        this.backToHomeLink = page.locator('a.rg-home');
        this.redeemCard = page.locator('section.rg-card');
        this.redeemHeading = page.locator('#rg-title');
        this.introParagraph = this.redeemCard.locator('p.rg-intro');
        this.introSignUpLink = this.redeemCard.getByRole('link', { name: 'sign up', exact: true });
        this.couponLabel = this.redeemCard.locator('label[for="rg-code"]');
        this.couponInput = page.locator('#rg-code');
        this.redeemButton = this.redeemCard.getByRole('button', { name: /Redeem Gift/i });
        this.toastMessages = page.locator('.ant-message-notice-content');
    }

    /** Dismisses the async Primary Subscription Notice modal if it appears. */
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

    /** Signs in if needed, opens `/profile`, dismisses any modal, and clicks the `Redeem Gift` sidebar link. */
    async openViaProfileSidebarWithAuth(email: string, password: string) {
        const emailField = this.page.getByPlaceholder('Email', { exact: true });
        const passwordField = this.page.getByPlaceholder('Password', { exact: true });
        const settledTarget = this.profileHeading.or(this.primarySubModal).or(passwordField).first();

        await this.navigateUntilReady('/profile', settledTarget);

        if (this.page.url().includes('/login') || (await passwordField.isVisible().catch(() => false))) {
            await emailField.fill(email);
            await passwordField.fill(password);
            await this.page.getByRole('button', { name: 'Sign in' }).click();
            await this.profileHeading
                .or(this.primarySubModal)
                .or(this.page.getByRole('button', { name: /cloud-upload|bell/i }))
                .or(this.page.locator('.ant-avatar, .ant-dropdown-trigger'))
                .first()
                .waitFor({ state: 'visible', timeout: 60000 });

            if (!this.page.url().includes('/profile')) {
                await this.navigateUntilReady('/profile', this.profileHeading);
            }
        }

        await this.profileHeading.waitFor({ state: 'visible', timeout: 45000 });

        // Primary Subscription Notice pops in asynchronously once /api/billing/ resolves
        await this.primarySubModal
            .waitFor({ state: 'visible', timeout: 2500 })
            .then(() => this.dismissPrimarySubscriptionModal())
            .catch(() => {});

        await expect(this.sidebarRedeemGiftLink).toBeVisible({ timeout: 15000 });
        await this.dismissPrimarySubscriptionModal();
        await this.sidebarRedeemGiftLink.click();

        await this.waitForRedeemPageReady();
    }

    /** Navigates directly to `/m/redeem-gift` with CloudFront recovery and waits for the card to render. */
    async openDirect() {
        await this.navigateUntilReady('/m/redeem-gift', this.redeemHeading);
        await this.waitForRedeemPageReady();
    }

    /** Ensures `/m/redeem-gift` card is visible and any async modal is cleared. */
    async waitForRedeemPageReady() {
        await expect(this.page).toHaveURL(/\/m\/redeem-gift/i, { timeout: 25000 });
        await this.redeemHeading.waitFor({ state: 'visible', timeout: 30000 });
        await this.couponInput.waitFor({ state: 'visible', timeout: 15000 });

        await this.primarySubModal
            .waitFor({ state: 'visible', timeout: 2000 })
            .then(() => this.dismissPrimarySubscriptionModal())
            .catch(() => {});
    }

    /** Logs in if required, then navigates to `/m/redeem-gift`. */
    async openWithAuth(email: string, password: string) {
        await this.openDirect();
        const loginControl = this.page
            .getByRole('button', { name: /Log in/i })
            .or(this.page.getByRole('link', { name: /Log in/i }))
            .first();
        const avatarControl = this.page.locator('.ant-avatar, .ant-dropdown-trigger').first();

        await avatarControl.or(loginControl).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});

        if (await loginControl.isVisible().catch(() => false)) {
            await this.openViaProfileSidebarWithAuth(email, password);
        }
    }

    // ─── Verification & Action Methods ────────────────────────────────────────

    async verifyCardLayout() {
        await expect(this.page).toHaveURL(/\/m\/redeem-gift/i);
        await expect(this.pageRoot).toBeVisible();
        await expect(this.backToHomeLink).toBeVisible();
        await expect(this.backToHomeLink).toHaveAttribute('href', '/');

        await expect(this.redeemCard).toBeVisible();
        await expect(this.redeemHeading).toHaveText(/Redeem a Gift/i);
        await expect(this.introParagraph).toContainText(/Congratulations on receiving a gift of BluKnox Gold product/i);
        await expect(this.introSignUpLink).toBeVisible();
        await expect(this.introSignUpLink).toHaveAttribute('href', '/signup');

        await expect(this.couponLabel).toHaveText(/Enter Gift Coupon Code:/i);
        await expect(this.couponInput).toBeVisible();
        await expect(this.couponInput).toHaveAttribute('placeholder', 'GIFT-XXXX-XXXX-XXXX');
        await expect(this.couponInput).toHaveAttribute('maxlength', '19');

        await expect(this.redeemButton).toBeVisible();
        await expect(this.redeemButton).toBeEnabled();
    }

    async clickBackToHomeAndVerify() {
        await this.dismissPrimarySubscriptionModal();
        await this.backToHomeLink.click();
        await this.page.waitForURL((url) => url.pathname === '/', { timeout: 25000 });
    }

    async clickInlineSignUpAndVerify() {
        await this.dismissPrimarySubscriptionModal();
        await expect(this.introSignUpLink).toBeVisible();
        await this.introSignUpLink.click();
        await this.page.waitForURL(/\/signup/i, { timeout: 25000 });
    }

    async submitEmptyCouponAndVerifyValidation() {
        await this.dismissPrimarySubscriptionModal();
        await this.couponInput.fill('');

        let redeemApiCalled = false;
        const listener = (req: { url: () => string }) => {
            if (req.url().includes('/api/redeem-gift')) {
                redeemApiCalled = true;
            }
        };
        this.page.on('request', listener);

        try {
            await this.redeemButton.click();
            await expect(
                this.toastMessages.filter({ hasText: /Please enter your gift coupon code\./i }).first()
            ).toBeVisible({ timeout: 10000 });
            await this.page.waitForTimeout(500);
            expect(redeemApiCalled).toBe(false);
        } finally {
            this.page.off('request', listener);
        }
    }

    async verifyAutoUppercaseAndMaxLength() {
        await this.dismissPrimarySubscriptionModal();

        // Lowercase letters should convert automatically to uppercase
        await this.couponInput.fill('');
        await this.couponInput.pressSequentially('gift12ab34cd56ef', { delay: 15 });
        await expect(this.couponInput).toHaveValue('GIFT12AB34CD56EF');

        // Typing > 19 chars must cap cleanly at 19 characters
        await this.couponInput.fill('');
        await this.couponInput.pressSequentially('GIFT-1234-5678-9012-EXTRA', { delay: 15 });
        const cappedValue = await this.couponInput.inputValue();
        expect(cappedValue).toBe('GIFT-1234-5678-9012');
        expect(cappedValue.length).toBe(19);
    }

    async submitCouponExpectInvalidLoggedIn(code: string) {
        await this.dismissPrimarySubscriptionModal();
        await this.couponInput.fill(code);

        const apiPromise = this.page.waitForResponse(
            (resp) => resp.url().includes('/api/redeem-gift') && resp.request().method() === 'POST',
            { timeout: 20000 }
        );

        await this.redeemButton.click();
        const resp = await apiPromise;
        expect(resp.status()).toBe(404);

        const body = await resp.json().catch(() => null);
        if (body) {
            expect(body.status).toBe(false);
            expect(body.message).toMatch(/Invalid gift coupon code/i);
        }

        await expect(
            this.toastMessages.filter({ hasText: /Invalid gift coupon code\./i }).first()
        ).toBeVisible({ timeout: 10000 });
        await expect(this.page).toHaveURL(/\/m\/redeem-gift/i);
    }

    async submitCouponExpectInvalidLoggedOut(code: string) {
        await this.couponInput.fill(code);

        const validatePromise = this.page.waitForResponse(
            (resp) => resp.url().includes('/api/redeem-gift/validate') && resp.request().method() === 'GET',
            { timeout: 20000 }
        );

        await this.redeemButton.click();
        const resp = await validatePromise;
        expect(resp.status()).toBe(404);

        const body = await resp.json().catch(() => null);
        if (body) {
            expect(body.status).toBe(false);
            expect(body.message).toMatch(/Invalid gift coupon code/i);
        }

        await expect(
            this.toastMessages.filter({ hasText: /Invalid gift coupon code\./i }).first()
        ).toBeVisible({ timeout: 10000 });
        await expect(this.page).toHaveURL(/\/m\/redeem-gift/i);
    }
}
