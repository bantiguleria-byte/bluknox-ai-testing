import { test, expect, type Page } from '@playwright/test';
import { SendGiftPage, SEND_GIFT_STEPS, SEND_GIFT_FAQ_QUESTIONS } from '../pages/SendGiftPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { SignupPage } from '../pages/SignupPage';
import { getRequiredEnv } from '../utils/env';

const GIFT_CUSTOMIZE_PATH =
    '/checkout/customize?productId=95&interval=month&autoRenew=false&tierId=167&gift=true';

async function completeStripeGiftPurchase(sendGiftPage: SendGiftPage, page: Page): Promise<string> {
    const checkoutPage = new CheckoutPage(page);
    await expect(page.getByText(/BluKnox Gold - Personal Plan \(per user\) \(Gift\)/i)).toBeVisible({
        timeout: 25000,
    });
    await checkoutPage.fillCardDetails('4242424242424242', '09/30', '333');
    await sendGiftPage.fillStripeCardholderAndPay('Test-1');
    await page.waitForURL(/\?gift_success=true&code=GIFT-/i, { timeout: 120000 });
    return sendGiftPage.assertAndCloseGiftSuccessModal();
}

test.describe('Send a Gift Module', () => {
    test.describe('Unauthenticated & Public Gift Pages', () => {
        test.use({ storageState: { cookies: [], origins: [] } });

        let sendGiftPage: SendGiftPage;

        test.beforeEach(async ({ page }) => {
            sendGiftPage = new SendGiftPage(page);
        });

        test('TC-SG-001: Landing Send a Gift Entry, Page Layout & Navigation Links', async ({ page }) => {
            await sendGiftPage.navigateToLanding();
            await sendGiftPage.landingSendGiftCard.click();

            await page.waitForURL(/\/m\/send-gift\?gift=true$/, { timeout: 15000 });
            await expect(sendGiftPage.sendGiftHeading).toBeVisible();
            await expect(page.getByText(/Gift subscriptions/i)).toBeVisible();
            await expect(sendGiftPage.featureItems).toHaveCount(9);

            await expect(sendGiftPage.heroBuyGiftLink).toBeVisible();
            await expect(sendGiftPage.cardBuyGiftLink).toBeVisible();
            await expect(sendGiftPage.heroRedeemCodeLink).toHaveAttribute('href', '/m/redeem-gift?gift=true');
            await expect(sendGiftPage.receivedRedeemLink).toHaveAttribute('href', '/m/redeem-gift?gift=true');
            await expect(sendGiftPage.backToHomeLink).toHaveAttribute('href', '/?gift=true');
            await expect(sendGiftPage.contactUsLink).toHaveAttribute('href', '/contact-us?gift=true');

            await sendGiftPage.heroBuyGiftLink.click();
            await page.waitForURL(/\/product\/OTU=\?gift=true$/, { timeout: 15000 });
            await expect(sendGiftPage.pickPlanHeading).toBeVisible();
        });

        test('TC-SG-002: Questions about gifting FAQ Accordion & How it works Steps', async ({ page }) => {
            await sendGiftPage.navigateToSendGift();

            await expect(sendGiftPage.howItWorksSteps).toHaveCount(4);
            for (const stepTitle of SEND_GIFT_STEPS) {
                await expect(page.locator('ol.sg-steps').getByText(stepTitle)).toBeVisible();
            }

            await expect(sendGiftPage.faqItems).toHaveCount(5);
            for (const question of SEND_GIFT_FAQ_QUESTIONS) {
                await expect(page.locator('.sg-faq-list').getByText(question)).toBeVisible();
            }

            const firstFaq = sendGiftPage.faqItems.nth(0);
            const secondFaq = sendGiftPage.faqItems.nth(1);
            await expect(firstFaq).toHaveAttribute('open', '');
            expect(await secondFaq.getAttribute('open')).toBeNull();

            await secondFaq.locator('summary').click();
            await expect(secondFaq).toHaveAttribute('open', '');

            await secondFaq.locator('summary').click();
            expect(await secondFaq.getAttribute('open')).toBeNull();
        });

        test('TC-SG-003: Gift Plan Selection (Monthly / Annually Pricing & Purchasing as a Gift)', async () => {
            await sendGiftPage.navigateToGiftPlanSelection();

            await expect(sendGiftPage.purchasingAsGiftBanner).toBeVisible();
            await expect(sendGiftPage.billingSwitch).toHaveAttribute('aria-checked', 'false');

            await expect(sendGiftPage.businessPlanCard).toContainText('$6.99');
            await expect(sendGiftPage.businessPlanCard).toContainText('One-time payment price');
            await expect(sendGiftPage.businessPlanCard).toContainText(/Complimentary Add-ons/i);
            await expect(sendGiftPage.personalPlanCard).toContainText('$3.99');
            await expect(sendGiftPage.personalPlanCard).toContainText('One-time payment price');

            await sendGiftPage.billingSwitch.click();
            await expect(sendGiftPage.billingSwitch).toHaveAttribute('aria-checked', 'true');
            await expect(sendGiftPage.businessPlanCard).toContainText('$69.99');
            await expect(sendGiftPage.businessPlanCard).toContainText('$5.83 / mo');
            await expect(sendGiftPage.personalPlanCard).toContainText('$23.88');
            await expect(sendGiftPage.personalPlanCard).toContainText('$1.99 / mo');
        });

        test('TC-SG-007: Shareable Redeem Link (/m/redeem-gift?code=<CODE>) Auto-Populates Input', async () => {
            const sampleCode = 'GIFT-GKMP-3SZ6-YHS4';
            await sendGiftPage.navigateToRedeemWithCode(sampleCode);
            await expect(sendGiftPage.redeemCodeInput).toHaveValue(sampleCode);
            await expect(sendGiftPage.redeemGiftButton).toBeVisible();
        });

        test('TC-SG-NEG-001: Unauthenticated SELECT PLAN / Direct Gift Checkout Redirects to /login', async ({ page }) => {
            await sendGiftPage.navigateToGiftPlanSelection();
            await sendGiftPage.selectPersonalGiftPlan();
            await page.waitForURL(/\/login\?redirectTo=.*checkout.*gift%3Dtrue/i, { timeout: 15000 });

            await sendGiftPage.navigateWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                page.getByPlaceholder('Email')
            );
            await expect(page).toHaveURL(/\/login\?redirectTo=.*checkout.*gift%3Dtrue/i);
        });

        test('TC-SG-EDGE-002: Promotional Plan Fixed Pricing & Non-Interactive Try Free for 30 Days Badge', async ({ page }) => {
            await sendGiftPage.navigateToGiftPlanSelection();

            await expect(sendGiftPage.promotionalPlanCard).toContainText('$5.00');
            await expect(sendGiftPage.promotionalPlanCard).toContainText('3 Months');

            await sendGiftPage.billingSwitch.click();
            await expect(sendGiftPage.billingSwitch).toHaveAttribute('aria-checked', 'true');
            await expect(sendGiftPage.promotionalPlanCard).toContainText('$5.00');

            const badgeMeta = await sendGiftPage.tryFreeBadge.evaluate((el) => ({
                tagName: el.tagName,
                cursor: getComputedStyle(el).cursor,
            }));
            expect(badgeMeta.tagName).toBe('SPAN');
            expect(badgeMeta.cursor).not.toBe('pointer');
            await expect(page.getByRole('link', { name: /All Products/i })).toHaveCount(2);
        });

        test('TC-SG-EDGE-003: Missing / Empty ?code= Parameter on /?gift_success=true & /m/redeem-gift', async ({ page }) => {
            await sendGiftPage.navigateWithRecovery(
                '/?gift_success=true',
                sendGiftPage.landingSendGiftCard
            );
            await expect(sendGiftPage.successDialog).toHaveCount(0);
            await expect(page.getByText(/Unexpected Application Error/i)).toHaveCount(0);

            await sendGiftPage.navigateWithRecovery('/m/redeem-gift?code=', sendGiftPage.redeemCodeInput);
            await expect(sendGiftPage.redeemCodeInput).toHaveValue('');
            await expect(sendGiftPage.redeemCodeInput).toHaveAttribute('placeholder', 'GIFT-XXXX-XXXX-XXXX');
            await expect(page.getByText(/Unexpected Application Error/i)).toHaveCount(0);
        });

        test('TC-SG-EDGE-003b: Invalid ?code=INVALID-123 Should Not Show Gift Success Modal', async ({ page }) => {
            test.fail(true, 'Known staging bug: /?gift_success=true&code=INVALID-123 renders the success modal with an unvalidated code');

            await sendGiftPage.navigateWithRecovery(
                '/?gift_success=true&code=INVALID-123',
                sendGiftPage.landingSendGiftCard
            );
            await expect(sendGiftPage.successDialog).toBeHidden();
        });

        test('TC-SG-009: Unauthenticated Gift Purchase -> /login?redirectTo -> Dummy User /signup -> Stripe Gift Purchase', async ({ page }) => {
            test.setTimeout(180000);
            const signupPage = new SignupPage(page);
            const dummyEmail = `gift_guest_${Date.now()}@yopmail.com`;

            await sendGiftPage.navigateToLanding();
            await sendGiftPage.landingSendGiftCard.click();
            await page.waitForURL(/\/m\/send-gift\?gift=true$/, { timeout: 15000 });

            await sendGiftPage.heroBuyGiftLink.click();
            await page.waitForURL(/\/product\/OTU=\?gift=true$/, { timeout: 15000 });

            await sendGiftPage.selectPersonalGiftPlan();
            await page.waitForURL(/\/login\?redirectTo=.*checkout.*gift%3Dtrue/i, { timeout: 15000 });

            await expect(sendGiftPage.createAccountLink).toBeVisible();
            await sendGiftPage.createAccountLink.click();
            await page.waitForURL(/\/signup$/i, { timeout: 15000 });

            const signupRespPromise = page.waitForResponse(
                (resp) => resp.url().includes('/api/auth/signup/') && resp.request().method() === 'POST',
                { timeout: 30000 }
            );
            await signupPage.register({
                firstName: 'Gift',
                lastName: 'Buyer',
                email: dummyEmail,
                country: 'India',
                password: 'Test@1234567',
                confirmPassword: 'Test@1234567',
            });
            const signupResp = await signupRespPromise;
            expect(signupResp.status()).toBe(201);

            await page.waitForURL(/https:\/\/staging\.bluknox\.com\/$/, { timeout: 20000 });
            await expect(sendGiftPage.landingSendGiftCard).toBeVisible({ timeout: 20000 });
            await expect(page.getByRole('link', { name: 'Log in' })).toHaveCount(0);

            await sendGiftPage.landingSendGiftCard.click();
            await page.waitForURL(/\/m\/send-gift\?gift=true$/, { timeout: 15000 });
            await sendGiftPage.heroBuyGiftLink.click();
            await page.waitForURL(/\/product\/OTU=\?gift=true$/, { timeout: 15000 });

            await sendGiftPage.selectPersonalGiftPlan();
            await page.waitForURL(/\/checkout\/customize\?.*gift=true/, { timeout: 20000 });
            await expect(sendGiftPage.customizeHeading).toBeVisible();

            await sendGiftPage.proceedToStripeCheckout();
            await completeStripeGiftPurchase(sendGiftPage, page);
        });
    });

    test.describe('Authenticated Gift Checkout & Stripe Flows (.env Test Account)', () => {
        let sendGiftPage: SendGiftPage;
        let testEmail: string;
        let testPassword: string;

        test.beforeEach(async ({ page }) => {
            sendGiftPage = new SendGiftPage(page);
            testEmail = getRequiredEnv('TEST_USER_EMAIL');
            testPassword = getRequiredEnv('TEST_USER_PASSWORD');
        });

        test('TC-SG-004: Authenticated Gift Customize Layout, Gift Notice & Auto-Renew: Disabled', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                '/product/OTU=?gift=true',
                sendGiftPage.pickPlanHeading,
                testEmail,
                testPassword
            );
            await sendGiftPage.selectPersonalGiftPlan();

            await page.waitForURL(/\/checkout\/customize\?productId=95&interval=month&autoRenew=false&tierId=167&gift=true/, {
                timeout: 20000,
            });
            await expect(sendGiftPage.customizeHeading).toBeVisible();
            await expect(sendGiftPage.backToPlansButton).toBeVisible();
            await expect(sendGiftPage.orderSummaryGiftNotice).toBeVisible();
            await expect(sendGiftPage.autoRenewDisabledTag).toBeVisible();
            await expect(page.getByText('$3.99').first()).toBeVisible();
            await expect(sendGiftPage.proceedToCheckoutButton).toBeEnabled();
        });

        test('TC-SG-005: Review & Confirm Purchase -> Proceed -> Stripe Checkout Handoff & Payload Verification', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );

            const { payload } = await sendGiftPage.proceedToStripeCheckout();
            expect(payload).toMatchObject({
                product_id: 95,
                tier_id: 167,
                addons: [],
                interval: 'month',
                auto_renew: false,
                is_gift: true,
            });
            await expect(page).toHaveURL(/checkout\.stripe\.com/i);
            await expect(page.getByText(/BluKnox Gold - Personal Plan \(per user\) \(Gift\)/i)).toBeVisible({
                timeout: 20000,
            });
        });

        test('TC-SG-008: Existing / Already-Subscribed User Direct Gift Purchase Without Block', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                '/',
                sendGiftPage.landingSendGiftCard,
                testEmail,
                testPassword
            );
            await sendGiftPage.landingSendGiftCard.click();
            await page.waitForURL(/\/m\/send-gift\?gift=true$/, { timeout: 15000 });

            await sendGiftPage.heroBuyGiftLink.click();
            await page.waitForURL(/\/product\/OTU=\?gift=true$/, { timeout: 15000 });

            await sendGiftPage.selectPersonalGiftPlan();
            await page.waitForURL(/\/checkout\/customize\?.*gift=true/, { timeout: 20000 });
            await expect(sendGiftPage.customizeHeading).toBeVisible();

            await sendGiftPage.openConfirmPurchaseModal();
            await expect(sendGiftPage.confirmDisclaimerText).toBeVisible();
            await expect(sendGiftPage.confirmProceedButton).toBeEnabled();
            await sendGiftPage.confirmCancelButton.click();
            await expect(sendGiftPage.confirmDialog).toBeHidden();
        });

        test('TC-SG-010: Business Plan Gift Checkout Sends tier_id=166 & Annual Toggle Updates Interval', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                '/product/OTU=?gift=true',
                sendGiftPage.pickPlanHeading,
                testEmail,
                testPassword
            );
            await sendGiftPage.selectBusinessGiftPlan();
            await page.waitForURL(/\/checkout\/customize\?productId=95&interval=month&autoRenew=false&tierId=166&gift=true/, {
                timeout: 20000,
            });
            await expect(page.getByRole('heading', { name: /Customize Your Business Plan/i, level: 1 })).toBeVisible();
            await expect(sendGiftPage.autoRenewDisabledTag).toBeVisible();

            const monthlyPayload = await sendGiftPage.captureCheckoutPayloadWithoutStripe();
            expect(monthlyPayload).toMatchObject({
                product_id: 95,
                tier_id: 166,
                addons: [],
                interval: 'month',
                auto_renew: false,
                is_gift: true,
            });

            await sendGiftPage.annualCycleLabel.click();
            await expect(sendGiftPage.annualCycleRadio).toBeChecked();
            await expect(page.getByText('$69.99/yr').first()).toBeVisible();

            const annualPayload = await sendGiftPage.captureCheckoutPayloadWithoutStripe();
            expect(annualPayload).toMatchObject({
                product_id: 95,
                tier_id: 166,
                addons: [],
                interval: 'year',
                auto_renew: false,
                is_gift: true,
            });
        });

        test('TC-SG-006: End-to-End Stripe Sandbox Payment -> Gift Purchase Successful! Modal & Done', async ({ page }) => {
            test.setTimeout(150000);

            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );
            await sendGiftPage.proceedToStripeCheckout();
            await completeStripeGiftPurchase(sendGiftPage, page);
        });

        test('TC-SG-NEG-002: Gift Add-on Customizations Locked (-/+ & Cloud Storage disabled)', async () => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );

            await expect(sendGiftPage.giftLockoutAlert).toContainText('Customizations unavailable for gifts');
            await expect(sendGiftPage.decreaseMobileSeatButton).toBeDisabled();
            await expect(sendGiftPage.increaseMobileSeatButton).toBeDisabled();
            await expect(sendGiftPage.cloudStorageSelect).toBeDisabled();
            await expect(
                sendGiftPage.page.locator('.ant-select-selection-item', {
                    hasText: '2 GB (Included in Plan)',
                })
            ).toBeVisible();
        });

        test('TC-SG-NEG-003: Review & Confirm Purchase Modal Cancel / X Aborts POST /api/checkout/', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );

            let checkoutCalls = 0;
            const onRequest = (req: { url: () => string; method: () => string }) => {
                if (req.url().includes('/api/checkout/') && req.method() === 'POST') {
                    checkoutCalls++;
                }
            };
            page.on('request', onRequest);

            try {
                await sendGiftPage.openConfirmPurchaseModal();
                await expect(sendGiftPage.confirmDisclaimerText).toBeVisible();
                await sendGiftPage.confirmCancelButton.click();
                await expect(sendGiftPage.confirmDialog).toBeHidden();

                await sendGiftPage.openConfirmPurchaseModal();
                await sendGiftPage.confirmCloseXButton.click();
                await expect(sendGiftPage.confirmDialog).toBeHidden();

                expect(checkoutCalls).toBe(0);
                await expect(page).toHaveURL(/\/checkout\/customize\?.*gift=true/);
            } finally {
                page.off('request', onRequest);
            }
        });

        test('TC-SG-NEG-004: Declined / Invalid Card on Stripe Gift Checkout Does Not Generate Gift Code', async ({ page }) => {
            test.setTimeout(120000);
            const checkoutPage = new CheckoutPage(page);

            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );
            await sendGiftPage.proceedToStripeCheckout();

            await checkoutPage.fillCardDetails('4000000000000002', '09/30', '333');
            await sendGiftPage.fillStripeCardholderAndPay('Test-1');

            const errorMsg = await sendGiftPage.waitForStripeDeclineError(20000);
            expect(errorMsg.length).toBeGreaterThan(0);
            await expect(page).toHaveURL(/checkout\.stripe\.com/i);
        });

        test('TC-SG-NEG-005: Promotional Plan Cannot Be Purchased as a Gift (Toast & No Checkout Call)', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                '/product/OTU=?gift=true',
                sendGiftPage.pickPlanHeading,
                testEmail,
                testPassword
            );

            let checkoutCalls = 0;
            const onRequest = (req: { url: () => string; method: () => string }) => {
                if (req.url().includes('/api/checkout/') && req.method() === 'POST') {
                    checkoutCalls++;
                }
            };
            page.on('request', onRequest);

            try {
                await sendGiftPage.selectPromotionalGiftPlan();
                await expect(
                    page.getByText(/Promotional plans cannot be purchased as a gift/i)
                ).toBeVisible({ timeout: 10000 });
                await expect(page).toHaveURL(/\/product\/OTU=\?gift=true$/);
                expect(checkoutCalls).toBe(0);
            } finally {
                page.off('request', onRequest);
            }
        });

        test('TC-SG-NEG-006: Double-Clicking Confirm Proceed Fires Single POST /api/checkout/ Request', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );

            let checkoutCalls = 0;
            const routePattern = '**/api/checkout/**';
            const handler = async (route: import('@playwright/test').Route) => {
                if (route.request().method() === 'POST') {
                    checkoutCalls++;
                    await new Promise((resolve) => setTimeout(resolve, 600));
                    await route.fulfill({
                        status: 400,
                        contentType: 'application/json',
                        body: JSON.stringify({ error: 'intercepted-idempotency-check' }),
                    });
                } else {
                    await route.continue();
                }
            };

            await page.route(routePattern, handler);
            try {
                await sendGiftPage.openConfirmPurchaseModal();
                await sendGiftPage.confirmProceedButton.dblclick();
                await page.waitForTimeout(1200);
                expect(checkoutCalls).toBe(1);
            } finally {
                await page.unroute(routePattern, handler);
            }
        });

        test('TC-SG-NEG-007: Returning / Canceling From Stripe Checkout Does Not Show Gift Success Modal', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );

            await sendGiftPage.proceedToStripeCheckout();
            await page.goBack({ waitUntil: 'domcontentloaded' });
            await expect(page).not.toHaveURL(/gift_success=true/i);
            await expect(sendGiftPage.successDialog).toBeHidden();
        });

        test('TC-SG-EDGE-001: Customize Monthly vs Annual Toggle Updates Summary & POST Payload Without Mutating URL', async ({ page }) => {
            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );
            const initialUrl = page.url();

            await sendGiftPage.annualCycleLabel.click();
            await expect(sendGiftPage.annualCycleRadio).toBeChecked();
            await expect(page.getByText('BluKnox Gold (Annual)')).toBeVisible();
            await expect(page.getByText('$23.88').first()).toBeVisible();
            await expect(page.getByText('$23.88/yr').first()).toBeVisible();
            expect(page.url()).toBe(initialUrl);

            const annualPayload = await sendGiftPage.captureCheckoutPayloadWithoutStripe();
            expect(annualPayload).toMatchObject({
                product_id: 95,
                tier_id: 167,
                addons: [],
                interval: 'year',
                auto_renew: false,
                is_gift: true,
            });

            await sendGiftPage.monthlyCycleLabel.click();
            await expect(sendGiftPage.monthlyCycleRadio).toBeChecked();
            await expect(page.getByText('BluKnox Gold (Monthly)')).toBeVisible();
            await expect(page.getByText('$3.99/mo').first()).toBeVisible();
        });

        test('TC-SG-EDGE-004: Mobile Viewport (375x667) Responsiveness Across Entire Send a Gift Flow', async ({ page }) => {
            await page.setViewportSize({ width: 375, height: 667 });

            const assertNoOverflow = async () => {
                const metrics = await page.evaluate(() => ({
                    scrollWidth: document.documentElement.scrollWidth,
                    innerWidth: window.innerWidth,
                }));
                expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
            };

            await sendGiftPage.navigateToSendGift();
            await assertNoOverflow();
            await expect(sendGiftPage.heroBuyGiftLink).toBeVisible();

            await sendGiftPage.navigateToGiftPlanSelection();
            await assertNoOverflow();
            await expect(sendGiftPage.personalPlanCard.getByRole('button', { name: 'SELECT PLAN' })).toBeVisible();

            await sendGiftPage.navigateAuthenticatedWithRecovery(
                GIFT_CUSTOMIZE_PATH,
                sendGiftPage.customizeHeading,
                testEmail,
                testPassword
            );
            await assertNoOverflow();
            await expect(sendGiftPage.proceedToCheckoutButton).toBeVisible();

            await sendGiftPage.navigateToRedeemWithCode('GIFT-GKMP-3SZ6-YHS4');
            await assertNoOverflow();
            await expect(sendGiftPage.redeemGiftButton).toBeVisible();
        });
    });
});
