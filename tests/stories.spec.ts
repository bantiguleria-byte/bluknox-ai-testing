import { test } from '@playwright/test';
import { StoriesPage } from '../pages/StoriesPage';
import { getRequiredEnv } from '../utils/env';

test.describe('Stories Module — Public Flows (/m/bluknox-in-your-daily-life)', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-STR-001: Verify top-nav Stories navigation and main section headings', async ({ page }) => {
        test.setTimeout(120000);
        const storiesPage = new StoriesPage(page);

        await storiesPage.openViaTopNavFromHome();
        await storiesPage.verifyHeroAndMainHeadings();
    });

    test.describe('Direct /m/bluknox-in-your-daily-life Public Checks', () => {
        let storiesPage: StoriesPage;

        test.beforeEach(async ({ page }) => {
            test.setTimeout(120000);
            storiesPage = new StoriesPage(page);
            await storiesPage.openDirect();
        });

        test('TC-STR-002: Verify hero CTA anchor links scroll and update URL hash', async () => {
            await storiesPage.verifyHeroAnchorNavigation();
        });

        test('TC-STR-003: Verify all 7 story cards display titles and loaded .webp images', async () => {
            await storiesPage.verifyAll7StoryCardsAndLoadedImages();
        });

        test('TC-STR-004: Verify bottom Start Free Trial CTA navigates to /free-trial', async () => {
            await storiesPage.clickBottomStartFreeTrialAndVerify();
        });

        test('TC-STR-005: Verify Play featured video button opens video modal (BUG-STORIES-01 / BUG-STORIES-02)', async () => {
            test.fail(true, 'BUG-STORIES-01 / BUG-STORIES-02: Injected CMS inline script does not run in React and video URL is placeholder');
            await storiesPage.clickPlayFeaturedVideoExpectModal();
        });

        test('TC-STR-006: Verify Explore Story card button opens story modal (BUG-STORIES-01)', async () => {
            test.fail(true, 'BUG-STORIES-01: Injected CMS inline script does not run in React leaving all 7 story buttons inert');
            await storiesPage.clickFirstStoryCardExploreExpectModal();
        });

        test('TC-STR-008: Verify in-page Stories CTAs and .webp assets stay on staging domain', async () => {
            await storiesPage.verifyStagingLinksAndMediaDomain();
        });
    });
});

test.describe('Stories Module — Authenticated Session Flow', () => {
    test('TC-STR-007: Verify authenticated user can open public Stories route cleanly', async ({ page }) => {
        test.setTimeout(120000);
        const storiesPage = new StoriesPage(page);

        const email = getRequiredEnv('TEST_USER_EMAIL');
        const password = getRequiredEnv('TEST_USER_PASSWORD');

        await storiesPage.openDirectWithAuth(email, password);
        await storiesPage.verifyHeroAndMainHeadings();
    });
});
