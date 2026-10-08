import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { TEST_USERS } from '../src/data/users';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login Module Regression Suite', () => {
    let loginPage: LoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goToLogin();
    });

    test('TC-LOGIN-001: Successful login with valid credentials', async () => {
        await loginPage.login(TEST_USERS.DEFAULT.email, TEST_USERS.DEFAULT.password);
        expect(await loginPage.isLoggedIn(), 'Expected user to be successfully logged in after entering valid credentials').toBe(true);
    });

    test('TC-LOGIN-002: Login with empty fields', async () => {
        await loginPage.submitForm();
        expect(await loginPage.getValidationError(0)).toContain('Please input your email!');
        expect(await loginPage.getValidationError(1)).toContain('Please input your password!');
    });

    test('TC-LOGIN-004: Login with invalid email format', async () => {
        await loginPage.typeUsername('invalidemail');
        await loginPage.submitForm();
        expect(await loginPage.getValidationError(0)).toContain('Please enter a valid email!');
    });

    test('TC-LOGIN-008: Navigation to Forgot Password', async () => {
        await loginPage.goToForgotPassword();
        await expect(loginPage.page).toHaveURL(/.*forgot-password.*/);
    });
});
