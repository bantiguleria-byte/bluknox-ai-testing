import { Page, Locator } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class FooterPage extends BasePage {
    readonly footer: Locator;
    readonly brandLogo: Locator;
    readonly brandTagline: Locator;
    readonly quickLinksHeading: Locator;
    readonly quickLinksAnchors: Locator;

    // Quick Links (scoped strictly inside <footer>)
    readonly chplListingLink: Locator;
    readonly mandatoryDisclosuresLink: Locator;
    readonly exportFormatLink: Locator;
    readonly privacyPolicyLink: Locator;

    // Privacy Policy 404 diagnostics
    readonly privacyPolicy404Code: Locator;
    readonly privacyPolicy404Heading: Locator;
    readonly privacyPolicy404Message: Locator;

    // Authenticated multi-subscription entry modal
    readonly primarySubModal: Locator;
    readonly primarySubGotItButton: Locator;

    // Products Links (kept for backwards compatibility with products.spec.ts)
    readonly classicLink: Locator;
    readonly healthcareLink: Locator;
    readonly enterpriseLink: Locator;
    readonly apiLink: Locator;
    readonly groupShareLink: Locator;

    constructor(page: Page) {
        super(page);
        this.footer = page.locator('footer');
        this.brandLogo = this.footer.getByText('BluKnox®', { exact: false }).first();
        this.brandTagline = this.footer.getByText('Secured data management & sharing across all devices');
        this.quickLinksHeading = this.footer.getByRole('heading', { name: 'Quick Links', level: 3 });
        this.quickLinksAnchors = this.quickLinksHeading.locator('..').locator('ul li a');

        this.chplListingLink = this.footer.getByRole('link', { name: 'ONC Health IT Certification CHPL Listing' });
        this.mandatoryDisclosuresLink = this.footer.getByRole('link', { name: 'ONC Health IT Certification Mandatory Disclosures' });
        this.exportFormatLink = this.footer.getByRole('link', { name: 'Patient Data Export Format' });
        this.privacyPolicyLink = this.footer.getByRole('link', { name: 'Privacy Policy' });

        this.privacyPolicy404Code = page.getByText('404', { exact: true });
        this.privacyPolicy404Heading = page.getByRole('heading', { name: 'No data found', level: 2 });
        this.privacyPolicy404Message = page.getByText('The file you’re trying to preview isn’t available.');

        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });

        this.classicLink = this.footer.getByRole('link', { name: /BluKnox Classic/i })
            .or(this.footer.getByText(/BluKnox Classic/i)).first();

        this.healthcareLink = this.footer.getByRole('link', { name: /BluKnox Healthcare/i })
            .or(this.footer.getByText(/BluKnox Healthcare/i)).first();

        this.enterpriseLink = this.footer.getByRole('link', { name: /BluKnox Enterprise/i })
            .or(this.footer.getByText(/BluKnox Enterprise/i)).first();

        this.apiLink = this.footer.getByRole('link', { name: /BluKnox API/i })
            .or(this.footer.getByText(/BluKnox API/i)).first();

        this.groupShareLink = this.footer.getByRole('link', { name: /BluKnox GroupShare/i })
            .or(this.footer.getByText(/BluKnox GroupShare/i)).first();
    }

    /**
     * Dismisses the Primary Subscription Notice dialog when running with an authenticated multi-subscription session.
     */
    async dismissPrimarySubscriptionModalIfPresent(timeout = 5000) {
        const visible = await this.primarySubModal
            .waitFor({ state: 'visible', timeout })
            .then(() => true)
            .catch(() => false);
        if (visible) {
            await this.primarySubGotItButton.click();
            await this.primarySubModal.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => { });
        }
    }

    /**
     * Navigates to /, dismisses any entry notice modal, and scrolls the footer into view.
     */
    async navigateAndScrollToFooter() {
        await this.navigateUntilReady('/', this.footer, 5, 12000);
        await this.dismissPrimarySubscriptionModalIfPresent(5000);
        await this.footer.scrollIntoViewIfNeeded();
        await this.quickLinksHeading.waitFor({ state: 'visible', timeout: 15000 });
    }

    private async clickLinkRobustly(linkLocator: Locator) {
        await this.dismissPrimarySubscriptionModalIfPresent(1000);
        await linkLocator.waitFor({ state: 'visible', timeout: 15000 });
        await linkLocator.scrollIntoViewIfNeeded();
        await linkLocator.click();
    }

    /**
     * Clicks a target="_blank" Quick Link and returns the opened popup Page.
     */
    async openExternalQuickLink(linkLocator: Locator): Promise<Page> {
        await this.dismissPrimarySubscriptionModalIfPresent(1000);
        await linkLocator.waitFor({ state: 'visible', timeout: 15000 });
        await linkLocator.scrollIntoViewIfNeeded();
        const [popup] = await Promise.all([
            this.page.waitForEvent('popup', { timeout: 20000 }),
            linkLocator.click(),
        ]);
        await popup.waitForLoadState('domcontentloaded', { timeout: 25000 });
        return popup;
    }

    async openCHPLListingPopup(): Promise<Page> {
        return this.openExternalQuickLink(this.chplListingLink);
    }

    async openMandatoryDisclosuresPopup(): Promise<Page> {
        return this.openExternalQuickLink(this.mandatoryDisclosuresLink);
    }

    async openExportFormatPopup(): Promise<Page> {
        return this.openExternalQuickLink(this.exportFormatLink);
    }

    async clickCHPLListing() {
        await this.clickLinkRobustly(this.chplListingLink);
    }

    async clickMandatoryDisclosures() {
        await this.clickLinkRobustly(this.mandatoryDisclosuresLink);
    }

    async clickExportFormat() {
        await this.clickLinkRobustly(this.exportFormatLink);
    }

    async clickPrivacyPolicy() {
        await this.clickLinkRobustly(this.privacyPolicyLink);
    }

    async clickClassic() {
        await this.clickLinkRobustly(this.classicLink);
    }

    async clickHealthcare() {
        await this.clickLinkRobustly(this.healthcareLink);
    }

    async clickEnterprise() {
        await this.clickLinkRobustly(this.enterpriseLink);
    }

    async clickAPI() {
        await this.clickLinkRobustly(this.apiLink);
    }

    async clickGroupShare() {
        await this.clickLinkRobustly(this.groupShareLink);
    }
}
