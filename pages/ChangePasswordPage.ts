import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class ChangePasswordPage extends BasePage {
    private readonly main: Locator;
    private readonly profileHeading: Locator;
    private readonly sidebarChangePasswordLink: Locator;
    private readonly breadcrumbNav: Locator;
    private readonly heading: Locator;
    private readonly oldPasswordInput: Locator;
    private readonly newPasswordInput: Locator;
    private readonly confirmPasswordInput: Locator;
    private readonly eyeToggles: Locator;
    private readonly saveButton: Locator;
    private readonly fieldErrors: Locator;
    private readonly toastMessages: Locator;

    private readonly loginEmailInput: Locator;

    constructor(page: Page) {
        super(page);

        this.main = page.locator('main');
        this.profileHeading = this.main.getByRole('heading', { name: 'Profile Settings' });
        this.sidebarChangePasswordLink = page.getByRole('link', { name: /Change Password/i }).first();
        this.breadcrumbNav = this.main.getByRole('navigation').first();
        this.heading = this.main.getByRole('heading', { name: 'Change Password' });

        this.oldPasswordInput = page.locator('#old_password');
        this.newPasswordInput = page.locator('#new_password');
        this.confirmPasswordInput = page.locator('#confirm_password');
        this.eyeToggles = this.main.locator('.ant-input-password-icon');
        this.saveButton = this.main.getByRole('button', { name: 'Save' });
        this.fieldErrors = this.main.locator('.ant-form-item-explain-error');
        this.toastMessages = page.locator('.ant-message-notice-content');

        this.loginEmailInput = page.getByPlaceholder('Email');
    }

    /** Navigates to `/profile` for the newly registered user and clicks the `Change Password` sidebar link. */
    async openViaProfileSidebar() {
        await this.navigateUntilReady('/profile', this.profileHeading);
        await expect(this.sidebarChangePasswordLink).toBeVisible({ timeout: 15000 });
        await this.sidebarChangePasswordLink.click();

        await this.waitForChangePasswordReady();
    }

    /** Opens `/change-password` directly for the already-authenticated new user session. */
    async openDirect() {
        await this.navigateUntilReady('/change-password', this.oldPasswordInput);
        await this.waitForChangePasswordReady();
    }

    private async waitForChangePasswordReady() {
        await expect(this.page).toHaveURL(/\/change-password/i, { timeout: 25000 });
        await this.heading.waitFor({ state: 'visible', timeout: 30000 });
        await this.oldPasswordInput.waitFor({ state: 'visible', timeout: 15000 });
    }

    async verifyUnauthenticatedRedirectToLogin() {
        await this.navigateUntilReady('/change-password', this.loginEmailInput);
        await expect(this.page).toHaveURL(/\/login/i, { timeout: 25000 });
        await expect(this.loginEmailInput).toBeVisible({ timeout: 20000 });
    }

    // ─── Layout & Positive Checks ─────────────────────────────────────────────

    async verifyLayoutAndFields() {
        await expect(this.page).toHaveURL(/\/change-password/i);

        if (await this.breadcrumbNav.isVisible().catch(() => false)) {
            await expect(this.breadcrumbNav).toContainText(/User Profile/i);
            await expect(this.breadcrumbNav).toContainText(/Change password/i);
        } else {
            await expect(this.main).toContainText(/User Profile/i);
            await expect(this.main).toContainText(/Change password/i);
        }

        await expect(this.heading).toBeVisible();
        await expect(this.oldPasswordInput).toBeVisible();
        await expect(this.oldPasswordInput).toHaveAttribute('placeholder', 'Enter Old Password');
        await expect(this.newPasswordInput).toBeVisible();
        await expect(this.newPasswordInput).toHaveAttribute('placeholder', 'Enter New Password');
        await expect(this.confirmPasswordInput).toBeVisible();
        await expect(this.confirmPasswordInput).toHaveAttribute('placeholder', 'Enter Confirm Password');

        expect(await this.eyeToggles.count()).toBe(3);
        await expect(this.saveButton).toBeVisible();
        await expect(this.saveButton).toBeEnabled();
    }

    async verifyEyeVisibilityToggles() {
        const inputs = [this.oldPasswordInput, this.newPasswordInput, this.confirmPasswordInput];
        for (let i = 0; i < inputs.length; i++) {
            const input = inputs[i];
            const toggle = this.eyeToggles.nth(i);

            await input.fill('ToggleCheck@123');
            await expect(input).toHaveAttribute('type', 'password');

            await toggle.click();
            await expect(input).toHaveAttribute('type', 'text');

            await toggle.click();
            await expect(input).toHaveAttribute('type', 'password');
            await input.fill('');
        }
    }

    async changePasswordAndVerifySuccess(oldPassword: string, newPassword: string) {
        await this.oldPasswordInput.fill(oldPassword);
        await this.newPasswordInput.fill(newPassword);
        await this.confirmPasswordInput.fill(newPassword);

        const apiPromise = this.page.waitForResponse(
            (resp) => resp.url().includes('/api/auth/change_password/') && resp.request().method() === 'POST',
            { timeout: 25000 }
        );

        await this.saveButton.click();
        const resp = await apiPromise;
        expect(resp.status()).toBe(200);

        const body = await resp.json().catch(() => null);
        expect(body?.status).toBe(true);
        expect(body?.message).toMatch(/Password changed successfully/i);

        await expect(
            this.toastMessages.filter({ hasText: /Password changed successfully\./i }).first()
        ).toBeVisible({ timeout: 15000 });
    }

    async verifyReLoginRejectsOldAndAcceptsNew(email: string, oldPassword: string, newPassword: string) {
        const browser = this.page.context().browser();
        if (!browser) throw new Error('Browser instance unavailable for fresh login verification');

        const freshCtx = await browser.newContext({ storageState: { cookies: [], origins: [] } });
        try {
            const loginTab = await freshCtx.newPage();
            const loginHelper = new BasePage(loginTab);
            const emailField = loginTab.getByPlaceholder('Email');
            const passwordField = loginTab.getByPlaceholder('Password');
            const signInBtn = loginTab.getByRole('button', { name: 'Sign in' });

            await loginHelper.navigateUntilReady('/login', emailField);

            // Wait for backend auth cache / DB replica to reflect the updated password before UI sign-in checks
            await expect
                .poll(
                    async () => {
                        const probe = await freshCtx.request.post('/api/auth/login/', {
                            data: { email, password: oldPassword },
                        });
                        return probe.status();
                    },
                    {
                        message: 'Expected old password to be rejected with HTTP 400 after password update',
                        timeout: 15000,
                        intervals: [500, 1500, 2500, 3500],
                    }
                )
                .toBe(400);

            // 1. Verify UI rejection for old password (HTTP 400 + error toast)
            await emailField.fill(email);
            await passwordField.fill(oldPassword);

            const [oldResp] = await Promise.all([
                loginTab.waitForResponse(
                    (r) => r.url().includes('/api/auth/login/') && r.request().method() === 'POST',
                    { timeout: 25000 }
                ),
                signInBtn.click(),
            ]);
            expect(oldResp.status()).toBe(400);
            const oldBody = await oldResp.json().catch(() => null);
            expect(oldBody?.message).toMatch(/Invalid credentials/i);

            // 2. Verify UI login succeeds with the new password (HTTP 200 + authenticated header)
            await passwordField.fill(newPassword);
            const [newResp] = await Promise.all([
                loginTab.waitForResponse(
                    (r) => r.url().includes('/api/auth/login/') && r.request().method() === 'POST',
                    { timeout: 25000 }
                ),
                signInBtn.click(),
            ]);
            expect(newResp.status()).toBe(200);

            await expect(loginTab).not.toHaveURL(/\/login/i, { timeout: 30000 });
            const authenticatedIndicator = loginTab
                .locator('.ant-dropdown-trigger, .ant-avatar')
                .or(loginTab.getByRole('button', { name: /cloud-upload|bell/i }))
                .first();
            await expect(authenticatedIndicator).toBeVisible({ timeout: 45000 });
        } finally {
            await freshCtx.close();
        }
    }

    // ─── Negative & Edge Checks ───────────────────────────────────────────────

    async submitEmptyAndVerifyRequiredErrors() {
        let apiCalled = false;
        const listener = (req: { url: () => string }) => {
            if (req.url().includes('/api/auth/change_password/')) {
                apiCalled = true;
            }
        };
        this.page.on('request', listener);

        try {
            await this.saveButton.click();
            await expect(this.fieldErrors.filter({ hasText: 'Please Enter Old Password!' })).toBeVisible({
                timeout: 10000,
            });
            await expect(this.fieldErrors.filter({ hasText: 'Please Enter New Password!' })).toBeVisible({
                timeout: 10000,
            });
            await expect(this.fieldErrors.filter({ hasText: 'Please confirm your password!' })).toBeVisible({
                timeout: 10000,
            });
            expect(apiCalled).toBe(false);
        } finally {
            this.page.off('request', listener);
        }
    }

    async submitWeakAndMismatchedPasswords(oldPassword: string) {
        let apiCalled = false;
        const listener = (req: { url: () => string }) => {
            if (req.url().includes('/api/auth/change_password/')) {
                apiCalled = true;
            }
        };
        this.page.on('request', listener);

        try {
            await this.oldPasswordInput.fill(oldPassword);
            await this.newPasswordInput.fill('weak123');
            await this.confirmPasswordInput.fill('different123');
            await this.saveButton.click();

            await expect(
                this.fieldErrors.filter({
                    hasText: /Password must be at least 12 characters and include uppercase, lowercase, number, and special character/i,
                })
            ).toBeVisible({ timeout: 10000 });
            await expect(this.fieldErrors.filter({ hasText: 'Passwords do not match!' })).toBeVisible({
                timeout: 10000,
            });
            expect(apiCalled).toBe(false);
        } finally {
            this.page.off('request', listener);
        }
    }

    async submitWrongOldPasswordExpectError(wrongOldPassword: string, newPassword: string) {
        await this.oldPasswordInput.fill(wrongOldPassword);
        await this.newPasswordInput.fill(newPassword);
        await this.confirmPasswordInput.fill(newPassword);

        const apiPromise = this.page.waitForResponse(
            (resp) => resp.url().includes('/api/auth/change_password/') && resp.request().method() === 'POST',
            { timeout: 25000 }
        );

        await this.saveButton.click();
        const resp = await apiPromise;
        expect(resp.status()).toBe(400);

        const body = await resp.json().catch(() => null);
        expect(body?.message).toMatch(/Invalid old password/i);

        await expect(
            this.toastMessages.filter({ hasText: /Invalid old password\./i }).first()
        ).toBeVisible({ timeout: 15000 });
    }

    /** Documents BUG-CP-01: same Old & New password must trigger an error rather than a silent fake success toast. */
    async submitSameOldAndNewPasswordExpectRejection(password: string) {
        await this.oldPasswordInput.fill(password);
        await this.newPasswordInput.fill(password);
        await this.confirmPasswordInput.fill(password);

        await this.saveButton.click();

        // Wait deterministically for UI feedback (either a field error or a toast) before asserting rejection copy
        await this.fieldErrors.or(this.toastMessages).first().waitFor({ state: 'visible', timeout: 10000 });

        const samePasswordError = this.fieldErrors
            .or(this.toastMessages.filter({ hasText: /same|different|cannot/i }))
            .first();
        await expect(samePasswordError).toBeVisible({ timeout: 5000 });
    }
}
