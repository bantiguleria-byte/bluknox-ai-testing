import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { SubscriptionPage } from '../src/pages/SubscriptionPage';
import { TEST_USERS } from '../src/data/users';

test.describe('Order Summary Regression Suite', () => {
    let loginPage: LoginPage;
    let subscriptionPage: SubscriptionPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        subscriptionPage = new SubscriptionPage(page);
    });

    test('TC-REG-ORDER-001: Verify successful login, cart clearing, and logout', async ({ page }) => {
        // Step 1: Login
        await loginPage.login(TEST_USERS.DEFAULT.email, TEST_USERS.DEFAULT.password);
        
        // Wait for dashboard/profile icon to confirm login success
        const profileIcon = page.locator('.ant-dropdown-trigger').first();
        await expect(profileIcon).toBeVisible({ timeout: 30000 });
        
        // Step 2: Navigate to Subscription/Product page
        await subscriptionPage.goTo();
        
        // Step 3: Open Cart and Clear Items (if any)
        // We'll check if cart exists or has items
        const cartBadge = page.locator('.ant-badge-count');
        if (await cartBadge.isVisible() && await cartBadge.textContent() !== '0') {
            await subscriptionPage.clearCart();
        } else {
            console.log('Cart is already empty or not visible.');
            // Even if badge is not visible, let's try opening it to verify
            await subscriptionPage.openCart();
            await expect(page.locator('.ant-drawer-content').getByRole('heading', { name: /order summary/i })).toBeVisible();
        }
        
        // Step 4: Logout
        await subscriptionPage.logout();
        await expect(page).toHaveURL(/.*(login|\/)/);
        await expect(page.getByRole('button', { name: /Login/i }).or(page.getByText('Sign in')).first()).toBeVisible({ timeout: 15000 });
    });
});
