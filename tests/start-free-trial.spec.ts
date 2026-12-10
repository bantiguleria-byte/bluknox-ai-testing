import { test, expect } from '@playwright/test';
import {
    FreeTrialPage,
    FREE_TRIAL_FEATURES,
    PASSWORD_REQUIREMENT_LABELS,
    TrialSignupInput,
} from '../pages/FreeTrialPage';
import { SignupPage } from '../pages/SignupPage';

function makeDisposableUser(prefix: string): TrialSignupInput {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    return {
        firstName: 'free',
        lastName: 'User',
        email: `${prefix}_${suffix}@yopmail.com`,
        country: 'Albania',
        password: 'Test@1234567',
    };
}

test.describe('Start Free Trial Module', () => {
    test.describe('Unauthenticated Start Free Trial Flow', () => {
        test.use({ storageState: { cookies: [], origins: [] } });

        let freeTrialPage: FreeTrialPage;

        test.beforeEach(async ({ page }) => {
            freeTrialPage = new FreeTrialPage(page);
        });

        test.describe('Positive Test Cases', () => {
            test('TC-SFT-001: Landing Page Entry CTAs Navigate to /free-trial/OTU= & Info Page', async ({ page }) => {
                await freeTrialPage.navigateToLanding();

                // Wait for /api/products/?tag=bluknox to hydrate CTA href from /free-trial/default -> /free-trial/OTU=
                await expect(freeTrialPage.headerStartFreeTrialLink).toHaveAttribute('href', '/free-trial/OTU=', { timeout: 15000 });
                await freeTrialPage.headerStartFreeTrialLink.click();
                await expect(page).toHaveURL(/\/free-trial\/OTU=$/);
                await expect(freeTrialPage.mainHeading).toBeVisible();

                await freeTrialPage.navigateToLanding();
                await expect(freeTrialPage.heroProtectFreeLink).toHaveAttribute('href', '/free-trial/OTU=', { timeout: 15000 });
                await freeTrialPage.heroProtectFreeLink.click();
                await expect(page).toHaveURL(/\/free-trial\/OTU=$/);

                await freeTrialPage.navigateToLanding();
                await expect(freeTrialPage.bottomProtectFreeLink).toHaveAttribute('href', '/free-trial/OTU=', { timeout: 15000 });
                await freeTrialPage.bottomProtectFreeLink.scrollIntoViewIfNeeded();
                await freeTrialPage.bottomProtectFreeLink.click();
                await expect(page).toHaveURL(/\/free-trial\/OTU=$/);

                await freeTrialPage.navigateToLanding();
                await freeTrialPage.freeTrialUsersCard.click();
                await expect(page).toHaveURL(/\/m\/free-trial-info$/);
                await expect(page.getByText(/Free Trial Resources/i)).toBeVisible({ timeout: 15000 });
            });

            test('TC-SFT-002: Free Trial Presentation Page Badges, $0.00 Card & 6 Features Display', async ({ page }) => {
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');

                await expect(freeTrialPage.trialDurationBadge).toBeVisible();
                await expect(freeTrialPage.noCardBadge).toBeVisible();
                await expect(freeTrialPage.mainHeading).toBeVisible();
                await expect(freeTrialPage.subtitle).toBeVisible();
                await expect(freeTrialPage.instantActivationLabel).toBeVisible();
                await expect(freeTrialPage.totalDueText).toBeVisible();
                await expect(page.getByText(/30 days full access/i)).toBeVisible();
                await expect(freeTrialPage.startTrialCtaButton).toBeVisible();
                await expect(freeTrialPage.featuresHeading).toBeVisible();

                for (const featureText of FREE_TRIAL_FEATURES) {
                    await expect(page.getByText(featureText, { exact: true })).toBeVisible();
                }
            });

            test('TC-SFT-003: Express Modal Open, Tab Switching (Create Account <-> Sign In) & Close (X)', async ({ page }) => {
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();

                await expect(page).toHaveURL(/\/free-trial\/OTU=$/);
                await expect(freeTrialPage.expressModalTitle).toHaveText('Start Your Free Trial');
                await expect(freeTrialPage.expressModalSubtitle).toHaveText('Create your BluKnox account in seconds');
                await expect(freeTrialPage.signupFirstNameInput).toBeVisible();

                await freeTrialPage.switchToSignInTab();
                await expect(freeTrialPage.expressModalTitle).toHaveText('Welcome Back');
                await expect(freeTrialPage.expressModalSubtitle).toHaveText('Sign in to continue your free trial');
                await expect(freeTrialPage.loginEmailInput).toBeVisible();
                await expect(freeTrialPage.loginPasswordInput).toBeVisible();

                await freeTrialPage.switchToCreateAccountTab();
                await expect(freeTrialPage.expressModalTitle).toHaveText('Start Your Free Trial');

                await freeTrialPage.closeExpressModal();
                await expect(freeTrialPage.expressDialog).toHaveCount(0);
            });

            test('TC-SFT-004: Live Password Requirements Checklist & Eye-Toggle Visibility', async () => {
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();

                for (const rule of PASSWORD_REQUIREMENT_LABELS) {
                    expect(await freeTrialPage.isPasswordRuleSatisfied(rule)).toBe(false);
                }

                await freeTrialPage.signupPasswordInput.fill('a');
                expect(await freeTrialPage.isPasswordRuleSatisfied('One lowercase letter')).toBe(true);
                expect(await freeTrialPage.isPasswordRuleSatisfied('At least 12 characters')).toBe(false);

                await freeTrialPage.signupPasswordInput.fill('Test@1234567');
                for (const rule of PASSWORD_REQUIREMENT_LABELS) {
                    expect(await freeTrialPage.isPasswordRuleSatisfied(rule)).toBe(true);
                }

                // Verify password & confirm password eye toggles switch input type
                await expect(freeTrialPage.signupPasswordInput).toHaveAttribute('type', 'password');
                await freeTrialPage.signupPasswordEyeToggles.nth(0).click();
                await expect(freeTrialPage.signupPasswordInput).toHaveAttribute('type', 'text');

                await expect(freeTrialPage.signupConfirmPasswordInput).toHaveAttribute('type', 'password');
                await freeTrialPage.signupPasswordEyeToggles.nth(1).click();
                await expect(freeTrialPage.signupConfirmPasswordInput).toHaveAttribute('type', 'text');
            });

            test('TC-SFT-005: End-to-End Free Trial Activation (No Card Required) -> Welcome to BluKnox! -> /orders (Trialing)', async ({ page }) => {
                const user = makeDisposableUser('free-sft-005');
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();
                await freeTrialPage.fillCreateAccountForm(user);

                const signupPromise = page.waitForResponse(
                    (resp) => resp.url().includes('/api/auth/signup/') && resp.request().method() === 'POST',
                    { timeout: 25000 }
                );
                const checkoutPromise = page.waitForResponse(
                    (resp) => resp.url().includes('/api/checkout/') && resp.request().method() === 'POST',
                    { timeout: 25000 }
                );

                await freeTrialPage.submitCreateAccount();

                const signupResp = await signupPromise;
                expect(signupResp.status()).toBe(201);
                const checkoutResp = await checkoutPromise;
                expect(checkoutResp.status()).toBe(200);

                // Verify no card / Stripe form appears; Welcome modal opens directly
                await expect(page).not.toHaveURL(/stripe\.com|\/checkout/i);
                await expect(freeTrialPage.welcomeDialog).toBeVisible({ timeout: 20000 });
                await expect(freeTrialPage.welcomeBadge).toBeVisible({ timeout: 15000 });
                await expect(freeTrialPage.welcomeHeading).toBeVisible({ timeout: 15000 });
                await expect(freeTrialPage.welcomePlanText).toBeVisible();
                await expect(freeTrialPage.welcomeStorageText).toBeVisible();
                await expect(freeTrialPage.welcomeTotalDueText).toBeVisible();

                await freeTrialPage.goToOrdersButton.click();
                await page.waitForURL(/\/orders$/, { timeout: 20000 });

                const ordersLoaded = await freeTrialPage.ordersHeading
                    .waitFor({ state: 'visible', timeout: 15000 })
                    .then(() => true)
                    .catch(() => false);
                if (!ordersLoaded) {
                    await freeTrialPage.navigateWithRecovery('/orders', freeTrialPage.ordersHeading);
                }

                await expect(freeTrialPage.ordersHeading).toBeVisible({ timeout: 15000 });
                await expect(freeTrialPage.ordersProductTitle).toBeVisible();
                await expect(freeTrialPage.ordersTrialingTag).toBeVisible();
                await expect(freeTrialPage.ordersTierTag).toBeVisible();
                await expect(freeTrialPage.ordersPurchasedText).toBeVisible();
                await expect(freeTrialPage.ordersExpiresText).toBeVisible();
                await expect(freeTrialPage.ordersShowProductKeyButton).toBeVisible();
                await expect(freeTrialPage.ordersDownloadButton).toBeVisible();
            });

            test('TC-SFT-006: Existing Eligible User Sign-In via Express Modal & Forgot password? Trigger', async ({ page }) => {
                // Provision a fresh non-trialed user via /signup, then clear session to test Express Sign In
                const signupPage = new SignupPage(page);
                const eligibleUser = await signupPage.registerNewUser({
                    email: `free-eligible-${Date.now()}@yopmail.com`,
                });

                await page.context().clearCookies();
                await page.evaluate(() => {
                    localStorage.clear();
                    sessionStorage.clear();
                });

                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();
                await freeTrialPage.switchToSignInTab();

                // Verify Forgot password? routes to password recovery
                await freeTrialPage.forgotPasswordButton.click();
                await expect(page).toHaveURL(/\/forgot-password/);

                // Return to Express modal Sign In tab and activate trial
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();
                await freeTrialPage.switchToSignInTab();
                await freeTrialPage.fillSignInForm(eligibleUser.email, eligibleUser.password);

                const checkoutPromise = page.waitForResponse(
                    (resp) => resp.url().includes('/api/checkout/') && resp.request().method() === 'POST',
                    { timeout: 25000 }
                );
                await freeTrialPage.submitSignIn();

                const checkoutResp = await checkoutPromise;
                expect(checkoutResp.status()).toBe(200);
                await expect(freeTrialPage.welcomeDialog).toBeVisible({ timeout: 20000 });
            });

            test('TC-SFT-007: Welcome to BluKnox! Modal Dismissal Keeps User Authenticated', async ({ page }) => {
                await freeTrialPage.createTrialAccountAndWaitForWelcome();

                await freeTrialPage.welcomeBottomCloseButton.click();
                await expect(freeTrialPage.welcomeDialog).toBeHidden();
                await expect(page).toHaveURL(/\/free-trial\/OTU=/);

                // Header reflects authenticated state (no Sign Up button)
                await expect(page.getByRole('banner').getByRole('button', { name: 'Sign Up' })).toHaveCount(0);

                await freeTrialPage.navigateWithRecovery('/orders', freeTrialPage.ordersHeading);
                await expect(freeTrialPage.ordersProductTitle).toBeVisible({ timeout: 15000 });
                await expect(freeTrialPage.ordersTrialingTag).toBeVisible({ timeout: 15000 });
            });

            test('TC-SFT-008: Country of Residence Search & Filtering in Express Signup Combobox', async ({ page }) => {
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();

                await freeTrialPage.signupCountryInput.click();
                await freeTrialPage.signupCountryInput.fill('Uni');

                const filteredOptions = await freeTrialPage.getVisibleCountryOptions();
                expect(filteredOptions).toContain('United States');
                expect(filteredOptions).toContain('United Kingdom');
                expect(filteredOptions).toContain('United Arab Emirates');
                expect(filteredOptions.every((c) => /uni/i.test(c))).toBe(true);

                await page.locator('.ant-select-dropdown:visible .ant-select-item-option[title="United States"]').click();
                await expect(freeTrialPage.expressDialog.locator('.ant-select-selection-item')).toHaveAttribute('title', 'United States');
            });

            test('TC-SFT-009: /orders Trial Card Interactions (Show Product Key & more Menu)', async ({ page }) => {
                await freeTrialPage.createTrialAccountAndWaitForWelcome();
                await freeTrialPage.goToOrdersButton.click();
                await expect(page).toHaveURL(/\/orders$/);
                await expect(freeTrialPage.ordersProductTitle).toBeVisible({ timeout: 15000 });

                await freeTrialPage.ordersShowProductKeyButton.click();
                await expect(freeTrialPage.ordersProductKeyCode).toBeVisible();
                expect((await freeTrialPage.ordersProductKeyCode.innerText()).trim().length).toBeGreaterThan(0);
                await expect(freeTrialPage.ordersCopyKeyIcon).toBeVisible();
                await expect(freeTrialPage.ordersHideKeyIcon).toBeVisible();

                await freeTrialPage.ordersMoreButton.click();
                await expect(freeTrialPage.ordersChangeDeviceMenuItem).toBeVisible();
                await expect(freeTrialPage.ordersChangeDeviceMenuItem).toHaveAttribute('aria-disabled', 'true');
            });
        });

        test.describe('Negative Test Cases', () => {
            test('TC-SFT-NEG-001: Create Account Empty Submission Mandatory Field Validation', async () => {
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();
                await freeTrialPage.submitCreateAccount();

                const errors = await freeTrialPage.getFormHelpErrors();
                expect(errors).toContain('Please input first name');
                expect(errors).toContain('Please input last name');
                expect(errors).toContain('Please input email');
                expect(errors).toContain('Please select your country');
                expect(errors).toContain('Please input password');
                expect(errors).toContain('Password does not meet all requirements.');
                expect(errors).toContain('Please confirm password');
            });

            test('TC-SFT-NEG-002: Create Account Invalid Email, Weak Password & Password Mismatch', async () => {
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();

                await freeTrialPage.signupEmailInput.fill('invalid');
                await freeTrialPage.signupPasswordInput.fill('abc');
                await freeTrialPage.signupConfirmPasswordInput.fill('xyz');
                await freeTrialPage.submitCreateAccount();

                const errors = await freeTrialPage.getFormHelpErrors();
                expect(errors).toContain('Please enter a valid email');
                expect(errors).toContain('Password does not meet all requirements.');
                expect(errors).toContain('Passwords do not match');
            });

            test('TC-SFT-NEG-004: Sign In Empty Submission & Invalid Email Validation', async () => {
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();
                await freeTrialPage.switchToSignInTab();
                await freeTrialPage.submitSignIn();

                let errors = await freeTrialPage.getFormHelpErrors();
                expect(errors).toContain('Please input email');
                expect(errors).toContain('Please input password');

                await freeTrialPage.loginEmailInput.fill('invalid');
                await freeTrialPage.loginPasswordInput.fill('Test@1234567');
                await freeTrialPage.submitSignIn();

                errors = await freeTrialPage.getFormHelpErrors();
                expect(errors).toContain('Please enter a valid email');
            });

            test.describe('Backend Error Verification (Disposable Trial Account)', () => {
                let existingTrialUser: TrialSignupInput;

                test.beforeAll(async ({ browser }) => {
                    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
                    const setupPage = await context.newPage();
                    const setupTrialPage = new FreeTrialPage(setupPage);
                    try {
                        existingTrialUser = await setupTrialPage.createTrialAccountAndWaitForWelcome({
                            email: `free-sft-neg-${Date.now()}@yopmail.com`,
                        });
                    } finally {
                        await context.close();
                    }
                });

                test('TC-SFT-NEG-003: Create Account Duplicate Email Registration Error Handling', async ({ page }) => {
                    await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                    await freeTrialPage.openExpressModal();
                    await freeTrialPage.fillCreateAccountForm(existingTrialUser);

                    const signupPromise = page.waitForResponse(
                        (resp) => resp.url().includes('/api/auth/signup/') && resp.request().method() === 'POST',
                        { timeout: 20000 }
                    );
                    await freeTrialPage.submitCreateAccount();

                    const resp = await signupPromise;
                    expect(resp.status()).toBe(400);
                    await expect(page.locator('.ant-message-notice-error').getByText('user with this email already exists.').first()).toBeVisible({ timeout: 10000 });
                    await expect(freeTrialPage.expressDialog).toBeVisible();
                });

                test('TC-SFT-NEG-004B: Sign In Wrong Credentials Error Toast', async ({ page }) => {
                    await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                    await freeTrialPage.openExpressModal();
                    await freeTrialPage.switchToSignInTab();
                    await freeTrialPage.fillSignInForm(existingTrialUser.email, 'WrongPass@1234');

                    const loginPromise = page.waitForResponse(
                        (resp) => resp.url().includes('/api/auth/login/') && resp.request().method() === 'POST',
                        { timeout: 20000 }
                    );
                    await freeTrialPage.submitSignIn();

                    const resp = await loginPromise;
                    expect(resp.status()).toBe(400);
                    await expect(page.locator('.ant-message-notice-error').getByText(/Invalid credentials/i).first()).toBeVisible({ timeout: 10000 });
                    await expect(freeTrialPage.expressDialog).toBeVisible();
                });

                test('TC-SFT-NEG-005: Repeat Free Trial Prevention When Ineligible User Signs In', async ({ page }) => {
                    await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                    await freeTrialPage.openExpressModal();
                    await freeTrialPage.switchToSignInTab();
                    await freeTrialPage.fillSignInForm(existingTrialUser.email, existingTrialUser.password);

                    const loginPromise = page.waitForResponse(
                        (resp) => resp.url().includes('/api/auth/login/') && resp.request().method() === 'POST',
                        { timeout: 20000 }
                    );
                    const checkoutPromise = page.waitForResponse(
                        (resp) => resp.url().includes('/api/checkout/') && resp.request().method() === 'POST',
                        { timeout: 20000 }
                    );

                    await freeTrialPage.submitSignIn();

                    expect((await loginPromise).status()).toBe(200);
                    const checkoutResp = await checkoutPromise;
                    expect(checkoutResp.status()).toBe(400);

                    await expect(
                        page.locator('.ant-message-notice-error').getByText(/You are not eligible for a free trial/i).first()
                    ).toBeVisible({ timeout: 10000 });
                    await expect(freeTrialPage.alreadyUsedDialog).toBeVisible({ timeout: 15000 });
                });
            });
        });

        test.describe('Edge Cases', () => {
            test('TC-SFT-EDGE-001: Missing / Malformed Route Hash Fallback (/free-trial/ & /free-trial/INVALID123)', async ({ page }) => {
                await freeTrialPage.navigateToPresentation('/free-trial/');
                await expect(freeTrialPage.mainHeading).toBeVisible();
                await expect(freeTrialPage.totalDueText).toBeVisible();
                await expect(freeTrialPage.startTrialCtaButton).toBeVisible();

                await freeTrialPage.navigateToPresentation('/free-trial/INVALID123');
                await expect(freeTrialPage.mainHeading).toBeVisible();
                await expect(freeTrialPage.totalDueText).toBeVisible();
                await expect(freeTrialPage.startTrialCtaButton).toBeVisible();
                await expect(page.getByText(/Unexpected Application Error/i)).toHaveCount(0);
            });

            test('TC-SFT-EDGE-002: Password 11-vs-12 Boundary & Tab-Switch Input Carryover Behavior', async () => {
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();

                // 11 characters with all char classes -> length rule remains unmet
                await freeTrialPage.signupPasswordInput.fill('Abcdefgh1@a');
                expect(await freeTrialPage.isPasswordRuleSatisfied('At least 12 characters')).toBe(false);
                expect(await freeTrialPage.isPasswordRuleSatisfied('One uppercase letter')).toBe(true);
                expect(await freeTrialPage.isPasswordRuleSatisfied('One lowercase letter')).toBe(true);
                expect(await freeTrialPage.isPasswordRuleSatisfied('One number')).toBe(true);
                expect(await freeTrialPage.isPasswordRuleSatisfied('One special character')).toBe(true);

                // Append 1 character -> 12 characters meets length rule
                await freeTrialPage.signupPasswordInput.fill('Abcdefgh1@ab');
                expect(await freeTrialPage.isPasswordRuleSatisfied('At least 12 characters')).toBe(true);

                // Tab-switch carryover check
                await freeTrialPage.signupEmailInput.fill('carryover@yopmail.com');
                await freeTrialPage.switchToSignInTab();
                await expect(freeTrialPage.loginEmailInput).toHaveValue('carryover@yopmail.com');
            });

            test('TC-SFT-EDGE-003: Mobile Viewport (375x667) Layout & Scrollable Express Modal', async ({ page }) => {
                await page.setViewportSize({ width: 375, height: 667 });
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');

                const overflow = await page.evaluate(() => ({
                    scrollWidth: document.documentElement.scrollWidth,
                    innerWidth: window.innerWidth,
                }));
                expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

                await expect(freeTrialPage.startTrialCtaButton).toBeVisible();
                await freeTrialPage.openExpressModal();

                const modalFit = await freeTrialPage.expressDialog.evaluate((dlg) => {
                    const rect = dlg.getBoundingClientRect();
                    return {
                        left: rect.left,
                        right: rect.right,
                        innerWidth: window.innerWidth,
                    };
                });
                expect(modalFit.left).toBeGreaterThanOrEqual(-1);
                expect(modalFit.right).toBeLessThanOrEqual(modalFit.innerWidth + 1);

                await freeTrialPage.createAccountSubmitButton.scrollIntoViewIfNeeded();
                await expect(freeTrialPage.createAccountSubmitButton).toBeVisible();
            });

            test('TC-SFT-EDGE-004: Rapid Multi-Click Submit Debouncing & Multi-Match CTA Integrity', async ({ page }) => {
                await freeTrialPage.navigateToLanding();
                await expect(page.getByRole('link', { name: 'Protect your files free →' })).toHaveCount(2);

                const user = makeDisposableUser('free-sft-debounce');
                await freeTrialPage.navigateToPresentation('/free-trial/OTU=');
                await freeTrialPage.openExpressModal();
                await freeTrialPage.fillCreateAccountForm(user);

                let signupCallCount = 0;
                const onRequest = (req: { url: () => string; method: () => string }) => {
                    if (req.url().includes('/api/auth/signup/') && req.method() === 'POST') {
                        signupCallCount++;
                    }
                };
                page.on('request', onRequest);

                try {
                    await freeTrialPage.createAccountSubmitButton.dblclick();
                    await expect(freeTrialPage.welcomeDialog).toBeVisible({ timeout: 30000 });
                    expect(signupCallCount).toBe(1);
                } finally {
                    page.off('request', onRequest);
                }
            });
        });
    });

    test.describe('Authenticated Ineligible Guard (Fresh Trial Account)', () => {
        test.use({ storageState: { cookies: [], origins: [] } });

        test('TC-SFT-NEG-006: Authenticated Ineligible User Direct /free-trial/OTU= Access Blocked', async ({ page }) => {
            const freeTrialPage = new FreeTrialPage(page);
            await freeTrialPage.createTrialAccountAndWaitForWelcome({
                email: `free-sft-guard-${Date.now()}@yopmail.com`,
            });
            await freeTrialPage.welcomeBottomCloseButton.click();
            await expect(freeTrialPage.welcomeDialog).toBeHidden();

            // Re-visit /free-trial/OTU= directly while logged in as a trialed user
            await freeTrialPage.navigateToPresentationExpectingGuard('/free-trial/OTU=');

            await expect(freeTrialPage.alreadyUsedDialog).toBeVisible();
            await expect(freeTrialPage.alreadyUsedHeading).toBeVisible();
            await expect(
                freeTrialPage.alreadyUsedDialog.getByText('You already have an active subscription or have already claimed your free trial.')
            ).toBeVisible();
            await expect(freeTrialPage.viewPlansButton).toBeVisible();
            await expect(freeTrialPage.returnHomeButton).toBeVisible();
            await expect(freeTrialPage.contactSupportLink).toHaveAttribute('href', '/contact-us');
            await expect(freeTrialPage.alreadyUsedDialog.locator('button.ant-modal-close')).toHaveCount(0);
            await expect(freeTrialPage.startTrialCtaButton).toHaveCount(0);

            await freeTrialPage.returnHomeButton.click();
            await expect(page).toHaveURL(/staging\.bluknox\.com\/(#plans)?$/);
        });
    });
});
