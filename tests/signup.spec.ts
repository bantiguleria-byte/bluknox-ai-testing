import { test, expect } from '@playwright/test';
import { SignupPage } from '../pages/SignupPage';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Create Account Module Regression Suite', () => {
    let signupPage: SignupPage;

    test.beforeEach(async ({ page }) => {
        signupPage = new SignupPage(page);
        await signupPage.goTo();
    });

    test('TC-SIGNUP-001: Successful registration (navigate to OTP or Dashboard)', async () => {
        const uniqueEmail = `testuser_${Date.now()}@mailinator.com`;
        await signupPage.register({
            firstName: 'Test',
            lastName: 'User',
            email: uniqueEmail,
            country: 'India',
            password: 'Password@123',
            confirmPassword: 'Password@123'
        });
        
        // Staging creates user and redirects to home or OTP verification
        await expect(signupPage.page).toHaveURL(/.*(otp-verification|\/$).*/, { timeout: 20000 });
    });

    test('TC-SIGNUP-002: Form validation for empty fields', async () => {
        await signupPage['firstNameInput'].waitFor({ state: 'visible' });
        await signupPage.click(signupPage['signupButton']);
        expect(await signupPage.getValidationError(0)).toContain('Please input your first name!');
        expect(await signupPage.getValidationError(2)).toContain('Please input your email!');
    });

    test('TC-SIGNUP-003: Invalid email format validation', async () => {
        await signupPage.register({
            firstName: 'Test',
            lastName: 'User',
            email: 'notanemail',
            country: 'India',
            password: 'Password@123',
            confirmPassword: 'Password@123'
        });
        expect(await signupPage.getValidationError(0)).toContain('Please enter a valid email!');
    });

    test('TC-SIGNUP-004: Password does not meet complexity requirements', async () => {
        await signupPage.register({
            firstName: 'Test',
            lastName: 'User',
            email: `valid_${Date.now()}@mailinator.com`,
            country: 'India',
            password: 'weak',
            confirmPassword: 'weak'
        });
        const error = await signupPage.getValidationError(0);
        expect(error).toContain('Password does not meet all requirements.');
    });

    test('TC-SIGNUP-005: Password mismatch validation', async () => {
        await signupPage.register({
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            country: 'India',
            password: 'Password@123',
            confirmPassword: 'WrongPassword@123'
        });
        expect(await signupPage.getValidationError(0)).toContain('The two passwords do not match!');
    });

    test('TC-SIGNUP-007: Duplicate email registration rejection', async () => {
        await signupPage.register({
            firstName: 'Test',
            lastName: 'User',
            email: 'banti.guleria@idsil.com',
            country: 'India',
            password: 'Password@123',
            confirmPassword: 'Password@123'
        });
        // Wait for API response and ensure user remains on signup page
        await signupPage.page.waitForTimeout(3000);
        expect(signupPage.page.url()).toContain('/signup');
    });

    test('TC-SIGNUP-008: Back to Login link works', async () => {
        await signupPage.click(signupPage['backToLoginLink']);
        await expect(signupPage.page).toHaveURL(/.*login.*/);
    });

    test('TC-SIGNUP-009: Navigate from Login page to Create Account and register a new user', async ({ page }) => {
        // 1. Start on login page
        await page.goto('/login');
        const createAccountLink = page.getByRole('link', { name: /create.*account/i }).first();
        await expect(createAccountLink).toBeVisible();
        await createAccountLink.click();
        await expect(page).toHaveURL(/.*signup.*/);

        // 2. Register a brand new unique user
        const uniqueEmail = `qa_user_${Date.now()}@mailinator.com`;
        await signupPage.register({
            firstName: 'QA',
            lastName: 'Explorer',
            email: uniqueEmail,
            country: 'India',
            password: 'Password@123',
            confirmPassword: 'Password@123'
        });

        // 3. Confirm transition away from signup (user created & session initiated)
        await expect(page).not.toHaveURL(/.*signup.*/, { timeout: 25000 });
        const loggedInOrOtp = page.url().includes('otp') || page.url().endsWith('/') || page.url().includes('staging.bluknox.com');
        expect(loggedInOrOtp).toBe(true);
    });
});
