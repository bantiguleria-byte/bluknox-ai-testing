import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class StoriesPage extends BasePage {
    private readonly navStoriesLink: Locator;
    private readonly heroHeading: Locator;
    private readonly watchHeroCta: Locator;
    private readonly exploreHeroCta: Locator;
    private readonly featuredHeading: Locator;
    private readonly playFeaturedVideoBtn: Locator;
    private readonly allStoriesSection: Locator;
    private readonly allStoriesHeading: Locator;
    private readonly exploreStoryButtons: Locator;
    private readonly bottomCtaHeading: Locator;
    private readonly bottomStartTrialLink: Locator;
    private readonly freeTrialHeading: Locator;
    private readonly storyImages: Locator;
    private readonly storyModalDialog: Locator;

    private readonly profileHeading: Locator;
    private readonly primarySubModal: Locator;
    private readonly primarySubGotItButton: Locator;
    private readonly primarySubCloseButton: Locator;

    constructor(page: Page) {
        super(page);

        this.navStoriesLink = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Stories' });
        this.heroHeading = page.getByRole('heading', { name: 'See BluKnox in Your World.', level: 1 });
        this.watchHeroCta = page.locator('#cta-watch-hero');
        this.exploreHeroCta = page.locator('#cta-explore-hero');
        this.featuredHeading = page.getByRole('heading', { name: 'The Traveling Professional', level: 2 });
        this.playFeaturedVideoBtn = page.getByRole('button', { name: /Play Peter's Story video/i });
        this.allStoriesSection = page.locator('#all-stories');
        this.allStoriesHeading = page.getByRole('heading', { name: 'More Ways BluKnox Fits Your Life.', level: 2 });
        this.exploreStoryButtons = this.allStoriesSection.getByRole('button', { name: /Explore .* story/i });
        this.bottomCtaHeading = page.getByRole('heading', { name: 'Your files should fit the way you work.', level: 2 });
        this.bottomStartTrialLink = page.locator('#cta-start-trial');
        this.freeTrialHeading = page.getByRole('heading', { name: /Start your free trial today/i }).first();
        this.storyImages = page.locator('img[src*="/media/stories/"]');
        this.storyModalDialog = page.getByRole('dialog').filter({ hasNotText: /Primary Subscription Notice/i });

        this.profileHeading = page.locator('main').getByRole('heading', { name: 'Profile Settings' });
        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });
        this.primarySubCloseButton = this.primarySubModal.getByRole('button', { name: 'Close' });
    }

    /** Dismisses the async Primary Subscription Notice modal if present over the page. */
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

    /** Opens `/` and clicks the top navigation `Stories` link to reach `/m/bluknox-in-your-daily-life`. */
    async openViaTopNavFromHome() {
        await this.navigateUntilReady('/', this.navStoriesLink);

        const apiPromise = this.page
            .waitForResponse(
                (resp) => resp.url().includes('/api/m/bluknox-in-your-daily-life/') && resp.status() === 200,
                { timeout: 25000 }
            )
            .catch(() => null);

        await this.navStoriesLink.click();
        const apiResp = await apiPromise;
        if (apiResp) {
            expect(apiResp.status()).toBe(200);
        }

        await this.waitForStoriesReady();
    }

    /** Navigates directly to `/m/bluknox-in-your-daily-life` with CloudFront recovery. */
    async openDirect() {
        await this.navigateUntilReady('/m/bluknox-in-your-daily-life', this.heroHeading);
        await this.waitForStoriesReady();
    }

    /** Authenticates if required, then navigates to `/m/bluknox-in-your-daily-life`. */
    async openDirectWithAuth(email: string, password: string) {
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
        }

        await this.dismissPrimarySubscriptionModal();
        await this.openDirect();
    }

    private async waitForStoriesReady() {
        await expect(this.page).toHaveURL(/\/m\/bluknox-in-your-daily-life/i, { timeout: 25000 });
        await this.heroHeading.waitFor({ state: 'visible', timeout: 30000 });

        await this.primarySubModal
            .waitFor({ state: 'visible', timeout: 2000 })
            .then(() => this.dismissPrimarySubscriptionModal())
            .catch(() => {});
    }

    // ─── Positive Verifications ───────────────────────────────────────────────

    async verifyHeroAndMainHeadings() {
        await this.dismissPrimarySubscriptionModal();
        await expect(this.heroHeading).toBeVisible();
        await expect(this.featuredHeading).toBeVisible();
        await expect(this.allStoriesHeading).toBeVisible();
        await expect(this.bottomCtaHeading).toBeVisible();
        await expect(this.bottomStartTrialLink).toBeVisible();
    }

    async verifyHeroAnchorNavigation() {
        await this.dismissPrimarySubscriptionModal();

        await this.watchHeroCta.click();
        await expect(this.page).toHaveURL(/#featured-story$/);
        await expect(this.featuredHeading).toBeVisible();

        await this.exploreHeroCta.click();
        await expect(this.page).toHaveURL(/#all-stories$/);
        await expect(this.allStoriesHeading).toBeVisible();
    }

    async verifyAll7StoryCardsAndLoadedImages() {
        await this.dismissPrimarySubscriptionModal();
        await this.allStoriesSection.scrollIntoViewIfNeeded();

        const expectedTitles = [
            'The Marketing Executive',
            'The Pre-Sales Engineer',
            'The Research Scientist',
            'Complete Data Protection',
            'The Technology Manager',
            'Personal Use',
            'Student',
        ];

        for (const title of expectedTitles) {
            const cardHeading = this.allStoriesSection.getByRole('heading', { name: title });
            await cardHeading.scrollIntoViewIfNeeded();
            await expect(cardHeading).toBeVisible();
        }

        expect(await this.exploreStoryButtons.count()).toBe(7);

        const imgCount = await this.storyImages.count();
        expect(imgCount).toBeGreaterThanOrEqual(8);

        for (let i = 0; i < imgCount; i++) {
            const img = this.storyImages.nth(i);
            await img.scrollIntoViewIfNeeded();
            await expect
                .poll(
                    async () =>
                        img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
                    { timeout: 15000 }
                )
                .toBe(true);
        }
    }

    async clickBottomStartFreeTrialAndVerify() {
        await this.dismissPrimarySubscriptionModal();
        await this.bottomStartTrialLink.scrollIntoViewIfNeeded();
        await expect(this.bottomStartTrialLink).toHaveAttribute('href', /\/free-trial$/);

        await this.bottomStartTrialLink.click();
        await expect(this.page).toHaveURL(/\/free-trial/i, { timeout: 25000 });
        await expect(this.freeTrialHeading).toBeVisible({ timeout: 25000 });
    }

    // ─── Negative & Bug-Documenting Verifications ─────────────────────────────

    /** Documents BUG-STORIES-01 & BUG-STORIES-02: Play video button should open an active video modal/player. */
    async clickPlayFeaturedVideoExpectModal() {
        await this.dismissPrimarySubscriptionModal();
        await this.playFeaturedVideoBtn.scrollIntoViewIfNeeded();
        await this.playFeaturedVideoBtn.click();

        const modalOrVideo = this.storyModalDialog.or(this.page.locator('video')).first();
        await expect(modalOrVideo).toBeVisible({ timeout: 4000 });
    }

    /** Documents BUG-STORIES-01: Explore Story card button should open story detail modal. */
    async clickFirstStoryCardExploreExpectModal() {
        await this.dismissPrimarySubscriptionModal();
        const firstExploreBtn = this.exploreStoryButtons.first();
        await firstExploreBtn.scrollIntoViewIfNeeded();
        await firstExploreBtn.click();

        await expect(this.storyModalDialog.first()).toBeVisible({ timeout: 4000 });
    }

    // ─── Edge Verifications ───────────────────────────────────────────────────

    async verifyStagingLinksAndMediaDomain() {
        const ctaHrefs = await Promise.all([
            this.watchHeroCta.getAttribute('href'),
            this.exploreHeroCta.getAttribute('href'),
            this.bottomStartTrialLink.getAttribute('href'),
        ]);

        for (const href of ctaHrefs) {
            expect(href).toBeTruthy();
            expect(href!).not.toMatch(/^https:\/\/bluknox\.com/i);
        }

        const imgSrcs = await this.storyImages.evaluateAll((imgs) =>
            imgs.map((el) => el.getAttribute('src') || '')
        );
        expect(imgSrcs.length).toBeGreaterThanOrEqual(8);

        for (const src of imgSrcs) {
            expect(src).not.toMatch(/^https:\/\/bluknox\.com/i);
            expect(src).toMatch(/\/media\/stories\//i);
        }
    }
}
