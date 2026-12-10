import { test } from '@playwright/test';
import { CustomerServicePage } from '../pages/CustomerServicePage';
import { getRequiredEnv } from '../utils/env';

test.describe('Customer Service Module — Public Access (/contact-us)', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-CS-002: Verify public unauthenticated direct access to /contact-us', async ({ page }) => {
        test.setTimeout(120000);
        const csPage = new CustomerServicePage(page);

        await csPage.openDirect();
        await csPage.verifyPublicAccessWithoutLogin();
    });
});

test.describe('Customer Service Module Regression Suite (/profile → /contact-us)', () => {
    let csPage: CustomerServicePage;

    // ─── 1. Positive Flows ────────────────────────────────────────────────────

    test('TC-CS-001: Verify authenticated sidebar navigation, info cards and form layout', async ({ page }) => {
        test.setTimeout(120000);
        csPage = new CustomerServicePage(page);

        const email = getRequiredEnv('TEST_USER_EMAIL');
        const password = getRequiredEnv('TEST_USER_PASSWORD');

        await csPage.openViaProfileSidebarWithAuth(email, password);
        await csPage.verifyLayoutAndInfoCards();
    });

    test.describe('Direct /contact-us Positive, Negative & Edge Checks', () => {
        test.beforeEach(async ({ page }) => {
            test.setTimeout(120000);
            csPage = new CustomerServicePage(page);
            await csPage.openDirect();
        });

        test('TC-CS-003: Verify valid inquiry emits expected POST /api/product_requests/ payload safely', async () => {
            await csPage.submitValidInquiryAndVerifyPayloadSafely();
        });

        test('TC-CS-009: Verify live query submission displays Query Sent Successfully toast and resets form', async () => {
            await csPage.submitLiveValidQueryAndVerifySuccessToast();
        });

        // ─── 2. Negative Flows ────────────────────────────────────────────────

        test('TC-CS-004: Verify empty form submission displays all required field errors', async () => {
            await csPage.submitEmptyAndVerifyRequiredErrors();
        });

        test('TC-CS-005: Verify invalid / incomplete phone number rejection', async () => {
            await csPage.submitInvalidPhoneAndVerifyError();
        });

        test('TC-CS-006: Verify invalid email format validation (BUG-CS-02)', async () => {
            test.fail(true, 'BUG-CS-02: #email input lacks client-side email format validation');
            await csPage.submitInvalidEmailExpectValidationError();
        });

        // ─── 3. Edge Flows ────────────────────────────────────────────────────

        test('TC-CS-007: Verify whitespace-only Name and Message rejection (BUG-CS-01)', async () => {
            test.fail(true, 'BUG-CS-01: Spaces-only Name and Message bypass validation and submit empty strings');
            await csPage.submitWhitespaceNameAndMessageExpectRejection();
        });

        test('TC-CS-008: Verify phone country code dropdown opens and switches dial prefix', async () => {
            await csPage.verifyPhoneCountryCodeSelection();
        });
    });
});
