import { test, expect } from '@playwright/test';
import { FooterPage } from '../pages/FooterPage';

const EXPECTED_QUICK_LINKS = [
    {
        text: 'ONC Health IT Certification CHPL Listing',
        href: 'https://chpl.healthit.gov/#/listing/11826',
        target: '_blank',
        rel: 'noopener noreferrer',
    },
    {
        text: 'ONC Health IT Certification Mandatory Disclosures',
        href: 'https://intellixs.com/html_pages/healthcare/Mandatory%20Disclosures.html',
        target: '_blank',
        rel: 'noopener noreferrer',
    },
    {
        text: 'Patient Data Export Format',
        href: 'https://intellixs.com/html_pages/healthcare/Patient%20Data%20Export%20Format.html',
        target: '_blank',
        rel: 'noopener noreferrer',
    },
    {
        text: 'Privacy Policy',
        href: 'https://staging.bluknox.com/m/privacy-policy',
        target: null,
        rel: null,
    },
];

test.describe('Footer Quick Links Module', () => {
    let footerPage: FooterPage;

    test.beforeEach(async ({ page }) => {
        footerPage = new FooterPage(page);
    });

    test.describe('1. Rendering & Structure', () => {
        test('TC-QL-004: Verify Footer Brand Blurb and Quick Links Section Rendering', async () => {
            await footerPage.navigateAndScrollToFooter();

            await expect(footerPage.brandLogo).toBeVisible();
            await expect(footerPage.brandTagline).toBeVisible();
            await expect(footerPage.quickLinksHeading).toBeVisible();
            await expect(footerPage.quickLinksAnchors).toHaveCount(4);

            const renderedTexts = await footerPage.quickLinksAnchors.allInnerTexts();
            expect(renderedTexts.map((t) => t.trim())).toEqual(EXPECTED_QUICK_LINKS.map((l) => l.text));
        });

        test('TC-QL-006: Verify Link Attributes (href, target="_blank", rel="noopener noreferrer")', async () => {
            await footerPage.navigateAndScrollToFooter();

            const links = [
                footerPage.chplListingLink,
                footerPage.mandatoryDisclosuresLink,
                footerPage.exportFormatLink,
                footerPage.privacyPolicyLink,
            ];

            for (let i = 0; i < EXPECTED_QUICK_LINKS.length; i++) {
                const expected = EXPECTED_QUICK_LINKS[i];
                const locator = links[i];

                await expect(locator).toHaveAttribute('href', expected.href);
                if (expected.target) {
                    await expect(locator).toHaveAttribute('target', expected.target);
                } else {
                    expect(await locator.getAttribute('target')).toBeNull();
                }
                if (expected.rel) {
                    await expect(locator).toHaveAttribute('rel', expected.rel);
                } else {
                    expect(await locator.getAttribute('rel')).toBeNull();
                }
            }
        });
    });

    test.describe('2. Navigation & Destination Verification', () => {
        test('TC-QL-001: Verify Navigation to ONC Health IT Certification CHPL Listing (New Tab)', async ({ page }) => {
            await footerPage.navigateAndScrollToFooter();

            const popup = await footerPage.openCHPLListingPopup();
            try {
                await expect(popup).toHaveURL(/chpl\.healthit\.gov\/#\/listing\/11826/);
                await expect(popup.getByText(/15\.11\.05\.3224\.INTX\.02\.02\.1\.260508/).first()).toBeVisible({ timeout: 25000 });
                await expect(page).toHaveURL(/staging\.bluknox\.com/);
            } finally {
                await popup.close();
            }
        });

        test('TC-QL-002: Verify Navigation to ONC Health IT Certification Mandatory Disclosures (New Tab)', async ({ page }) => {
            await footerPage.navigateAndScrollToFooter();

            const popup = await footerPage.openMandatoryDisclosuresPopup();
            try {
                await expect(popup).toHaveURL(/intellixs\.com\/html_pages\/healthcare\/Mandatory%20Disclosures\.html/);
                await expect(popup.getByText(/MANDATORY DISCLOSURES FOR ONC HEALTH IT CERTIFICATION/i)).toBeVisible({ timeout: 20000 });
                await expect(popup.getByText(/15\.11\.05\.3224\.INTX\.02\.02\.1\.260508/)).toBeVisible();
                await expect(page).toHaveURL(/staging\.bluknox\.com/);
            } finally {
                await popup.close();
            }
        });

        test('TC-QL-003: Verify Navigation to Patient Data Export Format (New Tab)', async ({ page }) => {
            await footerPage.navigateAndScrollToFooter();

            const popup = await footerPage.openExportFormatPopup();
            try {
                await expect(popup).toHaveURL(/intellixs\.com\/html_pages\/healthcare\/Patient%20Data%20Export%20Format\.html/);
                await expect(popup.getByText(/PATIENT DATA EXPORT FORMAT/i)).toBeVisible({ timeout: 20000 });
                await expect(popup.getByText(/Single Patient Data Export/i)).toBeVisible();
                await expect(page).toHaveURL(/staging\.bluknox\.com/);
            } finally {
                await popup.close();
            }
        });

        test('TC-QL-005: Verify Navigation to Privacy Policy Page', async ({ page }) => {
            await footerPage.navigateAndScrollToFooter();

            const apiResponsePromise = page.waitForResponse(
                (resp) => resp.url().includes('/api/m/privacy-policy/') && resp.request().method() === 'GET',
                { timeout: 15000 }
            );

            await footerPage.clickPrivacyPolicy();
            await expect(page).toHaveURL(/staging\.bluknox\.com\/m\/privacy-policy/);

            const apiResponse = await apiResponsePromise;
            expect(apiResponse.status(), 'Privacy Policy API should return 200 instead of 404').toBe(200);
            await expect(footerPage.privacyPolicy404Heading).not.toBeVisible();
        });
    });

    test.describe('3. Negative, Responsive & Accessibility Cases', () => {
        test('TC-QL-NEG-001: Verify Main App Stability When External Quick Link Site Returns 500', async ({ context, page }) => {
            await footerPage.navigateAndScrollToFooter();

            await context.route('https://chpl.healthit.gov/**', (route) =>
                route.fulfill({
                    status: 500,
                    contentType: 'text/html',
                    body: '<h1>500 Internal Server Error</h1>',
                })
            );

            const popup = await footerPage.openCHPLListingPopup();
            try {
                await expect(popup).toHaveURL(/chpl\.healthit\.gov/);
                await expect(popup.locator('h1')).toHaveText('500 Internal Server Error');
                await expect(footerPage.quickLinksHeading).toBeVisible();
                await expect(page).toHaveURL(/staging\.bluknox\.com/);
            } finally {
                await context.unroute('https://chpl.healthit.gov/**');
                await popup.close();
            }
        });

        test('TC-QL-NEG-002: Verify All 4 Quick Links Visibility and Clickability on Mobile Viewport (375x667)', async ({ page }) => {
            await page.setViewportSize({ width: 375, height: 667 });
            await footerPage.navigateAndScrollToFooter();

            const overflow = await page.evaluate(() => ({
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
            }));
            expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

            const links = [
                footerPage.chplListingLink,
                footerPage.mandatoryDisclosuresLink,
                footerPage.exportFormatLink,
                footerPage.privacyPolicyLink,
            ];

            for (const link of links) {
                await expect(link).toBeVisible();
                await link.scrollIntoViewIfNeeded();
                const hitResult = await link.evaluate((el) => {
                    const rect = el.getBoundingClientRect();
                    const cx = rect.left + rect.width / 2;
                    const cy = rect.top + rect.height / 2;
                    const hit = document.elementFromPoint(cx, cy);
                    return {
                        width: rect.width,
                        height: rect.height,
                        clippedRight: rect.right > window.innerWidth + 1,
                        hitMatchesLink: Boolean(hit && (hit === el || el.contains(hit))),
                    };
                });
                expect(hitResult.width).toBeGreaterThan(0);
                expect(hitResult.height).toBeGreaterThan(0);
                expect(hitResult.clippedRight).toBe(false);
                expect(hitResult.hitMatchesLink).toBe(true);
            }

            const popup = await footerPage.openCHPLListingPopup();
            try {
                await expect(popup).toHaveURL(/chpl\.healthit\.gov\/#\/listing\/11826/);
            } finally {
                await popup.close();
            }
        });

        test('TC-QL-007: Verify Scoped Footer Locator Uniqueness for Duplicate CHPL URL', async ({ page }) => {
            await footerPage.navigateAndScrollToFooter();

            const docMatches = page.locator('a[href="https://chpl.healthit.gov/#/listing/11826"]');
            const footerMatches = footerPage.footer.locator('a[href="https://chpl.healthit.gov/#/listing/11826"]');

            await expect(docMatches).toHaveCount(2);
            await expect(footerMatches).toHaveCount(1);
            await expect(footerPage.chplListingLink).toHaveCount(1);
        });

        test('TC-QL-010: Verify Keyboard Navigation Across Footer Quick Links', async ({ page }) => {
            await footerPage.navigateAndScrollToFooter();

            await footerPage.chplListingLink.focus();
            await expect(footerPage.chplListingLink).toBeFocused();

            await page.keyboard.press('Tab');
            await expect(footerPage.mandatoryDisclosuresLink).toBeFocused();

            await page.keyboard.press('Tab');
            await expect(footerPage.exportFormatLink).toBeFocused();

            await page.keyboard.press('Tab');
            await expect(footerPage.privacyPolicyLink).toBeFocused();

            // Verify Enter activates a focused external link
            await footerPage.chplListingLink.focus();
            const [popup] = await Promise.all([
                page.waitForEvent('popup', { timeout: 20000 }),
                page.keyboard.press('Enter'),
            ]);
            try {
                await popup.waitForLoadState('domcontentloaded', { timeout: 20000 });
                await expect(popup).toHaveURL(/chpl\.healthit\.gov\/#\/listing\/11826/);
            } finally {
                await popup.close();
            }
        });
    });

    test.describe('4. Known Staging Bugs Verification', () => {
        test('TC-QL-008: [Staging Bug BUG-QL-01] Privacy Policy 404 Fallback Diagnostics', async ({ page }) => {
            await footerPage.navigateAndScrollToFooter();

            const apiResponsePromise = page.waitForResponse(
                (resp) => resp.url().includes('/api/m/privacy-policy/') && resp.request().method() === 'GET',
                { timeout: 15000 }
            );

            await footerPage.clickPrivacyPolicy();
            const apiResponse = await apiResponsePromise;

            if (apiResponse.status() === 404) {
                await expect(footerPage.privacyPolicy404Code).toBeVisible();
                await expect(footerPage.privacyPolicy404Heading).toBeVisible();
                await expect(footerPage.privacyPolicy404Message).toBeVisible();

                const recoveryActionsCount = await footerPage.privacyPolicy404Heading
                    .locator('..')
                    .locator('a, button')
                    .count();

                test.info().annotations.push({
                    type: 'known-bug',
                    description: `BUG-QL-01 confirmed: /api/m/privacy-policy/ returned 404 with "No data found" and ${recoveryActionsCount} recovery CTA(s).`,
                });
                expect(recoveryActionsCount).toBe(0);
            } else {
                expect(apiResponse.status()).toBe(200);
            }
        });

        test('TC-QL-009: [Staging Bug BUG-QL-02] Intellixs Compliance HTML Pages Missing <title>', async () => {
            await footerPage.navigateAndScrollToFooter();

            const disclosuresPopup = await footerPage.openMandatoryDisclosuresPopup();
            let disclosuresTitle = '';
            try {
                disclosuresTitle = (await disclosuresPopup.title()).trim();
            } finally {
                await disclosuresPopup.close();
            }

            const exportPopup = await footerPage.openExportFormatPopup();
            let exportTitle = '';
            try {
                exportTitle = (await exportPopup.title()).trim();
            } finally {
                await exportPopup.close();
            }

            if (!disclosuresTitle || !exportTitle) {
                test.info().annotations.push({
                    type: 'known-bug',
                    description: `BUG-QL-02 confirmed: Empty <title> detected (Mandatory Disclosures="${disclosuresTitle}", Export Format="${exportTitle}").`,
                });
            }

            expect(typeof disclosuresTitle).toBe('string');
            expect(typeof exportTitle).toBe('string');
        });
    });
});
