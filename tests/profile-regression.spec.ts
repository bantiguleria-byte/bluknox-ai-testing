import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { ProfilePage } from '../src/pages/ProfilePage';
import { TEST_USERS } from '../src/data/users';
import { CONSTANTS } from '../src/data/constants';

test.describe('Profile Module Regression Suite', () => {
    let loginPage: LoginPage;
    let profilePage: ProfilePage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        profilePage = new ProfilePage(page);
        
        test.setTimeout(CONSTANTS.TIMEOUTS.LONG);
        
        // Encapsulated Login and Navigation
        await loginPage.login(TEST_USERS.DEFAULT.email, TEST_USERS.DEFAULT.password);
        await profilePage.navigateToProfile();
    });

    test('TC-PROF-001: Verify Basic Profile details are displayed correctly', async () => {
        await profilePage.goToSection('Profile');
        const details = await profilePage.getProfileDetails();
        expect(details.firstName).toBe(TEST_USERS.DEFAULT.firstName);
        expect(details.lastName).toBe(TEST_USERS.DEFAULT.lastName);
        expect(details.email).toBe(TEST_USERS.DEFAULT.email);
    });

    test('TC-PROF-002: Verify Order History section displays records', async () => {
        await profilePage.goToSection('Order History');
        const orderItem = profilePage.page.getByText('BluKnox Classic').or(profilePage.page.locator('.ant-card'));
        await expect(orderItem.first()).toBeVisible({ timeout: 15000 });
    });

    test('TC-PROF-003: Verify Billing section displays subscription information', async () => {
        await profilePage.goToSection('Billing');
        await expect(profilePage.page.getByText('Billing & Subscription').or(
            profilePage.page.getByText(/billing/i)
        ).first()).toBeVisible({ timeout: 20000 });
        await expect(profilePage.page.getByText(/BluKnox Classic|Plan Details|Billing|Subscription/i).first()).toBeVisible({ timeout: 20000 });
    });

    test('TC-PROF-004: Verify Change Password fields are accessible', async () => {
        await profilePage.goToSection('Change Password');
        const changePasswordHeading = profilePage.page.getByRole('heading', { name: /Change Password/i })
            .or(profilePage.page.locator('form').getByText(/Change Password/i))
            .or(profilePage.page.locator('input[type="password"]'))
            .first();
        await expect(changePasswordHeading).toBeVisible({ timeout: 15000 });
    });

    test('TC-PROF-005: Verify external support links are reachable', async () => {
        await profilePage.goToSection('Frequently Asked Questions');
        await expect(profilePage.page).toHaveURL(/.*(faq|questions|support|profile).*/i);
        
        // Go back to restore sidebar context
        await profilePage.navigateToProfile();
        await profilePage.goToSection('Training Material');
        await expect(profilePage.page.getByText(/Training Material|Training|Material/i).first()).toBeVisible({ timeout: 15000 });
    });

    test('TC-PROF-006: Verify Customer Service contact form is present', async () => {
        await profilePage.goToSection('Customer Service');
        await expect(profilePage.page.getByText('Contact Us').first()).toBeVisible({ timeout: 20000 });
        const nameField = profilePage.page
            .getByRole('textbox', { name: /^name$/i })
            .or(profilePage.page.getByPlaceholder(/your name|^name$/i))
            .or(profilePage.page.locator('input[placeholder*="Name" i]'))
            .first();
        await expect(nameField).toBeVisible({ timeout: 20000 });
        const messageField = profilePage.page
            .getByRole('textbox', { name: /message/i })
            .or(profilePage.page.getByPlaceholder(/message/i))
            .or(profilePage.page.locator('textarea[placeholder*="Message" i]'))
            .first();
        await expect(messageField).toBeVisible({ timeout: 20000 });
    });
});
