import { test } from '@playwright/test';
import { LogoutPage } from '../pages/LogoutPage';
import { SignupPage, RegisteredUserDetails } from '../pages/SignupPage';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Logout Module — Fresh User Isolated Suite (Sidebar & Header Logout)', () => {
    let freshUser: RegisteredUserDetails;

    test.beforeAll(async ({ browser }) => {
        test.setTimeout(150000);
        const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } });
        try {
            const page = await ctx.newPage();
            freshUser = await new SignupPage(page).registerNewUser();
        } finally {
            await ctx.close();
        }
    });

    // ─── 1. Positive Flows ────────────────────────────────────────────────────

    test('TC-OUT-001: Verify sidebar Logout clears session tokens and redirects to home', async ({ page }) => {
        test.setTimeout(120000);
        const logoutPage = new LogoutPage(page);

        await logoutPage.loginWithCredentials(freshUser.email, freshUser.password);
        await logoutPage.openProfileForCurrentUser();
        await logoutPage.logoutViaSidebarAndVerify();
    });

    test('TC-OUT-002: Verify header avatar dropdown Logout clears tokens and redirects to home', async ({ page }) => {
        test.setTimeout(120000);
        const logoutPage = new LogoutPage(page);

        await logoutPage.loginWithCredentials(freshUser.email, freshUser.password);
        await logoutPage.logoutViaHeaderDropdownAndVerify();
    });

    test('TC-OUT-003: Verify user can re-login cleanly with credentials after logging out', async ({ page }) => {
        test.setTimeout(150000);
        const logoutPage = new LogoutPage(page);

        await logoutPage.loginWithCredentials(freshUser.email, freshUser.password);
        await logoutPage.openProfileForCurrentUser();
        await logoutPage.logoutViaSidebarAndVerify();
        await logoutPage.reLoginAndVerifyProfileRestored(freshUser.email, freshUser.password);
    });

    // ─── 2. Negative & Security Flows ─────────────────────────────────────────

    test('TC-OUT-004: Verify protected routes redirect to login after Logout', async ({ page }) => {
        test.setTimeout(150000);
        const logoutPage = new LogoutPage(page);

        await logoutPage.loginWithCredentials(freshUser.email, freshUser.password);
        await logoutPage.openProfileForCurrentUser();
        await logoutPage.logoutViaSidebarAndVerify();
        await logoutPage.verifyProtectedRoutesRedirectToLogin();
    });

    test('TC-OUT-005: Verify browser back button after Logout redirects to login', async ({ page }) => {
        test.setTimeout(120000);
        const logoutPage = new LogoutPage(page);

        await logoutPage.loginWithCredentials(freshUser.email, freshUser.password);
        await logoutPage.openProfileForCurrentUser();
        await logoutPage.logoutViaSidebarAndVerify();
        await logoutPage.verifyBrowserBackAfterLogoutRedirectsToLogin();
    });

    test('TC-OUT-006: Verify pre-logout Bearer token is invalidated server-side (BUG-LOGOUT-02)', async ({ page }) => {
        test.fail(true, 'BUG-LOGOUT-02: Logout only clears localStorage client-side without server-side token invalidation');
        test.setTimeout(120000);

        const logoutPage = new LogoutPage(page);

        await logoutPage.loginWithCredentials(freshUser.email, freshUser.password);
        await logoutPage.openProfileForCurrentUser();
        const tokens = await logoutPage.logoutViaSidebarAndVerify();
        await logoutPage.verifyOldAccessTokenRejectedByServerExpect401(tokens.access || '');
    });

    // ─── 3. Edge Flows ────────────────────────────────────────────────────────

    test('TC-OUT-007: Verify outer sidebar menuitem row responds to click (BUG-LOGOUT-01)', async ({ page }) => {
        test.fail(true, 'BUG-LOGOUT-01: Sidebar Logout handler is bound only to inner span text rather than full role=menuitem row');
        test.setTimeout(120000);

        const logoutPage = new LogoutPage(page);

        await logoutPage.loginWithCredentials(freshUser.email, freshUser.password);
        await logoutPage.openProfileForCurrentUser();
        await logoutPage.clickOuterSidebarLogoutMenuItemExpectLogout();
    });

    test('TC-OUT-008: Verify public pages remain accessible in logged-out state after Logout', async ({ page }) => {
        test.setTimeout(150000);
        const logoutPage = new LogoutPage(page);

        await logoutPage.loginWithCredentials(freshUser.email, freshUser.password);
        await logoutPage.openProfileForCurrentUser();
        await logoutPage.logoutViaSidebarAndVerify();
        await logoutPage.verifyPublicRoutesAccessibleAfterLogout();
    });
});
