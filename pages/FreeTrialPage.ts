import { Page, Locator, Response, Route, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export interface TrialSignupInput {
    firstName: string;
    lastName: string;
    email: string;
    country: string;
    password: string;
    confirmPassword?: string;
}

export const FREE_TRIAL_FEATURES = [
    'Easy encryption on your PC and phone',
    '2 GB of cloud storage space',
    'BluKnox app on one mobile device',
    'Offline access to secure data',
    'Absolute Privacy Shield (APS) data sharing',
    'No constraint on amount of locally encrypted data',
] as const;

export const PASSWORD_REQUIREMENT_LABELS = [
    'At least 12 characters',
    'One uppercase letter',
    'One lowercase letter',
    'One number',
    'One special character',
] as const;

export class FreeTrialPage extends BasePage {
    // Landing Page Entry CTAs
    readonly headerStartFreeTrialLink: Locator;
    readonly heroProtectFreeLink: Locator;
    readonly bottomProtectFreeLink: Locator;
    readonly freeTrialUsersCard: Locator;

    // Free Trial Presentation Page (/free-trial/OTU=)
    readonly trialDurationBadge: Locator;
    readonly noCardBadge: Locator;
    readonly mainHeading: Locator;
    readonly subtitle: Locator;
    readonly instantActivationLabel: Locator;
    readonly totalDueText: Locator;
    readonly startTrialCtaButton: Locator;
    readonly featuresHeading: Locator;

    // Express Activation Modal (div[role="dialog"].express-auth-modal)
    readonly expressDialog: Locator;
    readonly expressModalTitle: Locator;
    readonly expressModalSubtitle: Locator;
    readonly expressModalCloseButton: Locator;
    readonly createAccountTabButton: Locator;
    readonly signInTabButton: Locator;

    // Express Modal -> Tab 1: Create Account
    readonly signupFirstNameInput: Locator;
    readonly signupLastNameInput: Locator;
    readonly signupEmailInput: Locator;
    readonly signupCountryInput: Locator;
    readonly signupPasswordInput: Locator;
    readonly signupConfirmPasswordInput: Locator;
    readonly signupPasswordEyeToggles: Locator;
    readonly createAccountSubmitButton: Locator;
    readonly footerSignInButton: Locator;

    // Express Modal -> Tab 2: Sign In
    readonly loginEmailInput: Locator;
    readonly loginPasswordInput: Locator;
    readonly forgotPasswordButton: Locator;
    readonly signInSubmitButton: Locator;
    readonly footerCreateAccountButton: Locator;

    // Post-Activation Welcome Modal (div[role="dialog"].trial-activation-modal)
    readonly welcomeDialog: Locator;
    readonly welcomeBadge: Locator;
    readonly welcomeHeading: Locator;
    readonly welcomePlanText: Locator;
    readonly welcomeStorageText: Locator;
    readonly welcomeTotalDueText: Locator;
    readonly goToOrdersButton: Locator;
    readonly welcomeBottomCloseButton: Locator;
    readonly welcomeXCloseButton: Locator;

    // Authenticated Ineligible Guard Modal (Free Trial Already Used)
    readonly alreadyUsedDialog: Locator;
    readonly alreadyUsedHeading: Locator;
    readonly viewPlansButton: Locator;
    readonly returnHomeButton: Locator;
    readonly contactSupportLink: Locator;

    // Order History (/orders)
    readonly ordersHeading: Locator;
    readonly ordersProductTitle: Locator;
    readonly ordersTrialingTag: Locator;
    readonly ordersTierTag: Locator;
    readonly ordersPurchasedText: Locator;
    readonly ordersExpiresText: Locator;
    readonly ordersShowProductKeyButton: Locator;
    readonly ordersProductKeyCode: Locator;
    readonly ordersCopyKeyIcon: Locator;
    readonly ordersHideKeyIcon: Locator;
    readonly ordersDownloadButton: Locator;
    readonly ordersMoreButton: Locator;
    readonly ordersChangeDeviceMenuItem: Locator;

    constructor(page: Page) {
        super(page);

        // Landing entry points
        this.headerStartFreeTrialLink = page.getByRole('banner').getByRole('link', { name: 'Start Free Trial' });
        this.heroProtectFreeLink = page.getByRole('link', { name: 'Protect your files free →' }).first();
        this.bottomProtectFreeLink = page.getByRole('link', { name: 'Protect your files free →' }).last();
        this.freeTrialUsersCard = page.getByRole('link', { name: /Free Trial Users/i });

        // Presentation page
        this.trialDurationBadge = page.getByText('30-Day Free Trial', { exact: true });
        this.noCardBadge = page.getByText('No Credit Card Required', { exact: true });
        this.mainHeading = page.getByRole('heading', { name: 'Start your free trial today', level: 1 });
        this.subtitle = page.getByText(/Get full access to BluKnox Gold for 30 days/i);
        this.instantActivationLabel = page.getByText('Instant Trial Activation');
        this.totalDueText = page.getByText('Total Due Today: $0.00');
        this.startTrialCtaButton = page.getByRole('button', { name: /START 30-DAY FREE TRIAL/i });
        this.featuresHeading = page.getByRole('heading', { name: /following major BluKnox features/i, level: 2 });

        // Express modal
        this.expressDialog = page.locator('div[role="dialog"].express-auth-modal');
        this.expressModalTitle = this.expressDialog.locator('h2');
        this.expressModalSubtitle = this.expressDialog.locator('p').first();
        this.expressModalCloseButton = this.expressDialog.locator('button.ant-modal-close');
        this.createAccountTabButton = this.expressDialog.getByRole('button', { name: 'Create Account', exact: true });
        this.signInTabButton = this.expressDialog.getByRole('button', { name: 'Sign In', exact: true });

        // Tab 1: Create Account (Password input has no native id; scope by placeholder inside expressDialog)
        this.signupFirstNameInput = page.locator('#expressSignup_first_name');
        this.signupLastNameInput = page.locator('#expressSignup_last_name');
        this.signupEmailInput = page.locator('#expressSignup_email');
        this.signupCountryInput = page.locator('#expressSignup_country');
        this.signupPasswordInput = this.expressDialog.getByPlaceholder('Password', { exact: true });
        this.signupConfirmPasswordInput = page.locator('#expressSignup_confirmPassword');
        this.signupPasswordEyeToggles = this.expressDialog.locator('.ant-input-password-icon');
        this.createAccountSubmitButton = this.expressDialog.getByRole('button', { name: 'Create Account & Continue' });
        this.footerSignInButton = this.expressDialog.getByRole('button', { name: 'Sign in', exact: true });

        // Tab 2: Sign In
        this.loginEmailInput = page.locator('#expressLogin_email');
        this.loginPasswordInput = page.locator('#expressLogin_password');
        this.forgotPasswordButton = this.expressDialog.getByRole('button', { name: 'Forgot password?' });
        this.signInSubmitButton = this.expressDialog.getByRole('button', { name: 'Sign In & Start Free Trial' });
        this.footerCreateAccountButton = this.expressDialog.getByRole('button', { name: 'Create an account', exact: true });

        // Post-activation Welcome modal
        this.welcomeDialog = page.locator('div[role="dialog"].trial-activation-modal');
        this.welcomeBadge = this.welcomeDialog.getByText('30-Day Free Trial Active', { exact: true });
        this.welcomeHeading = this.welcomeDialog.getByRole('heading', { name: 'Welcome to BluKnox!', level: 3 });
        this.welcomePlanText = this.welcomeDialog.getByText('BluKnox Gold Personal Plan (per user)', { exact: true });
        this.welcomeStorageText = this.welcomeDialog.getByText('2 GB Included', { exact: true });
        this.welcomeTotalDueText = this.welcomeDialog.getByText('$0.00', { exact: true });
        this.goToOrdersButton = this.welcomeDialog.getByRole('button', { name: /Go to Download & Order History/i });
        this.welcomeBottomCloseButton = this.welcomeDialog.locator('button:has-text("Close")');
        this.welcomeXCloseButton = this.welcomeDialog.locator('button.ant-modal-close');

        // Blocking guard modal for authenticated ineligible users
        this.alreadyUsedDialog = page.getByRole('dialog').filter({ hasText: 'Free Trial Already Used' });
        this.alreadyUsedHeading = this.alreadyUsedDialog.getByRole('heading', { name: 'Free Trial Already Used', level: 2 });
        this.viewPlansButton = this.alreadyUsedDialog.getByRole('button', { name: 'View Subscription Plans' });
        this.returnHomeButton = this.alreadyUsedDialog.getByRole('button', { name: 'Return to Home' });
        this.contactSupportLink = this.alreadyUsedDialog.getByRole('link', { name: 'Contact BluKnox Support' });

        // Order History (/orders)
        this.ordersHeading = page.getByRole('heading', { name: 'Order History', level: 4 });
        this.ordersProductTitle = page.getByRole('heading', { name: 'BluKnox Gold', level: 3 });
        this.ordersTrialingTag = page.getByText('Trialing', { exact: true });
        this.ordersTierTag = page.getByText('Personal Plan (per user)', { exact: true });
        this.ordersPurchasedText = page.getByText(/^Purchased /);
        this.ordersExpiresText = page.getByText(/^Expires /);
        this.ordersShowProductKeyButton = page.getByRole('button', { name: /Show Product Key/i });
        this.ordersProductKeyCode = page.locator('code').first();
        this.ordersCopyKeyIcon = page.getByRole('img', { name: 'copy' });
        this.ordersHideKeyIcon = page.getByRole('img', { name: 'eye-invisible' });
        this.ordersDownloadButton = page.getByRole('button', { name: /Download/i });
        this.ordersMoreButton = page.getByRole('button', { name: 'more' });
        this.ordersChangeDeviceMenuItem = page.getByRole('menuitem', { name: /Change Device/i });
    }

    /**
     * Navigates to `url` and races `readyLocator` visibility against CloudFront asset/module failures
     * (`text/html` MIME on `/assets/*.js` or module `SyntaxError`/`TypeError`), clearing cache and retrying
     * with bounded backoff on broken loads.
     */
    async navigateWithRecovery(url: string, readyLocator: Locator, maxAttempts = 6, attemptTimeoutMs = 15000) {
        let lastOutcome: 'ready' | 'timeout' | 'bad_asset' = 'timeout';
        let lastBadAssetDetail = '';

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            if (attempt > 0) {
                await this.clearBrowserCacheSafely();
                const backoffMs =
                    lastOutcome === 'bad_asset'
                        ? Math.min(2000 * attempt, 8000)
                        : Math.min(1000 * attempt, 3000);
                await this.page.waitForTimeout(backoffMs);
            }

            let resolveBadAsset!: () => void;
            const badAssetPromise = new Promise<'bad_asset'>((resolve) => {
                resolveBadAsset = () => resolve('bad_asset');
            });

            const onAssetResponse = (resp: Response) => {
                if (resp.request().resourceType() === 'script' || /\/assets\/.*\.js/i.test(resp.url())) {
                    const ct = resp.headers()['content-type'] || '';
                    if (resp.status() >= 400 || ct.includes('text/html')) {
                        lastBadAssetDetail = `${resp.status()} (${ct || 'unknown'}) for ${resp.url()}`;
                        resolveBadAsset();
                    }
                }
            };
            const onPageError = (err: Error) => {
                if (/Unexpected token '<'|Failed to fetch dynamically imported module/i.test(err.message)) {
                    lastBadAssetDetail = err.message;
                    resolveBadAsset();
                }
            };

            const shouldBustAssets = attempt > 0 && lastOutcome === 'bad_asset';
            const assetRouteHandler = async (route: Route) => {
                const req = route.request();
                const reqUrl = req.url();
                if (req.resourceType() === 'script' && !/[?&]cb=/.test(reqUrl)) {
                    const sep = reqUrl.includes('?') ? '&' : '?';
                    await route.continue({
                        url: `${reqUrl}${sep}cb=${Date.now()}`,
                        headers: {
                            ...req.headers(),
                            'cache-control': 'no-cache',
                            pragma: 'no-cache',
                        },
                    });
                    return;
                }
                await route.continue();
            };

            const assetPattern = /^https:\/\/[^/]*bluknox\.com\/.*\.js/i;
            this.page.on('response', onAssetResponse);
            this.page.on('pageerror', onPageError);
            if (shouldBustAssets) {
                await this.page.route(assetPattern, assetRouteHandler);
            }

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

                if (lastOutcome === 'ready') {
                    return;
                }
            } finally {
                if (shouldBustAssets) {
                    await this.page.unroute(assetPattern, assetRouteHandler);
                }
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

    async navigateToLanding() {
        await this.navigateWithRecovery('/', this.headerStartFreeTrialLink);
    }

    async navigateToPresentation(route = '/free-trial/OTU=') {
        await this.navigateWithRecovery(route, this.mainHeading);
    }

    async navigateToPresentationExpectingGuard(route = '/free-trial/OTU=') {
        await this.navigateWithRecovery(route, this.alreadyUsedDialog);
    }

    async openExpressModal() {
        await this.startTrialCtaButton.waitFor({ state: 'visible', timeout: 15000 });
        await this.startTrialCtaButton.click();
        await this.expressDialog.waitFor({ state: 'visible', timeout: 15000 });
    }

    async switchToSignInTab() {
        await this.signInTabButton.click();
        await this.loginEmailInput.waitFor({ state: 'visible', timeout: 10000 });
    }

    async switchToCreateAccountTab() {
        await this.createAccountTabButton.click();
        await this.signupFirstNameInput.waitFor({ state: 'visible', timeout: 10000 });
    }

    async closeExpressModal() {
        await this.expressModalCloseButton.click();
        await this.expressDialog.waitFor({ state: 'hidden', timeout: 10000 });
    }

    /**
     * Filters and selects a country from the Ant Design Select dropdown.
     * AntD renders role="option" only on hidden virtual-list nodes; clickable options use .ant-select-item-option.
     */
    async filterAndSelectCountry(searchText: string, countryTitle: string) {
        await this.signupCountryInput.click();
        await this.signupCountryInput.fill(searchText);
        const option = this.page.locator(`.ant-select-dropdown:visible .ant-select-item-option[title="${countryTitle}"]`);
        await option.waitFor({ state: 'visible', timeout: 10000 });
        await option.click();
    }

    async getVisibleCountryOptions(): Promise<string[]> {
        const options = this.page.locator('.ant-select-dropdown:visible .ant-select-item-option');
        await options.first().waitFor({ state: 'visible', timeout: 10000 });
        return options.allInnerTexts();
    }

    async fillCreateAccountForm(data: TrialSignupInput) {
        await this.signupFirstNameInput.fill(data.firstName);
        await this.signupLastNameInput.fill(data.lastName);
        await this.signupEmailInput.fill(data.email);
        await this.filterAndSelectCountry(data.country, data.country);
        await this.signupPasswordInput.fill(data.password);
        await this.signupConfirmPasswordInput.fill(data.confirmPassword ?? data.password);
    }

    async submitCreateAccount() {
        await this.createAccountSubmitButton.click();
    }

    async fillSignInForm(email: string, password: string) {
        await this.loginEmailInput.fill(email);
        await this.loginPasswordInput.fill(password);
    }

    async submitSignIn() {
        await this.signInSubmitButton.click();
    }

    async isPasswordRuleSatisfied(ruleText: string): Promise<boolean> {
        const item = this.expressDialog.locator('li', { hasText: ruleText });
        return (await item.locator('[aria-label="check-circle"]').count()) > 0;
    }

    async getFormHelpErrors(): Promise<string[]> {
        const errors = this.expressDialog.locator('.ant-form-item-explain-error');
        const texts = await errors.allInnerTexts();
        return texts.map((t) => t.trim()).filter(Boolean);
    }

    /**
     * Provisions a brand-new user and activates the 30-day free trial via the Express modal.
     */
    async createTrialAccountAndWaitForWelcome(overrides: Partial<TrialSignupInput> = {}): Promise<TrialSignupInput> {
        const suffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        const user: TrialSignupInput = {
            firstName: overrides.firstName ?? 'free',
            lastName: overrides.lastName ?? 'User',
            email: overrides.email ?? `free-user-auto-${suffix}@yopmail.com`,
            country: overrides.country ?? 'Albania',
            password: overrides.password ?? 'Test@1234567',
        };

        await this.navigateToPresentation('/free-trial/OTU=');
        await this.openExpressModal();
        await this.fillCreateAccountForm(user);
        await this.submitCreateAccount();
        await this.welcomeHeading.waitFor({ state: 'visible', timeout: 45000 });
        return user;
    }
}
