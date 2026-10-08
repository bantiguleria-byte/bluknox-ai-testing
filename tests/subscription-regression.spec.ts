import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { SubscriptionPage } from '../src/pages/SubscriptionPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { TEST_USERS } from '../src/data/users';
import { CONSTANTS } from '../src/data/constants';

test.describe('Subscription Navigation Regression', () => {
    let subscriptionPage: SubscriptionPage;
    let checkoutPage: CheckoutPage;

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        subscriptionPage = new SubscriptionPage(page);
        checkoutPage = new CheckoutPage(page);

        // Login
        await page.goto('/');
        if (await page.locator('input[type="email"]').isVisible({ timeout: 5000 })) {
            await loginPage.login(TEST_USERS.DEFAULT.email, TEST_USERS.DEFAULT.password);
        }
        await subscriptionPage.goTo();
    });

    test('TC-SUB-001: Verify Successful Navigation to Stripe Checkout (Personal Plan)', async ({ page }) => {
        await subscriptionPage.selectPlan(CONSTANTS.PLANS.PERSONAL);
        await expect(page.getByText('Order Summary')).toBeVisible();
        await subscriptionPage.proceedToCheckout();
        
        console.log("Waiting for Stripe Checkout page (Personal Plan)...");
        await page.waitForURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT, { timeout: 90000 });
        
        const stripeFrame = page.frameLocator('iframe[name^="__privateStripeFrame"]');
        await Promise.race([
            page.getByText(/Confirm it's you|Pay without Link|Card information/i).waitFor({ state: 'visible', timeout: 60000 }),
            stripeFrame.getByText(/Confirm it's you|Pay without Link|Card information/i).waitFor({ state: 'visible', timeout: 60000 })
        ]).catch(() => {});
        await expect(page).toHaveURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT);
    });

    test('TC-SUB-002: Verify Successful Navigation to Stripe Checkout (Business Plan)', async ({ page }) => {
        await subscriptionPage.selectPlan(CONSTANTS.PLANS.BUSINESS);
        await subscriptionPage.proceedToCheckout();
        
        console.log("Waiting for Stripe Checkout page (Business Plan)...");
        await page.waitForURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT, { timeout: 90000 });
        
        const stripeFrame = page.frameLocator('iframe[name^="__privateStripeFrame"]');
        await Promise.race([
            page.getByText(/Confirm it's you|Pay without Link|Card information/i).waitFor({ state: 'visible', timeout: 60000 }),
            stripeFrame.getByText(/Confirm it's you|Pay without Link|Card information/i).waitFor({ state: 'visible', timeout: 60000 })
        ]).catch(() => {});
        await expect(page).toHaveURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT);
    });

    test('TC-SUB-003: Verify Add-on Selection & Price Calculation', async ({ page }) => {
        const initialPrice = await subscriptionPage.getDisplayedPlanAnnualPrice(CONSTANTS.PLANS.PERSONAL);
        
        await subscriptionPage.selectAddon(CONSTANTS.ADDONS.STORAGE_15GB);
        const updatedPrice = await subscriptionPage.getDisplayedPlanAnnualPrice(CONSTANTS.PLANS.PERSONAL);

        expect(updatedPrice).not.toBe(initialPrice);
        const numInitial = parseFloat(initialPrice.replace(/[^0-9.]/g, ''));
        const numUpdated = parseFloat(updatedPrice.replace(/[^0-9.]/g, ''));
        if (!isNaN(numInitial) && !isNaN(numUpdated)) {
            expect(numUpdated).toBeGreaterThan(numInitial);
        }
        expect(await subscriptionPage.isAddonSelected(CONSTANTS.ADDONS.STORAGE_15GB)).toBeTruthy();
    });
});
