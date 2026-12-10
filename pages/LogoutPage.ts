import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class LogoutPage extends BasePage {
    private readonly main: Locator;
    private readonly profileHeading: Locator;
    private readonly sidebarLogoutMenuItem: Locator;
    private readonly sidebarLogoutLabel: Locator;

    private readonly headerAvatarDropdown: Locator;
    private readonly visibleDropdownMenu: Locator;
    private readonly headerViewProfileOption: Locator;
    private readonly headerLogoutOption: Locator;

    private readonly loginHeaderControl: Locator;
    private readonly loginEmailInput: Locator;
    private readonly loginPasswordInput: Locator;
    private readonly loginSignInButton: Locator;

    private readonly trainingFunctionsHeading: Locator;
    private readonly contactHeading: Locator;

    constructor(page: Page) {
        super(page);

        this.main = page.locator('main');
        this.profileHeading = this.main.getByRole('heading', { name: 'Profile Settings' });
        this.sidebarLogoutMenuItem = page.locator('aside').getByRole('menuitem', { name: /Logout/i });
        this.sidebarLogoutLabel = page.locator('aside').getByText('Logout', { exact: true });

        this.headerAvatarDropdown = page.locator('.ant-dropdown-trigger').first();
        this.visibleDropdownMenu = page.locator('.ant-dropdown:not(.ant-dropdown-hidden)');
        this.headerViewProfileOption = this.visibleDropdownMenu.getByText('View Profile', { exact: true }).first();
        this.headerLogoutOption = this.visibleDropdownMenu.getByText('Logout', { exact: true }).first();

        this.loginHeaderControl = page
            .getByRole('link', { name: /Log in/i })
            .or(page.getByRole('button', { name: /Log in/i }))
            .first();
        this.loginEmailInput = page.getByPlaceholder('Email');
        this.loginPasswordInput = page.getByPlaceholder('Password');
        this.loginSignInButton = page.getByRole('button', { name: 'Sign in' });

        this.trainingFunctionsHeading = page.locator('.features').getByRole('heading', { name: 'BluKnox Functions' });
        this.contactHeading = page.getByRole('heading', { name: 'Contact Us', level: 4 });
    }

    async loginWithCredentials(email: string, password: string) {
        await this.navigateUntilReady('/login', this.loginEmailInput);
        await this.loginEmailInput.fill(email);
        await this.loginPasswordInput.fill(password);

        const [resp] = await Promise.all([
            this.page.waitForResponse(
                (r) => r.url().includes('/api/auth/login/') && r.request().method() === 'POST',
                { timeout: 25000 }
            ),
            this.loginSignInButton.click(),
        ]);
        expect(resp.status()).toBe(200);
        await expect(this.page).not.toHaveURL(/\/login/i, { timeout: 25000 });
        await this.headerAvatarDropdown.waitFor({ state: 'visible', timeout: 30000 });
    }

    async openProfileForCurrentUser() {
        if (await this.headerAvatarDropdown.isVisible().catch(() => false)) {
            await this.headerAvatarDropdown.click({ force: true });
            if (await this.headerViewProfileOption.isVisible({ timeout: 5000 }).catch(() => false)) {
                await this.headerViewProfileOption.click();
                const reachedProfile = await this.profileHeading
                    .waitFor({ state: 'visible', timeout: 15000 })
                    .then(() => true)
                    .catch(() => false);
                if (reachedProfile) {
                    return;
                }
            }
        }

        await this.navigateUntilReady('/profile', this.profileHeading);
        await expect(this.profileHeading).toBeVisible();
    }

    async getStoredAuthTokens(): Promise<{ access: string | null; refresh: string | null }> {
        return this.page.evaluate(() => ({
            access: localStorage.getItem('Intellix:access'),
            refresh: localStorage.getItem('Intellix:refresh'),
        }));
    }

    // ─── Positive Flows ───────────────────────────────────────────────────────

    async logoutViaSidebarAndVerify(): Promise<{ access: string | null; refresh: string | null }> {
        const beforeTokens = await this.getStoredAuthTokens();
        expect(beforeTokens.access).toBeTruthy();
        expect(beforeTokens.refresh).toBeTruthy();

        await expect(this.sidebarLogoutLabel).toBeVisible({ timeout: 15000 });
        await this.sidebarLogoutLabel.click();

        await this.page.waitForURL((url) => url.pathname === '/', { timeout: 25000 });
        await expect(this.loginHeaderControl).toBeVisible({ timeout: 20000 });

        const afterTokens = await this.getStoredAuthTokens();
        expect(afterTokens.access).toBeNull();
        expect(afterTokens.refresh).toBeNull();

        return beforeTokens;
    }

    async logoutViaHeaderDropdownAndVerify() {
        await this.headerAvatarDropdown.waitFor({ state: 'visible', timeout: 25000 });
        await this.headerAvatarDropdown.click({ force: true });

        await expect(this.visibleDropdownMenu).toBeVisible({ timeout: 10000 });
        await expect(this.headerViewProfileOption).toBeVisible();
        await expect(this.headerLogoutOption).toBeVisible();

        await this.headerLogoutOption.click();
        await this.page.waitForURL((url) => url.pathname === '/', { timeout: 25000 });
        await expect(this.loginHeaderControl).toBeVisible({ timeout: 20000 });

        const afterTokens = await this.getStoredAuthTokens();
        expect(afterTokens.access).toBeNull();
        expect(afterTokens.refresh).toBeNull();
    }

    async reLoginAndVerifyProfileRestored(email: string, password: string) {
        if (await this.loginHeaderControl.isVisible().catch(() => false)) {
            await this.loginHeaderControl.click();
            await this.loginEmailInput.waitFor({ state: 'visible', timeout: 15000 }).catch(async () => {
                await this.navigateUntilReady('/login', this.loginEmailInput);
            });
        } else {
            await this.navigateUntilReady('/login', this.loginEmailInput);
        }

        await this.loginEmailInput.fill(email);
        await this.loginPasswordInput.fill(password);

        const [resp] = await Promise.all([
            this.page.waitForResponse(
                (r) => r.url().includes('/api/auth/login/') && r.request().method() === 'POST',
                { timeout: 25000 }
            ),
            this.loginSignInButton.click(),
        ]);
        expect(resp.status()).toBe(200);

        await expect(this.page).not.toHaveURL(/\/login/i, { timeout: 25000 });
        await this.headerAvatarDropdown.waitFor({ state: 'visible', timeout: 30000 });
        await this.openProfileForCurrentUser();

        const restoredTokens = await this.getStoredAuthTokens();
        expect(restoredTokens.access).toBeTruthy();
        expect(restoredTokens.refresh).toBeTruthy();
    }

    // ─── Negative & Security Flows ────────────────────────────────────────────

    async verifyProtectedRoutesRedirectToLogin() {
        for (const route of ['/profile', '/orders', '/billing', '/change-password']) {
            await this.navigateUntilReady(route, this.loginEmailInput);
            await expect(this.page).toHaveURL(/\/login/i, { timeout: 25000 });
            await expect(this.loginEmailInput).toBeVisible({ timeout: 15000 });
        }
    }

    async verifyBrowserBackAfterLogoutRedirectsToLogin() {
        await this.page.goBack();
        await expect(this.page).toHaveURL(/\/login/i, { timeout: 25000 });
        await expect(this.loginEmailInput).toBeVisible({ timeout: 20000 });
    }

    /** Documents BUG-LOGOUT-02: pre-logout JWT should be invalidated server-side (`401`) after logout. */
    async verifyOldAccessTokenRejectedByServerExpect401(oldAccessToken: string) {
        const resp = await this.page.context().request.get('/api/auth/profile/', {
            headers: { Authorization: `Bearer ${oldAccessToken}` },
        });
        expect(resp.status()).toBe(401);
    }

    // ─── Edge Flows ───────────────────────────────────────────────────────────

    /** Documents BUG-LOGOUT-01: full sidebar `menuitem` row should trigger logout even outside inner span text. */
    async clickOuterSidebarLogoutMenuItemExpectLogout() {
        await expect(this.sidebarLogoutMenuItem).toBeVisible({ timeout: 15000 });
        const box = await this.sidebarLogoutMenuItem.boundingBox();
        if (!box) throw new Error('Sidebar Logout menuitem bounding box unavailable');

        // Click near right edge of the menuitem row padding (outside inner span text)
        await this.page.mouse.click(box.x + box.width - 16, box.y + box.height / 2);
        await expect(this.page).toHaveURL((url) => url.pathname === '/', { timeout: 5000 });
    }

    async verifyPublicRoutesAccessibleAfterLogout() {
        await this.navigateUntilReady('/m/training-material', this.trainingFunctionsHeading);
        await expect(this.loginHeaderControl).toBeVisible({ timeout: 15000 });

        await this.navigateUntilReady('/contact-us', this.contactHeading);
        await expect(this.loginHeaderControl).toBeVisible({ timeout: 15000 });
    }
}
