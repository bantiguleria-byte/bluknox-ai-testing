import { test } from '@playwright/test';
import { TrainingMaterialPage } from '../pages/TrainingMaterialPage';
import { getRequiredEnv } from '../utils/env';

test.describe('Training Material Module — Public Access (/m/training-material)', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-TM-003: Verify public unauthenticated direct access to Training Material', async ({ page }) => {
        test.setTimeout(120000);
        const trainingPage = new TrainingMaterialPage(page);

        await trainingPage.openDirect();
        await trainingPage.verifyPublicAccessWithoutLogin();
    });
});

test.describe('Training Material Module Regression Suite (/profile → /m/training-material)', () => {
    let trainingPage: TrainingMaterialPage;

    // ─── 1. Positive Flows ────────────────────────────────────────────────────

    test('TC-TM-001: Verify authenticated sidebar navigation to Training Material', async ({ page }) => {
        test.setTimeout(120000);
        trainingPage = new TrainingMaterialPage(page);

        const email = getRequiredEnv('TEST_USER_EMAIL');
        const password = getRequiredEnv('TEST_USER_PASSWORD');

        await trainingPage.openViaProfileSidebarWithAuth(email, password);
        await trainingPage.verifySectionsAndLinkCounts(37);
    });

    test.describe('Direct /m/training-material Positive, Negative & Edge Checks', () => {
        test.beforeEach(async ({ page }) => {
            test.setTimeout(120000);
            trainingPage = new TrainingMaterialPage(page);
            await trainingPage.openDirect();
        });

        test('TC-TM-002: Verify all 3 category headings and 37 training article links render', async () => {
            await trainingPage.verifySectionsAndLinkCounts(37);
        });

        // ─── 2. Negative Flows ────────────────────────────────────────────────

        test('TC-TM-004: Verify invalid CMS article slug renders graceful 404 state', async () => {
            await trainingPage.openInvalidSlugAndVerifyGraceful404();
        });

        test('TC-TM-005: Verify Decrypt a ZIP file article link resolves cleanly (BUG-TM-03)', async () => {
            test.fail(true, 'BUG-TM-03: "Decrypt a ZIP file without importing data" (/m/decrypt-only) returns HTTP 404 even on production');
            await trainingPage.verifyDecryptOnlyArticleResolvesExpect200();
        });

        test('TC-TM-006: Verify staging links do not hardcode production domain (BUG-TM-01)', async () => {
            test.fail(true, 'BUG-TM-01: All 37 links hardcode https://bluknox.com/m/... instead of relative or staging URLs');
            await trainingPage.verifyStagingLinksDoNotHardcodeProduction();
        });

        // ─── 3. Edge Flows ────────────────────────────────────────────────────

        test('TC-TM-007: Verify link hygiene with 37 unique valid CMS hrefs and labels', async () => {
            await trainingPage.verifyLinkHygiene(37);
        });

        test('TC-TM-008: Verify representative staging CMS articles resolve 200 (BUG-TM-02)', async () => {
            test.fail(true, 'BUG-TM-02: All 37 /api/m/<slug>/ endpoints return HTTP 404 on staging');
            await trainingPage.verifyStagingRepresentativeArticlesReturn200();
        });
    });
});
