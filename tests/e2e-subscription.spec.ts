import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { SubscriptionPage } from '../src/pages/SubscriptionPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { TEST_USERS } from '../src/data/users';
import { CONSTANTS } from '../src/data/constants';

test.describe('Extended E2E Subscription Flow', () => {
    let loginPage: LoginPage;
    let subscriptionPage: SubscriptionPage;
    let checkoutPage: CheckoutPage;

    test.beforeEach(async ({ page }) => {
        // Step 1: Configure Viewport
        await page.setViewportSize(CONSTANTS.VIEWPORTS.WIDE);
        
        loginPage = new LoginPage(page);
        subscriptionPage = new SubscriptionPage(page);
        checkoutPage = new CheckoutPage(page);
    });

    test('Full End-to-End Subscription Lifecycle', async ({ page }) => {
        test.setTimeout(CONSTANTS.TIMEOUTS.EXTENDED);
        // Step 2 & 3: Launch and Validate Landing
        await page.goto('/');
        await expect(page).toHaveTitle(/bluknox/i);
        
        // Phase 2: Login Flow
        if (await page.locator('input[type="email"]').isVisible({ timeout: 5000 })) {
            await loginPage.login(TEST_USERS.DEFAULT.email, TEST_USERS.DEFAULT.password);
        }
        
        // Assert Login Success
        await expect(page.locator('.ant-dropdown-trigger').first()).toBeVisible({ timeout: 30000 });

        // Phase 3: Navigate to Subscription Plans
        await subscriptionPage.goTo();
        
        // Phase 4: Validate Plans UI
        await subscriptionPage.validatePlansUI();

        // Phase 5: Interaction (Checkout Flow)
        await subscriptionPage.selectPlan(CONSTANTS.PLANS.PERSONAL);
        
        // Wait for Order Summary drawer
        await expect(page.getByText('Order Summary')).toBeVisible({ timeout: 15000 });
        
        await subscriptionPage.proceedToCheckout();

        // Stripe Payment Page
        await page.waitForURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT, { timeout: 60000 });
        
        // Complete payment through the Stripe POM
        await checkoutPage.completePayment();

        // Phase 6: Redirection and Cleanup
        await page.waitForURL(CONSTANTS.URL_PATTERNS.ORDER_HISTORY, { timeout: 90000 });
        await expect(page).toHaveURL(CONSTANTS.URL_PATTERNS.ORDER_HISTORY);
        
        // Close drawer/modal if present
        const closeButton = page.locator('.ant-drawer-close').or(page.getByRole('button', { name: /Close|Cancel/i })).first();
        if (await closeButton.isVisible()) {
            await closeButton.click();
        }

        // Download button
        const downloadButton = page.getByRole('button', { name: /download/i }).first();
        if (await downloadButton.isVisible({ timeout: 15000 })) {
            const [download] = await Promise.all([
                page.waitForEvent('download'),
                downloadButton.click(),
            ]);
            expect(download.suggestedFilename()).toBeTruthy();
            expect(download.suggestedFilename()).toMatch(/\.(pdf|csv|zip|xlsx|txt)$/i);
        }

        // Phase 6: Logout
        await subscriptionPage.logout();
        await expect(page).toHaveURL(/.*login.*/);
    });
});
