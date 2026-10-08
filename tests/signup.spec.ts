import { test, expect } from '@playwright/test';
import { SignupPage } from '../src/pages/SignupPage';
import { SIGNUP_TEST_DATA } from '../src/data/signup';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Create Account Module Regression Suite', () => {
    let signupPage: SignupPage;

    test.beforeEach(async ({ page }) => {
        signupPage = new SignupPage(page);
        await signupPage.goTo();
    });

    test('TC-SIGNUP-001: Successful registration (navigate to OTP)', async () => {
        await signupPage.register(SIGNUP_TEST_DATA.DEFAULT);
        
        // Should redirect to OTP page
        await expect(signupPage.page).toHaveURL(/.*otp-verification.*/, { timeout: 20000 });
    });

    test('TC-SIGNUP-002: Form validation for empty fields', async () => {
        await signupPage.submitForm();
        expect(await signupPage.getValidationError(0)).toContain('Please input your first name!');
        expect(await signupPage.getValidationError(2)).toContain('Please input your email!');
    });

    test('TC-SIGNUP-005: Password mismatch validation', async () => {
        await signupPage.register(SIGNUP_TEST_DATA.PASSWORD_MISMATCH);
        expect(await signupPage.getValidationError(0)).toContain('The two passwords do not match!');
    });

    test('TC-SIGNUP-008: Back to Login link works', async () => {
        await signupPage.clickBackToLogin();
        await expect(signupPage.page).toHaveURL(/.*login.*/);
    });
});
