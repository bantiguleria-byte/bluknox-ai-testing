import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class TrainingMaterialPage extends BasePage {
    private readonly profileHeading: Locator;
    private readonly sidebarTrainingLink: Locator;
    private readonly primarySubModal: Locator;
    private readonly primarySubGotItButton: Locator;
    private readonly primarySubCloseButton: Locator;

    private readonly contentContainer: Locator;
    private readonly functionsHeading: Locator;
    private readonly videosHeading: Locator;
    private readonly dailyLifeHeading: Locator;
    private readonly trainingLinks: Locator;
    private readonly notFoundState: Locator;

    constructor(page: Page) {
        super(page);

        this.profileHeading = page.locator('main').getByRole('heading', { name: 'Profile Settings' });
        this.sidebarTrainingLink = page.getByRole('link', { name: /Training Material/i }).first();

        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });
        this.primarySubCloseButton = this.primarySubModal.getByRole('button', { name: 'Close' });

        this.contentContainer = page.locator('.features');
        this.functionsHeading = this.contentContainer.getByRole('heading', { name: 'BluKnox Functions' });
        this.videosHeading = this.contentContainer.getByRole('heading', { name: 'YouTube Educational Videos' });
        this.dailyLifeHeading = this.contentContainer.getByRole('heading', { name: 'BluKnox in Your Daily Life' });
        this.trainingLinks = this.contentContainer.locator('a');
        this.notFoundState = page
            .getByRole('heading', { name: /No data found/i })
            .or(page.getByText(/The file you’re trying to preview isn’t available|The file you're trying to preview isn't available/i))
            .first();
    }

    /** Dismisses the async Primary Subscription Notice modal if present. */
    async dismissPrimarySubscriptionModal() {
        if (await this.primarySubModal.isVisible().catch(() => false)) {
            if (await this.primarySubGotItButton.isVisible().catch(() => false)) {
                await this.primarySubGotItButton.click();
            } else if (await this.primarySubCloseButton.isVisible().catch(() => false)) {
                await this.primarySubCloseButton.click();
            }
            await expect(this.primarySubModal).toBeHidden({ timeout: 10000 });
        }
    }

    /** Signs in if needed on `/profile`, dismisses any modal, and clicks the `Training Material` sidebar link. */
    async openViaProfileSidebarWithAuth(email: string, password: string) {
        const emailField = this.page.getByPlaceholder('Email');
        const settledTarget = this.profileHeading.or(this.primarySubModal).or(emailField).first();

        await this.navigateUntilReady('/profile', settledTarget);

        if (this.page.url().includes('/login') || (await emailField.isVisible().catch(() => false))) {
            await emailField.fill(email);
            await this.page.getByPlaceholder('Password').fill(password);
            await this.page.getByRole('button', { name: 'Sign in' }).click();
            await this.profileHeading
                .or(this.primarySubModal)
                .or(this.page.getByRole('button', { name: /cloud-upload|bell/i }))
                .or(this.page.locator('.ant-avatar, .ant-dropdown-trigger'))
                .first()
                .waitFor({ state: 'visible', timeout: 60000 });

            if (!this.page.url().includes('/profile')) {
                await this.navigateUntilReady('/profile', this.profileHeading);
            }
        }

        await this.profileHeading.waitFor({ state: 'visible', timeout: 45000 });

        await this.primarySubModal
            .waitFor({ state: 'visible', timeout: 2500 })
            .then(() => this.dismissPrimarySubscriptionModal())
            .catch(() => {});

        await expect(this.sidebarTrainingLink).toBeVisible({ timeout: 15000 });
        await this.dismissPrimarySubscriptionModal();

        const apiPromise = this.page
            .waitForResponse(
                (resp) => resp.url().includes('/api/m/training-material/') && resp.status() === 200,
                { timeout: 25000 }
            )
            .catch(() => null);

        await this.sidebarTrainingLink.click();
        const apiResp = await apiPromise;
        if (apiResp) {
            expect(apiResp.status()).toBe(200);
        }

        await this.waitForTrainingPageReady();
    }

    /** Opens `/m/training-material` directly with CloudFront blank-screen recovery. */
    async openDirect() {
        await this.navigateUntilReady('/m/training-material', this.functionsHeading);
        await this.waitForTrainingPageReady();
    }

    private async waitForTrainingPageReady() {
        await expect(this.page).toHaveURL(/\/m\/training-material/i, { timeout: 25000 });
        await this.functionsHeading.waitFor({ state: 'visible', timeout: 30000 });

        await this.primarySubModal
            .waitFor({ state: 'visible', timeout: 2000 })
            .then(() => this.dismissPrimarySubscriptionModal())
            .catch(() => {});
    }

    // ─── Positive Verifications ───────────────────────────────────────────────

    async verifySectionsAndLinkCounts(expectedTotal = 37) {
        await expect(this.functionsHeading).toBeVisible();
        await expect(this.videosHeading).toBeVisible();
        await expect(this.dailyLifeHeading).toBeVisible();

        const linkCount = await this.trainingLinks.count();
        expect(linkCount).toBe(expectedTotal);
    }

    async verifyPublicAccessWithoutLogin() {
        await expect(this.page).toHaveURL(/\/m\/training-material/i);
        await expect(this.page).not.toHaveURL(/\/login/i);
        await expect(this.functionsHeading).toBeVisible();
        await expect(this.videosHeading).toBeVisible();
        await expect(this.dailyLifeHeading).toBeVisible();
    }

    // ─── Negative & Edge Verifications ────────────────────────────────────────

    async openInvalidSlugAndVerifyGraceful404(slug = 'non-existent-training-slug-9999') {
        const apiPromise = this.page.waitForResponse(
            (resp) => resp.url().includes(`/api/m/${slug}/`) && resp.request().method() === 'GET',
            { timeout: 25000 }
        );

        await this.navigateUntilReady(`/m/${slug}`, this.notFoundState);
        const resp = await apiPromise.catch(() => null);
        if (resp) {
            expect(resp.status()).toBe(404);
        }

        await expect(this.notFoundState).toBeVisible({ timeout: 15000 });
        await expect(this.page.locator('body')).toContainText(/404|No data found/i);
    }

    async verifyLinkHygiene(expectedTotal = 37) {
        const links = await this.trainingLinks.evaluateAll((anchors) =>
            anchors.map((a) => ({
                text: (a.textContent || '').replace(/\s+/g, ' ').trim(),
                href: a.getAttribute('href') || '',
            }))
        );

        expect(links.length).toBe(expectedTotal);

        const hrefs: string[] = [];
        for (const item of links) {
            expect(item.text.length).toBeGreaterThan(0);
            expect(item.href.length).toBeGreaterThan(0);
            expect(item.href).not.toBe('#');
            expect(item.href.toLowerCase()).not.toContain('javascript:');
            expect(item.href).toMatch(/\/m\/[a-z0-9-]+/i);
            hrefs.push(item.href);
        }

        expect(new Set(hrefs).size).toBe(expectedTotal);
    }

    /** Documents BUG-TM-03: "Decrypt a ZIP file without importing data" returns 404 even on production. */
    async verifyDecryptOnlyArticleResolvesExpect200() {
        const targetLink = this.contentContainer.getByRole('link', {
            name: /Decrypt a ZIP file without importing data/i,
        });
        await expect(targetLink).toBeVisible();
        const href = (await targetLink.getAttribute('href')) || '';
        const slug = href.split('/m/')[1];
        expect(slug).toBe('decrypt-only');

        const apiUrl = new URL(`/api/m/${slug}/`, href).toString();
        const resp = await this.page.context().request.get(apiUrl);
        expect(resp.status()).toBe(200);
    }

    /** Documents BUG-TM-01: staging links hardcode production domain `https://bluknox.com/m/...`. */
    async verifyStagingLinksDoNotHardcodeProduction() {
        const hrefs = await this.trainingLinks.evaluateAll((anchors) =>
            anchors.map((a) => a.getAttribute('href') || '')
        );
        expect(hrefs.length).toBeGreaterThan(0);

        for (const href of hrefs) {
            const isRelativeOrStaging =
                href.startsWith('/') || /^https:\/\/staging\.bluknox\.com\/m\//i.test(href);
            expect(isRelativeOrStaging).toBe(true);
        }
    }

    /** Documents BUG-TM-02: staging CMS returns 404 for representative article slugs across all 3 sections. */
    async verifyStagingRepresentativeArticlesReturn200() {
        const sampleSlugs = [
            'add-bookmark',
            'chapter-1-securing-files-on-pc-sharing-them-edu',
            'view-sensitive-files-on-phone',
        ];
        const origin = new URL(this.page.url()).origin;

        for (const slug of sampleSlugs) {
            const resp = await this.page.context().request.get(`${origin}/api/m/${slug}/`);
            expect(resp.status()).toBe(200);
        }
    }
}
