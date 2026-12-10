import { test } from '@playwright/test';
import { ChangePasswordPage } from '../pages/ChangePasswordPage';
import { SignupPage } from '../pages/SignupPage';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Change Password Module — New User Isolated Suite (/change-password)', () => {
    // ─── 1. Positive Flows ────────────────────────────────────────────────────

    test('TC-CP-001: Verify new user creation and sidebar navigation to Change Password layout', async ({ page }) => {
        test.setTimeout(120000);
        const signupPage = new SignupPage(page);
        const changePasswordPage = new ChangePasswordPage(page);

        await signupPage.registerNewUser();
        await changePasswordPage.openViaProfileSidebar();
        await changePasswordPage.verifyLayoutAndFields();
    });

    test('TC-CP-002: Verify valid password change persists and enforces new password on re-login', async ({ page }) => {
        test.setTimeout(150000);
        const signupPage = new SignupPage(page);
        const changePasswordPage = new ChangePasswordPage(page);

        const newUser = await signupPage.registerNewUser();
        const updatedPassword = 'ChangedPw@9876!';

        await changePasswordPage.openDirect();
        await changePasswordPage.changePasswordAndVerifySuccess(newUser.password, updatedPassword);
        await changePasswordPage.verifyReLoginRejectsOldAndAcceptsNew(
            newUser.email,
            newUser.password,
            updatedPassword
        );
    });

    test('TC-CP-003: Verify password masking eye-icon toggles on all three fields', async ({ page }) => {
        test.setTimeout(120000);
        const signupPage = new SignupPage(page);
        const changePasswordPage = new ChangePasswordPage(page);

        await signupPage.registerNewUser();
        await changePasswordPage.openDirect();
        await changePasswordPage.verifyEyeVisibilityToggles();
    });

    // ─── 2. Negative Flows ────────────────────────────────────────────────────

    test('TC-CP-004: Verify empty form submission shows required errors without API call', async ({ page }) => {
        test.setTimeout(120000);
        const signupPage = new SignupPage(page);
        const changePasswordPage = new ChangePasswordPage(page);

        await signupPage.registerNewUser();
        await changePasswordPage.openDirect();
        await changePasswordPage.submitEmptyAndVerifyRequiredErrors();
    });

    test('TC-CP-005: Verify weak password complexity and Confirm Password mismatch errors', async ({ page }) => {
        test.setTimeout(120000);
        const signupPage = new SignupPage(page);
        const changePasswordPage = new ChangePasswordPage(page);

        const newUser = await signupPage.registerNewUser();
        await changePasswordPage.openDirect();
        await changePasswordPage.submitWeakAndMismatchedPasswords(newUser.password);
    });

    test('TC-CP-006: Verify wrong Old Password rejection returns 400 Invalid old password', async ({ page }) => {
        test.setTimeout(120000);
        const signupPage = new SignupPage(page);
        const changePasswordPage = new ChangePasswordPage(page);

        await signupPage.registerNewUser();
        await changePasswordPage.openDirect();
        await changePasswordPage.submitWrongOldPasswordExpectError('WrongOld@1234!', 'UpdatedPw@5678!');
    });

    // ─── 3. Edge Flows ────────────────────────────────────────────────────────

    test('TC-CP-007: Verify same Old & New password submission is rejected (BUG-CP-01)', async ({ page }) => {
        test.fail(true, 'BUG-CP-01: UI skips API call and shows fake "Password changed successfully." toast when Old == New password');
        test.setTimeout(120000);

        const signupPage = new SignupPage(page);
        const changePasswordPage = new ChangePasswordPage(page);

        const newUser = await signupPage.registerNewUser();
        await changePasswordPage.openDirect();
        await changePasswordPage.submitSameOldAndNewPasswordExpectRejection(newUser.password);
    });

    test('TC-CP-008: Verify unauthenticated access to /change-password redirects to /login', async ({ page }) => {
        test.setTimeout(120000);
        const changePasswordPage = new ChangePasswordPage(page);

        await changePasswordPage.verifyUnauthenticatedRedirectToLogin();
    });
});
