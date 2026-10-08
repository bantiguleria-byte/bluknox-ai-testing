import { test, expect } from '@playwright/test';
import { SubscriptionPage } from '../src/pages/SubscriptionPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { CONSTANTS } from '../src/data/constants';

test.describe('Subscription & Checkout Tests', () => {
    test.describe.configure({ mode: 'serial' });
    let subscriptionPage: SubscriptionPage;
    let checkoutPage: CheckoutPage;

    test.beforeEach(async ({ page }) => {
        subscriptionPage = new SubscriptionPage(page);
        checkoutPage = new CheckoutPage(page);
    });

    test('TC-SUB-001: Verify Subscription Plan Selection', async ({ page }) => {
        await subscriptionPage.goTo();
        await subscriptionPage.selectPlan(CONSTANTS.PLANS.PERSONAL);
        await expect(page.getByText('Order Summary')).toBeVisible();
    });

    test('TC-SUB-002: Verify Add-on Selection', async ({ page }) => {
        await subscriptionPage.goTo();
        const initialPrice = await subscriptionPage.getDisplayedPlanAnnualPrice(CONSTANTS.PLANS.PERSONAL);

        // Select an add-on
        const addonName = CONSTANTS.ADDONS.STORAGE_15GB;
        await subscriptionPage.selectAddon(addonName);

        // Verify price has updated (should be different from initial)
        const updatedPrice = await subscriptionPage.getDisplayedPlanAnnualPrice(CONSTANTS.PLANS.PERSONAL);
        expect(updatedPrice).not.toBe(initialPrice);

        // Verify checkbox is actually checked (handled in POM but good to assert here too)
        expect(await subscriptionPage.isAddonSelected(addonName)).toBeTruthy();
    });

    test('TC-CH-001 & TC-CH-002: Verify Stripe Checkout Flow', async ({ page }) => {
        test.setTimeout(CONSTANTS.TIMEOUTS.EXTENDED);

        await subscriptionPage.goTo();
        await subscriptionPage.selectPlan(CONSTANTS.PLANS.PERSONAL);
        
        // Ensure the drawer is fully visible
        await page.getByText('Order Summary').waitFor({ state: 'visible', timeout: 15000 });
        
        await subscriptionPage.proceedToCheckout();

        // TC-CH-001: Verify Redirection to Stripe
        await page.waitForURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT, { timeout: 60000, waitUntil: 'domcontentloaded' });
        await expect(page).toHaveURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT);

        // TC-CH-002: Complete payment through the Stripe POM, which handles Link,
        // saved cards, iframes, and processing states.
        await checkoutPage.completePayment();

        // Wait for redirection back to the app
        await page.waitForURL(CONSTANTS.URL_PATTERNS.ORDER_HISTORY, { timeout: 90000 });
        await expect(page).toHaveURL(CONSTANTS.URL_PATTERNS.ORDER_HISTORY);
        await expect(page.getByRole('heading', { name: /Order History|Orders|My Orders/i })).toBeVisible();
    });
});
