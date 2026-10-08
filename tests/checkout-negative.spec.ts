import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { SubscriptionPage } from '../src/pages/SubscriptionPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { TEST_USERS } from '../src/data/users';
import { PAYMENT_CARDS } from '../src/data/paymentCards';
import { CONSTANTS } from '../src/data/constants';

test.describe('Stripe Checkout Negative Testing', () => {
    let loginPage: LoginPage;
    let subscriptionPage: SubscriptionPage;
    let checkoutPage: CheckoutPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        subscriptionPage = new SubscriptionPage(page);
        checkoutPage = new CheckoutPage(page);
        
        test.setTimeout(CONSTANTS.TIMEOUTS.EXTENDED);
        
        // Initial setup: Login and go to subscription plans
        await loginPage.login(TEST_USERS.DEFAULT.email, TEST_USERS.DEFAULT.password);
        await subscriptionPage.goTo();
    });

    test('TC-NEG-CHK-001: Verify error for invalid card number', async ({ page }) => {
        await subscriptionPage.selectPlan(CONSTANTS.PLANS.PERSONAL);
        await subscriptionPage.proceedToCheckout();
        
        // Use an invalid card number that triggers immediate Stripe validation
        await checkoutPage.fillCardDetails(PAYMENT_CARDS.INVALID_NUMBER.cardNumber, PAYMENT_CARDS.INVALID_NUMBER.expiry, PAYMENT_CARDS.INVALID_NUMBER.cvc);
        await checkoutPage.setCardholderName(TEST_USERS.DEFAULT.fullName);
        
        // Click Subscribe to trigger validation
        await page.getByRole('button', { name: /Subscribe|Pay/i }).click();
        
        const error = await checkoutPage.getStripeErrorMessage();
        expect(error).toContain('Your card number is invalid');
    });

    test('TC-NEG-CHK-002: Verify error for expired card date', async ({ page }) => {
        await subscriptionPage.selectPlan(CONSTANTS.PLANS.PERSONAL);
        await subscriptionPage.proceedToCheckout();
        
        // Use a valid card number but an expired date
        await checkoutPage.fillCardDetails(PAYMENT_CARDS.EXPIRED.cardNumber, PAYMENT_CARDS.EXPIRED.expiry, PAYMENT_CARDS.EXPIRED.cvc);
        await checkoutPage.setCardholderName(TEST_USERS.DEFAULT.fullName);
        
        // Click Subscribe to trigger validation
        await page.getByRole('button', { name: /Subscribe|Pay/i }).click();
        
        const error = await checkoutPage.getStripeErrorMessage();
        expect(error).toContain('past'); // e.g., "Your card’s expiration year is in the past."
    });

    test('TC-NEG-CHK-003: Verify error for incorrect CVC', async ({ page }) => {
        await subscriptionPage.selectPlan(CONSTANTS.PLANS.PERSONAL);
        await subscriptionPage.proceedToCheckout();
        
        // Use a valid card number and date but invalid CVC
        await checkoutPage.fillCardDetails(PAYMENT_CARDS.INCORRECT_CVC.cardNumber, PAYMENT_CARDS.INCORRECT_CVC.expiry, PAYMENT_CARDS.INCORRECT_CVC.cvc);
        await checkoutPage.setCardholderName(TEST_USERS.DEFAULT.fullName);
        
        await page.getByRole('button', { name: /Subscribe|Pay/i }).click();
        
        const error = await checkoutPage.getStripeErrorMessage();
        expect(error).toBeTruthy();
        expect(error.toLowerCase()).toMatch(/security code|cvc|cvv/i);
    });
});
