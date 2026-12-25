import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export const SEND_GIFT_STEPS = [
    'Choose a plan',
    'Get your gift code',
    'Share it',
    'They redeem it',
] as const;

export const SEND_GIFT_FAQ_QUESTIONS = [
    'Does my recipient need a credit card?',
    'How long does the gift last?',
    'What if my recipient is on a free trial?',
    'What if they already have a paid subscription?',
    'Can I redeem a gift I bought?',
] as const;

export class SendGiftPage extends BasePage {
    // Step 1: Landing page entry
    readonly landingSendGiftCard: Locator;
    readonly createAccountLink: Locator;

    // Step 2: /m/send-gift?gift=true
    readonly backToHomeLink: Locator;
    readonly sendGiftHeading: Locator;
    readonly heroBuyGiftLink: Locator;
    readonly cardBuyGiftLink: Locator;
    readonly heroRedeemCodeLink: Locator;
    readonly receivedRedeemLink: Locator;
    readonly featureItems: Locator;
    readonly howItWorksSteps: Locator;
    readonly faqItems: Locator;
    readonly contactUsLink: Locator;

    // Step 3: /product/OTU=?gift=true
    readonly allProductsLink: Locator;
    readonly tryFreeBadge: Locator;
    readonly purchasingAsGiftBanner: Locator;
    readonly pickPlanHeading: Locator;
    readonly billingSwitch: Locator;
    readonly businessPlanCard: Locator;
    readonly personalPlanCard: Locator;
    readonly promotionalPlanCard: Locator;

    // Step 4: /checkout/customize?...&gift=true
    readonly backToPlansButton: Locator;
    readonly customizeHeading: Locator;
    readonly billingCycleGroup: Locator;
    readonly monthlyCycleLabel: Locator;
    readonly annualCycleLabel: Locator;
    readonly monthlyCycleRadio: Locator;
    readonly annualCycleRadio: Locator;

    // Authenticated multi-subscription entry modal
    readonly primarySubModal: Locator;
    readonly primarySubGotItButton: Locator;
    readonly giftLockoutAlert: Locator;
    readonly decreaseMobileSeatButton: Locator;
    readonly increaseMobileSeatButton: Locator;
    readonly cloudStorageSelect: Locator;
    readonly autoRenewDisabledTag: Locator;
    readonly orderSummaryGiftNotice: Locator;
    readonly proceedToCheckoutButton: Locator;

    // Review & Confirm Purchase Modal
    readonly confirmDialog: Locator;
    readonly confirmDisclaimerText: Locator;
    readonly confirmCancelButton: Locator;
    readonly confirmProceedButton: Locator;
    readonly confirmCloseXButton: Locator;

    // Step 5: /?gift_success=true&code=<CODE>
    readonly successDialog: Locator;
    readonly successHeading: Locator;
    readonly successCodeSpan: Locator;
    readonly copyCodeButton: Locator;
    readonly copiedCodeButton: Locator;
    readonly successRedeemLinks: Locator;
    readonly receiptSentText: Locator;
    readonly successDoneButton: Locator;
    readonly successCloseXButton: Locator;

    // Step 6: /m/redeem-gift?code=<CODE>
    readonly redeemCodeInput: Locator;
    readonly redeemGiftButton: Locator;

    constructor(page: Page) {
        super(page);

        // Step 1
        this.landingSendGiftCard = page.getByRole('link', { name: /Send a Gift/i });
        this.createAccountLink = page.getByRole('link', { name: 'Create an account' });

        // Step 2
        this.backToHomeLink = page.getByRole('link', { name: 'Back to Home' });
        this.sendGiftHeading = page.locator('#sg-title');
        this.heroBuyGiftLink = page.getByRole('link', { name: 'Buy a gift', exact: true });
        this.cardBuyGiftLink = page.getByRole('link', { name: 'Buy a gift →', exact: true });
        this.heroRedeemCodeLink = page.getByRole('link', { name: 'Have a gift code? Redeem it' });
        this.receivedRedeemLink = page.getByRole('link', { name: 'Redeem a gift →' });
        this.featureItems = page.locator('ul.sg-features li');
        this.howItWorksSteps = page.locator('ol.sg-steps li.sg-step');
        this.faqItems = page.locator('.sg-faq-list details');
        this.contactUsLink = page.getByRole('link', { name: 'Contact us' });

        // Step 3
        this.allProductsLink = page.getByRole('link', { name: /All Products/i }).first();
        this.tryFreeBadge = page.getByText('Try Free for 30 Days', { exact: true });
        this.purchasingAsGiftBanner = page.getByText(/Purchasing as a Gift/i);
        this.pickPlanHeading = page.getByRole('heading', { name: 'Pick the plan of your choice', level: 1 });
        this.billingSwitch = page.getByRole('switch');
        this.businessPlanCard = this.planCardFor('Business Plan (per user)');
        this.personalPlanCard = this.planCardFor('Personal Plan (per user)');
        this.promotionalPlanCard = this.planCardFor('Promotional Plan');

        // Step 4
        this.backToPlansButton = page.getByRole('button', { name: /Back to Plans/i });
        this.customizeHeading = page.getByRole('heading', { name: /Customize Your Personal Plan/i, level: 1 });
        this.billingCycleGroup = page.getByRole('radiogroup', { name: 'segmented control' });
        this.monthlyCycleLabel = this.billingCycleGroup.locator('.ant-segmented-item-label[title="Monthly"]');
        this.annualCycleLabel = this.billingCycleGroup.locator('.ant-segmented-item-label[title="Annual"]');
        this.monthlyCycleRadio = page.getByRole('radio', { name: 'Monthly' });
        this.annualCycleRadio = page.getByRole('radio', { name: 'Annual' });
        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });
        this.giftLockoutAlert = page.getByRole('alert');
        this.decreaseMobileSeatButton = page.getByRole('button', { name: 'Decrease Additional Mobile Device' });
        this.increaseMobileSeatButton = page.getByRole('button', { name: 'Increase Additional Mobile Device' });
        this.cloudStorageSelect = page.locator('#cloud-storage-select');
        this.autoRenewDisabledTag = page.getByText('Disabled', { exact: true });
        this.orderSummaryGiftNotice = page.getByText(/A unique gift coupon code will be generated upon checkout/i);
        this.proceedToCheckoutButton = page.getByRole('button', { name: /Proceed to Checkout/i });

        // Review & Confirm Purchase modal
        this.confirmDialog = page.getByRole('dialog', { name: 'Review & Confirm Purchase' });
        this.confirmDisclaimerText = this.confirmDialog.getByText(/All purchases are final/i);
        this.confirmCancelButton = this.confirmDialog.getByRole('button', { name: 'Cancel', exact: true });
        this.confirmProceedButton = this.confirmDialog.getByRole('button', { name: 'Proceed', exact: true });
        this.confirmCloseXButton = this.confirmDialog.getByRole('button', { name: 'Close' });

        // Step 5
        this.successDialog = page.getByRole('dialog').filter({ hasText: /Gift Purchase Successful!/i });
        this.successHeading = this.successDialog.getByRole('heading', { name: /Gift Purchase Successful!/i, level: 2 });
        this.successCodeSpan = this.successDialog.locator('span.font-mono');
        this.copyCodeButton = this.successDialog.getByRole('button', { name: /Copy Code/i });
        this.copiedCodeButton = this.successDialog.getByRole('button', { name: /Copied!/i });
        this.successRedeemLinks = this.successDialog.locator('a[href*="/m/redeem-gift"]');
        this.receiptSentText = this.successDialog.getByText(/Receipt sent:/i);
        this.successDoneButton = this.successDialog.getByRole('button', { name: 'Done', exact: true });
        this.successCloseXButton = this.successDialog.getByRole('button', { name: 'Close' });

        // Step 6
        this.redeemCodeInput = page.locator('#rg-code');
        this.redeemGiftButton = page.getByRole('button', { name: 'Redeem Gift' });
    }

    private planCardFor(planTitle: string): Locator {
        return this.page
            .locator('div')
            .filter({ has: this.page.getByRole('heading', { name: planTitle, level: 3 }) })
            .filter({ has: this.page.getByRole('button', { name: 'SELECT PLAN' }) })
            .last();
    }

    /**
     * Navigates to `url` and races `readyLocator` visibility against transient CloudFront JS bundle failures,
     * backing off between retries and capturing response diagnostic headers on broken assets.
     */
    async navigateWithRecovery(url: string, readyLocator: Locator, maxAttempts = 3, attemptTimeoutMs = 15000) {
        let lastOutcome: 'ready' | 'timeout' | 'bad_asset' = 'timeout';
        let lastBadAssetDetail = '';

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            if (attempt > 0) {
                if (lastOutcome === 'bad_asset') {
                    await this.clearBrowserCacheSafely();
                }
                const backoffMs = attempt === 1 ? 5000 : 15000;
                console.warn(
                    `[navigateWithRecovery] Retrying "${url}" (attempt ${attempt + 1}/${maxAttempts}) after ${backoffMs}ms` +
                        (lastBadAssetDetail ? ` — previous failure: ${lastBadAssetDetail}` : '')
                );
                await new Promise((resolve) => setTimeout(resolve, backoffMs));
            }

            let badAssetDetected = false;
            let attemptBadAssetDetail = '';
            let resolveBadAsset!: () => void;
            const badAssetPromise = new Promise<'bad_asset'>((resolve) => {
                resolveBadAsset = () => resolve('bad_asset');
            });

            const onAssetResponse = (resp: { url: () => string; status: () => number; headers: () => Record<string, string> }) => {
                if (/\/assets\/.*\.js/i.test(resp.url())) {
                    const headers = resp.headers();
                    const ct = headers['content-type'] || '';
                    if (resp.status() >= 400 || ct.includes('text/html')) {
                        if (!badAssetDetected) {
                            const xCache = headers['x-cache'] || 'n/a';
                            const via = headers['via'] || 'n/a';
                            const cc = headers['cache-control'] || 'n/a';
                            attemptBadAssetDetail =
                                `${resp.status()} (${ct || 'unknown'}) x-cache="${xCache}" via="${via}" ` +
                                `cache-control="${cc}" for ${resp.url()}`;
                            badAssetDetected = true;
                        }
                        resolveBadAsset();
                    }
                }
            };
            const onPageError = (err: Error) => {
                if (/Unexpected token '<'|Failed to fetch dynamically imported module/i.test(err.message)) {
                    if (!badAssetDetected) {
                        attemptBadAssetDetail = err.message;
                        badAssetDetected = true;
                    }
                    resolveBadAsset();
                }
            };

            this.page.on('response', onAssetResponse);
            this.page.on('pageerror', onPageError);

            try {
                const targetUrl =
                    attempt > 0 ? `${url}${url.includes('?') ? '&' : '?'}cb=${Date.now()}` : url;
                await this.navigateTo(targetUrl, 'domcontentloaded');

                lastOutcome = await Promise.race([
                    readyLocator
                        .waitFor({ state: 'visible', timeout: attemptTimeoutMs })
                        .then(() => 'ready' as const)
                        .catch(() => 'timeout' as const),
                    badAssetPromise,
                ]);

                if (lastOutcome === 'bad_asset') {
                    lastBadAssetDetail = attemptBadAssetDetail;
                }

                if (lastOutcome === 'ready') {
                    return;
                }
            } finally {
                this.page.off('response', onAssetResponse);
                this.page.off('pageerror', onPageError);
            }
        }

        if (lastOutcome === 'bad_asset') {
            throw new Error(
                `Staging failed to boot "${url}" after ${maxAttempts} attempts due to broken JS bundle response (${lastBadAssetDetail}).`
            );
        }

        await expect(readyLocator).toBeVisible({ timeout: attemptTimeoutMs });
    }

    async dismissPrimarySubscriptionModalIfPresent(timeout = 5000) {
        const visible = await this.primarySubModal
            .waitFor({ state: 'visible', timeout })
            .then(() => true)
            .catch(() => false);
        if (visible) {
            await this.primarySubGotItButton.click();
            await this.primarySubModal.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        }
    }

    /**
     * Logs in cleanly using CloudFront recovery and dismisses any Primary Subscription Notice modal.
     */
    async loginWithRecovery(email: string, password: string) {
        const emailInput = this.page.getByPlaceholder('Email');
        const authAvatar = this.page.locator('.ant-dropdown-trigger').first();

        await this.navigateWithRecovery('/login', emailInput.or(authAvatar).first());

        if (!(await authAvatar.isVisible().catch(() => false))) {
            await emailInput.fill(email);
            await this.page.getByPlaceholder('Password').fill(password);
            await this.page.getByRole('button', { name: 'Sign in' }).click();
            await authAvatar.waitFor({ state: 'visible', timeout: 45000 });
            await this.page.context().storageState({ path: 'utils/storageState.json' }).catch(() => {});
        }

        await this.dismissPrimarySubscriptionModalIfPresent(6000);
    }

    /**
     * Navigates directly to an authenticated route using saved storageState, falling back to login once if needed.
     */
    async navigateAuthenticatedWithRecovery(
        url: string,
        readyLocator: Locator,
        email: string,
        password: string
    ) {
        const emailInput = this.page.getByPlaceholder('Email');
        const authAvatar = this.page.locator('.ant-dropdown-trigger').first();
        await this.navigateWithRecovery(url, readyLocator.or(emailInput).first());

        const onLoginPage =
            this.page.url().includes('/login') || (await emailInput.isVisible().catch(() => false));
        const hasAuthHeader = onLoginPage
            ? false
            : await authAvatar.waitFor({ state: 'visible', timeout: 3000 }).then(() => true).catch(() => false);

        if (onLoginPage || !hasAuthHeader) {
            await this.loginWithRecovery(email, password);
            await this.navigateWithRecovery(url, readyLocator);
        }

        await this.dismissPrimarySubscriptionModalIfPresent(2500);
    }

    async navigateToLanding() {
        await this.navigateWithRecovery('/', this.landingSendGiftCard);
        await this.dismissPrimarySubscriptionModalIfPresent(2500);
    }

    async navigateToSendGift() {
        await this.navigateWithRecovery('/m/send-gift?gift=true', this.sendGiftHeading);
    }

    async navigateToGiftPlanSelection() {
        await this.navigateWithRecovery('/product/OTU=?gift=true', this.pickPlanHeading);
        await this.dismissPrimarySubscriptionModalIfPresent(2500);
    }

    async navigateToGiftCustomize(
        url = '/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true'
    ) {
        await this.navigateWithRecovery(url, this.customizeHeading);
        await this.dismissPrimarySubscriptionModalIfPresent(2500);
    }

    async navigateToGiftSuccess(code = 'GIFT-GKMP-3SZ6-YHS4') {
        await this.navigateWithRecovery(`/?gift_success=true&code=${code}`, this.successHeading);
    }

    async navigateToRedeemWithCode(code = 'GIFT-GKMP-3SZ6-YHS4') {
        await this.navigateWithRecovery(`/m/redeem-gift?code=${code}`, this.redeemCodeInput);
    }

    async selectGiftPlan(planCard: Locator) {
        await this.dismissPrimarySubscriptionModalIfPresent(1500);
        const selectBtn = planCard.getByRole('button', { name: 'SELECT PLAN' });
        await selectBtn.waitFor({ state: 'visible', timeout: 15000 });
        await selectBtn.scrollIntoViewIfNeeded();
        await selectBtn.click();
    }

    async selectPersonalGiftPlan() {
        await this.selectGiftPlan(this.personalPlanCard);
    }

    async selectBusinessGiftPlan() {
        await this.selectGiftPlan(this.businessPlanCard);
    }

    async selectPromotionalGiftPlan() {
        await this.selectGiftPlan(this.promotionalPlanCard);
    }

    /**
     * Fills Stripe Cardholder Name (searching both main page and embedded Stripe iframes) and clicks Pay.
     */
    async fillStripeCardholderAndPay(cardholderName: string) {
        const frames = [this.page.mainFrame(), ...this.page.frames()];
        for (const frame of frames) {
            const nameInput = frame
                .locator('#billingName, input[name="billingName"], input[autocomplete="cc-name"]')
                .or(frame.getByPlaceholder(/First and last name/i))
                .or(frame.getByLabel(/cardholder name|name on card/i))
                .first();
            if (await nameInput.isVisible().catch(() => false)) {
                await nameInput.fill(cardholderName);
                break;
            }
        }

        for (const frame of [this.page.mainFrame(), ...this.page.frames()]) {
            const payBtn = frame
                .getByRole('button', { name: /^Pay$/i })
                .or(frame.locator('button.SubmitButton'))
                .first();
            if (await payBtn.isVisible().catch(() => false)) {
                await payBtn.scrollIntoViewIfNeeded();
                await payBtn.click();
                return;
            }
        }

        throw new Error('Stripe Pay button was not found on main frame or embedded Stripe iframes.');
    }

    async waitForStripeDeclineError(timeout = 20000): Promise<string> {
        const deadline = Date.now() + timeout;
        while (Date.now() < deadline) {
            for (const frame of [this.page.mainFrame(), ...this.page.frames()]) {
                const errLoc = frame.locator('#error-message, .FieldError, [role="alert"], .Error').first();
                if (await errLoc.isVisible().catch(() => false)) {
                    const txt = ((await errLoc.innerText().catch(() => '')) || '').trim();
                    if (txt.length > 0) return txt;
                }
            }
            await this.page.locator('.SubmitButton--processing').waitFor({ state: 'hidden', timeout: 500 }).catch(() => {});
        }
        return '';
    }

    async openConfirmPurchaseModal() {
        await this.proceedToCheckoutButton.waitFor({ state: 'visible', timeout: 15000 });
        await this.proceedToCheckoutButton.click();
        await this.confirmDialog.waitFor({ state: 'visible', timeout: 15000 });
    }

    async proceedToStripeCheckout(): Promise<{ status: number; payload: Record<string, unknown> | null }> {
        await this.openConfirmPurchaseModal();
        const checkoutPromise = this.page.waitForResponse(
            (resp) => resp.url().includes('/api/checkout/') && resp.request().method() === 'POST',
            { timeout: 30000 }
        );
        await this.confirmProceedButton.click();
        const resp = await checkoutPromise;
        expect(resp.status()).toBe(200);
        const rawPayload = resp.request().postData();
        const payload = rawPayload ? (JSON.parse(rawPayload) as Record<string, unknown>) : null;
        await this.page.waitForURL(/checkout\.stripe\.com/i, { timeout: 45000 });
        return { status: resp.status(), payload };
    }

    /**
     * Intercepts `POST /api/checkout/` locally (returning a mock 400) so billing payload tests
     * verify exact request JSON without spawning live Stripe sessions.
     */
    async captureCheckoutPayloadWithoutStripe(): Promise<Record<string, unknown>> {
        let capturedRaw: string | null = null;
        const routePattern = '**/api/checkout/**';
        const handler = async (route: import('@playwright/test').Route) => {
            if (route.request().method() === 'POST') {
                capturedRaw = route.request().postData();
                await route.fulfill({
                    status: 400,
                    contentType: 'application/json',
                    body: JSON.stringify({ error: 'intercepted-for-payload-check' }),
                });
            } else {
                await route.continue();
            }
        };

        await this.page.route(routePattern, handler);
        try {
            await this.openConfirmPurchaseModal();
            const reqPromise = this.page.waitForRequest(
                (req) => req.url().includes('/api/checkout/') && req.method() === 'POST',
                { timeout: 15000 }
            );
            await this.confirmProceedButton.click();
            await reqPromise;
            expect(capturedRaw, 'POST /api/checkout/ payload was missing').toBeTruthy();
            return JSON.parse(capturedRaw!) as Record<string, unknown>;
        } finally {
            await this.page.unroute(routePattern, handler);
        }
    }

    async verifyCopyCodeCopiesToClipboard(expectedCode: string) {
        await this.page.context().grantPermissions(['clipboard-read', 'clipboard-write'], {
            origin: 'https://staging.bluknox.com',
        });
        await expect(this.copyCodeButton).toBeVisible();
        await this.copyCodeButton.click();
        await expect(this.copiedCodeButton).toBeVisible({ timeout: 5000 });
        const clipboardText = await this.page.evaluate(() => navigator.clipboard.readText());
        expect(clipboardText.trim()).toBe(expectedCode);
    }

    /**
     * Verifies the Gift Purchase Successful dialog details, clipboard Copy Code behavior,
     * returns the generated gift code, and clicks Done.
     */
    async assertAndCloseGiftSuccessModal(): Promise<string> {
        await expect(this.successDialog).toBeVisible({ timeout: 20000 });
        await expect(this.successHeading).toBeVisible();

        const generatedCode = (await this.successCodeSpan.innerText()).trim();
        expect(generatedCode).toMatch(/^GIFT-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
        await this.verifyCopyCodeCopiesToClipboard(generatedCode);
        await expect(this.successRedeemLinks).toHaveCount(2);
        await expect(this.successRedeemLinks.first()).toHaveAttribute(
            'href',
            new RegExp(`/m/redeem-gift\\?code=${generatedCode}`)
        );
        await expect(this.receiptSentText).toBeVisible();

        await this.successDoneButton.click();
        await expect(this.successDialog).toBeHidden();
        await expect(this.page).toHaveURL(/https:\/\/staging\.bluknox\.com\/$/);
        return generatedCode;
    }
}
