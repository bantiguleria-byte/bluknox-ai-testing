import { test, expect } from '@playwright/test';
import { ForgotPasswordPage } from '../src/pages/ForgotPasswordPage';
import { TEST_USERS } from '../src/data/users';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Forgot Password Module Regression Suite', () => {
    let forgotPasswordPage: ForgotPasswordPage;

    test.beforeEach(async ({ page }) => {
        forgotPasswordPage = new ForgotPasswordPage(page);
        await forgotPasswordPage.goTo();
    });

    test('TC-FP-001: Request OTP with valid registered email', async () => {
        await forgotPasswordPage.requestOTP(TEST_USERS.DEFAULT.email);
        // Success state should show OTP fields
        expect(await forgotPasswordPage.isOtpSectionVisible()).toBe(true);
    });

    test('TC-FP-002: Submit with empty email', async () => {
        await forgotPasswordPage.submitForm();
        expect(await forgotPasswordPage.getValidationError()).toContain('Please input your email!');
    });

    test('TC-FP-003: Submit with invalid email format', async () => {
        await forgotPasswordPage.requestOTP('notanemail');
        expect(await forgotPasswordPage.getValidationError()).toContain('Please enter a valid email!');
    });

    test('TC-FP-006: Back to Login link works', async () => {
        await forgotPasswordPage.clickBackToLogin();
        await expect(forgotPasswordPage.page).toHaveURL(/.*login.*/);
    });
});
