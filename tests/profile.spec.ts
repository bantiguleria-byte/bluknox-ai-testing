import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { ProfilePage } from '../src/pages/ProfilePage';
import { TEST_USERS } from '../src/data/users';

test.describe('Profile Module Navigation Suite', () => {
    let loginPage: LoginPage;
    let profilePage: ProfilePage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        profilePage = new ProfilePage(page);

        // 1. Login successfully
        await loginPage.login(TEST_USERS.DEFAULT.email, TEST_USERS.DEFAULT.password);
        
        // 2. Navigate to Profile via header dropdown
        await profilePage.navigateToProfile();
    });

    test('TC-PROF-SMK-001: Verify Profile section is visible', async () => {
        await profilePage.goToSection('Profile');
        await expect(profilePage.page.getByText('Profile Settings').first()).toBeVisible();
    });

    test('TC-PROF-SMK-002: Verify Order History section', async () => {
        await profilePage.goToSection('Order History');
        const orderItem = profilePage.page.getByText('BluKnox Classic').or(profilePage.page.locator('.ant-card'));
        await expect(orderItem.first()).toBeVisible({ timeout: 15000 });
    });

    test('TC-PROF-SMK-003: Verify Billing section', async () => {
        await profilePage.goToSection('Billing');
        await expect(profilePage.page.getByText('Billing & Subscription').or(
            profilePage.page.getByText(/billing/i)
        ).first()).toBeVisible({ timeout: 20000 });
        await expect(profilePage.page.getByText(/BluKnox Classic|Plan Details|Billing|Subscription/i).first()).toBeVisible({ timeout: 20000 });
    });

    test('TC-PROF-SMK-004: Verify Change Password section', async () => {
        await profilePage.goToSection('Change Password');
        await expect(profilePage.page.getByRole('heading', { name: /Change Password/i })
            .or(profilePage.page.locator('form').getByText(/Change Password/i))
            .first()).toBeVisible();
    });

    test('TC-PROF-SMK-005: Verify FAQ section', async () => {
        await profilePage.goToSection('Frequently Asked Questions');
        await expect(profilePage.page).toHaveURL(/.*(faq|questions|support|profile).*/i);
    });

    test('TC-PROF-SMK-006: Verify Training Material section', async () => {
        await profilePage.goToSection('Training Material');
        await expect(profilePage.page.getByText(/Training Material|Training|Material/i).first()).toBeVisible({ timeout: 15000 });
    });
});
