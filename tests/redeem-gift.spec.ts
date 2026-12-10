import { test } from '@playwright/test';
import { RedeemGiftPage } from '../pages/RedeemGiftPage';
import { getRequiredEnv } from '../utils/env';

test.describe('Redeem Gift Module — Unauthenticated Flows (/m/redeem-gift)', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-RG-003: Verify inline sign up link inside card navigates to /signup', async ({ page }) => {
        test.setTimeout(90000);
        const redeemGiftPage = new RedeemGiftPage(page);

        await redeemGiftPage.openDirect();
        await redeemGiftPage.clickInlineSignUpAndVerify();
    });

    test('TC-RG-008: Verify unauthenticated coupon validation calls validate endpoint and rejects fake code', async ({ page }) => {
        test.setTimeout(90000);
        const redeemGiftPage = new RedeemGiftPage(page);

        await redeemGiftPage.openDirect();
        await redeemGiftPage.submitCouponExpectInvalidLoggedOut('GIFT-0000-0000-0000');
    });
});

test.describe('Redeem Gift Module — Authenticated Flows (/profile → /m/redeem-gift)', () => {
    let redeemGiftPage: RedeemGiftPage;

    test('TC-RG-001: Verify Profile sidebar navigation to Redeem Gift and card layout', async ({ page }) => {
        test.setTimeout(120000);
        redeemGiftPage = new RedeemGiftPage(page);

        const email = getRequiredEnv('TEST_USER_EMAIL');
        const password = getRequiredEnv('TEST_USER_PASSWORD');

        await redeemGiftPage.openViaProfileSidebarWithAuth(email, password);
        await redeemGiftPage.verifyCardLayout();
    });

    test.describe('Direct /m/redeem-gift Authenticated Checks', () => {
        test.beforeEach(async ({ page }) => {
            test.setTimeout(120000);
            redeemGiftPage = new RedeemGiftPage(page);

            const email = getRequiredEnv('TEST_USER_EMAIL');
            const password = getRequiredEnv('TEST_USER_PASSWORD');
            await redeemGiftPage.openWithAuth(email, password);
        });

        test('TC-RG-002: Verify Back to Home link navigates to landing page', async () => {
            await redeemGiftPage.clickBackToHomeAndVerify();
        });

        test('TC-RG-004: Verify empty coupon submission triggers client-side validation toast', async () => {
            await redeemGiftPage.submitEmptyCouponAndVerifyValidation();
        });

        test('TC-RG-005: Verify coupon input auto-uppercase conversion and 19-character limit', async () => {
            await redeemGiftPage.verifyAutoUppercaseAndMaxLength();
        });

        test('TC-RG-006: Verify invalid full-format coupon submission returns 404 and error toast', async () => {
            await redeemGiftPage.submitCouponExpectInvalidLoggedIn('GIFT-0000-0000-0000');
        });

        test('TC-RG-007: Verify partial/short coupon code submission is rejected cleanly', async () => {
            await redeemGiftPage.submitCouponExpectInvalidLoggedIn('GIFT-1234');
        });
    });
});
