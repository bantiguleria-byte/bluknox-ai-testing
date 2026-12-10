import { test } from '@playwright/test';
import { BillingPage } from '../pages/BillingPage';
import { SignupPage } from '../pages/SignupPage';
import { getRequiredEnv } from '../utils/env';

test.describe('Billing & Subscription Module — Empty State (New User /billing)', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-BILL-002: Verify empty billing state for a brand-new user with zero subscriptions', async ({ page }) => {
        test.setTimeout(120000);
        const signupPage = new SignupPage(page);
        const billingPage = new BillingPage(page);

        await signupPage.registerNewUser();
        await billingPage.openBillingForCurrentUser();
        await billingPage.verifyEmptyBillingState();
    });
});

test.describe('Billing & Subscription Module Regression Suite (/billing)', () => {
    let billingPage: BillingPage;

    test.beforeEach(async ({ page }) => {
        test.setTimeout(120000);
        billingPage = new BillingPage(page);

        const email = getRequiredEnv('TEST_USER_EMAIL');
        const password = getRequiredEnv('TEST_USER_PASSWORD');
        await billingPage.openBillingWithAuth(email, password);
    });

    // ─── 1. Navigation & Section Rendering ────────────────────────────────────

    test('TC-BILL-001: Verify Billing navigation, Primary Alert banner & section headings', async () => {
        await billingPage.verifyNavigationAndSections();
    });

    // ─── 2. Subscription Cards, Change Plan & Cancel Guard ────────────────────

    test('TC-BILL-003: Verify subscription cards metadata & status variants', async () => {
        await billingPage.verifySubscriptionCardsAndVariants();
    });

    test('TC-BILL-004: Verify Change Plan dropdown options, Current marker & Downgrade guard', async () => {
        await billingPage.verifyChangePlanDropdownOptions();
    });

    test('TC-BILL-005: Verify Cancel Subscription confirmation popconfirm & safe No dismissal', async () => {
        await billingPage.triggerCancelSubscriptionAndDismissSafely();
    });

    // ─── 3. Available Add-ons Modal ───────────────────────────────────────────

    test('TC-BILL-006: Verify Available Add-ons modal opens & lists add-on options', async () => {
        await billingPage.openAvailableAddonsModalAndVerifyOptions();
        await billingPage.closeAvailableAddonsModal();
    });

    test('TC-BILL-007: Verify Add-ons modal Checkout button disabled until selection', async () => {
        await billingPage.openAvailableAddonsModalAndVerifyOptions();
        await billingPage.verifyAddonCheckoutDisabledUntilSelectedAndClose();
    });

    // ─── 4. Payment Methods & Stripe Hosted Setup ─────────────────────────────

    test('TC-BILL-008: Verify Payment Methods section & Add New Card Stripe cancel-return flow', async () => {
        test.setTimeout(150000);
        await billingPage.verifyPaymentMethodsAndStripeCancelReturn();
    });

    // ─── 5. Billing History Table, Invoices & Pagination ──────────────────────

    test('TC-BILL-009: Verify Billing History table columns, PAID rows & invoice PDF links', async () => {
        await billingPage.verifyBillingHistoryTableAndInvoiceLinks();
    });

    test('TC-BILL-010: Verify Billing History pagination controls & Page Size selector', async () => {
        await billingPage.verifyBillingHistoryPaginationAndPageSize();
    });
});
