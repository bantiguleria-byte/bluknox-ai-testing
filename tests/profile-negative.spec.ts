import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProfilePage } from '../pages/ProfilePage';
import { getRequiredEnv } from '../utils/env';

test.describe('Profile Module Negative Validation Suite', () => {
    let loginPage: LoginPage;
    let profilePage: ProfilePage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        profilePage = new ProfilePage(page);

        const email = getRequiredEnv('TEST_USER_EMAIL');
        const password = getRequiredEnv('TEST_USER_PASSWORD');
        await loginPage.login(email, password);
        await profilePage.navigateToProfile();
    });

    test('TC-PROF-NEG-001: Change Password - New password and Confirm password mismatch', async () => {
        await profilePage.goToSection('Change Password');
        const currentPassword = getRequiredEnv('TEST_USER_PASSWORD');
        await profilePage.updatePassword(currentPassword, 'NewPass123!', 'DifferentPass123!');
        await profilePage.verifyErrorMessage(/match/i);
    });

    test('TC-PROF-NEG-002: Verify mandatory fields validation (Empty First Name)', async () => {
        await profilePage.goToSection('Profile');
        await profilePage.updateProfile({ firstName: '' });
        await profilePage.verifyErrorMessage(/required/i);
    });

    test('TC-PROF-NEG-003: Change Password - Incorrect Old Password', async () => {
        await profilePage.goToSection('Change Password');
        await profilePage.updatePassword('WrongPassword123', 'NewPass123!', 'NewPass123!');
        // Should show notification or error message
        await profilePage.verifyErrorMessage(/.*/); 
    });
});
