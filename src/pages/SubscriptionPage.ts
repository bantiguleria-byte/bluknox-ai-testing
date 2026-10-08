import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { CONSTANTS } from '../data/constants';

export class SubscriptionPage extends BasePage {
    private readonly selectPlanButtons: Locator;
    private readonly addonCheckboxes: Locator;
    private readonly checkoutButton: Locator;
    private readonly proceedButton: Locator;
    private selectedPlanName: 'Personal Plan' | 'Business Plan' = 'Personal Plan';

    constructor(page: Page) {
        super(page);
        this.selectPlanButtons = page.getByRole('button', { name: 'SELECT PLAN' });
        this.addonCheckboxes = page.locator("input[type='checkbox']");
        this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
        this.proceedButton = page.getByRole('button', { name: 'Proceed' });
    }

    async goTo() {
        // Navigate to the product page which leads to subscription plans
        await this.navigateTo(CONSTANTS.PRODUCTS.CLASSIC_PATH);
        
        // Wait for text-based visibility to ensure page is loaded
        await this.page.locator('text=Subscription').waitFor({ state: 'visible', timeout: 30000 });

        if (await this.cartBadgeCount() > 0) {
            await this.clearCart();
            await this.closeOrderSummaryIfOpen();
        }

        // If Order Summary drawer is open, close it to avoid obscuring cards
        await this.closeOrderSummaryIfOpen();

        const viewPlansBtn = this.page.getByRole('button', { name: 'View Subscription Plans' });
        await viewPlansBtn.scrollIntoViewIfNeeded();
        await viewPlansBtn.waitFor({ state: 'visible', timeout: 20000 });
        await viewPlansBtn.click();
        
        // Wait for the specific heading that indicates plans section is loaded
        const plansHeading = this.page.getByText('Pick the plan of your choice');
        await plansHeading.waitFor({ state: 'visible', timeout: 15000 });
    }

    async selectPlan(planName: 'Personal Plan' | 'Business Plan') {
        this.selectedPlanName = planName;

        // Wait for the plan heading to be visible
        const fullName = planName === 'Personal Plan'
            ? 'Personal Plan (per user) - Introductory Price'
            : 'Business Plan (per user) - Introductory Price';
        const planHeading = this.page.getByRole('heading', { name: fullName });
        await planHeading.waitFor({ state: 'visible', timeout: 30000 });

        const planCard = this.getPlanCard(planName);
        const selectButton = planCard.getByRole('button', { name: /^SELECT PLAN$/ });
        await selectButton.waitFor({ state: 'visible', timeout: 10000 });
        await this.resetPlanAddonSelections(planCard);
        await selectButton.scrollIntoViewIfNeeded();
        await selectButton.click();

        // Wait for Order Summary sidebar to appear/update
        await this.orderSummaryDrawer().getByRole('heading', { name: /order summary/i }).waitFor({ state: 'visible', timeout: 30000 });
    }

    async selectAddon(addonName: string) {
        await this.closeOrderSummaryIfOpen();

        const checkbox = await this.getAddonCheckbox(addonName);
        
        await checkbox.waitFor({ state: 'visible', timeout: 10000 });
        if (!(await checkbox.isChecked())) {
            // Programmatically trigger HTMLInputElement.click() to ensure React synthetic events and Ant Design state updates cleanly
            await checkbox.evaluate(node => (node as HTMLInputElement).click());
        }

        const planCard = this.getPlanCard(this.selectedPlanName);
        const selectButton = planCard.getByRole('button', { name: /^SELECT PLAN$/ });
        await selectButton.waitFor({ state: 'visible', timeout: 10000 });
        await selectButton.scrollIntoViewIfNeeded();
        await selectButton.click();
        await this.orderSummaryDrawer().getByRole('heading', { name: /order summary/i }).waitFor({ state: 'visible', timeout: 30000 });
    }

    async isAddonSelected(addonName: string): Promise<boolean> {
        const checkbox = await this.getAddonCheckbox(addonName);
        return await checkbox.isChecked();
    }

    async proceedToCheckout() {
        // Wait for the Checkout button in the drawer to be attached first, then scroll and wait for visibility
        await this.checkoutButton.waitFor({ state: 'attached', timeout: 20000 });
        await this.checkoutButton.scrollIntoViewIfNeeded();
        await this.checkoutButton.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
        await this.checkoutButton.evaluate(node => (node as HTMLButtonElement).click());

        // Wait for the Disclaimer modal's Proceed button to appear
        await this.proceedButton.waitFor({ state: 'attached', timeout: 15000 });
        await this.proceedButton.scrollIntoViewIfNeeded();
        await this.proceedButton.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
        await this.proceedButton.evaluate(node => (node as HTMLButtonElement).click());

        // Navigation Guard: Fail fast if Stripe fails to load
        console.log("Verifying redirection to Stripe...");
        try {
            await this.page.waitForURL(CONSTANTS.URL_PATTERNS.STRIPE_CHECKOUT, { timeout: 45000 });
        } catch (e) {
            throw new Error('CRITICAL: Failed to redirect to Stripe checkout. Environment may be down or slow.');
        }
    }

    async getTotalPrice(): Promise<string> {
        if (!(await this.orderSummaryDrawer().getByRole('heading', { name: /order summary/i }).isVisible().catch(() => false))) {
            await this.openCart();
        }

        // Target the price value in the Order Summary drawer
        const drawer = this.orderSummaryDrawer();
        const priceLabel = drawer.getByText(/^Total Price$/);
        const priceValue = priceLabel.locator('xpath=following-sibling::*[1]')
            .or(priceLabel.locator('xpath=..').getByText(/[$₹]\s*[\d,.]+/))
            .first();
        await priceValue.waitFor({ state: 'visible', timeout: 15000 });
        return ((await priceValue.textContent()) || '').trim();
    }

    async getDisplayedPlanAnnualPrice(planName: 'Personal Plan' | 'Business Plan'): Promise<string> {
        const planCard = this.getPlanCard(planName);
        const annualPrice = planCard.getByRole('heading', { name: /Billed annually/i });
        await annualPrice.waitFor({ state: 'visible', timeout: 15000 });
        const text = ((await annualPrice.textContent()) || '').trim();
        return text.match(/[$₹]\s*[\d,.]+/)?.[0] ?? text;
    }

    async openCart() {
        // Ensure drawer is closed first to avoid obscuring the icon
        const closeDrawer = this.page.locator('.ant-drawer-close');
        if (await closeDrawer.isVisible()) {
            await closeDrawer.click();
            await closeDrawer.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        }

        const cartIcon = this.page.getByRole('button', { name: /shopping-cart/i })
            .or(this.page.locator('.anticon-shopping-cart').locator('xpath=ancestor::button[1]'))
            .first();
        await cartIcon.waitFor({ state: 'visible', timeout: 15000 });
        await cartIcon.scrollIntoViewIfNeeded();
        await cartIcon.click();
        await this.orderSummaryDrawer().getByRole('heading', { name: /order summary/i }).waitFor({ state: 'visible', timeout: 15000 });
    }

    async clearCart() {
        // Check if there's actually anything to clear
        const currentCount = await this.cartBadgeCount().catch(() => 0);
        if (currentCount <= 0) {
            return; // Nothing to clear
        }

        // Ensure drawer is open
        const heading = this.orderSummaryDrawer().getByRole('heading', { name: /order summary/i });
        if (!(await heading.isVisible().catch(() => false))) {
            await this.openCart();
        }

        // Try to clear all items at once
        const drawer = this.orderSummaryDrawer();
        const clearAllButton = drawer.getByRole('button', { name: /clear all items/i });
        
        if (await clearAllButton.isVisible({ timeout: 5000 }).catch(() => false)) {
            try {
                await clearAllButton.scrollIntoViewIfNeeded();
                await this.page.waitForTimeout(200);
                await clearAllButton.click({ force: true });
                
                // Wait for cart to be cleared
                const clearDeadline = Date.now() + 15000;
                while (Date.now() < clearDeadline) {
                    if ((await this.cartBadgeCount()) <= 0) return;
                    await this.page.waitForLoadState('domcontentloaded');
                }
                return;
            } catch (error) {
                console.log('Clear all button failed, falling back to individual item deletion');
            }
        }

        // Fallback: delete items individually
        for (let attempt = 0; attempt < 5; attempt++) {
            const itemCount = await this.cartBadgeCount().catch(() => 0);
            if (itemCount <= 0) break;

            const deleteButtons = drawer.locator('[aria-label*="Delete"], [data-testid*="delete"], .anticon-delete')
                .locator('xpath=ancestor::button[1]')
                .or(drawer.locator('button:has-text("Delete")'))
                .first();
            
            if (await deleteButtons.isVisible({ timeout: 2000 }).catch(() => false)) {
                await deleteButtons.scrollIntoViewIfNeeded();
                await this.page.waitForTimeout(100);
                await deleteButtons.click({ force: true }).catch(() => {});
                await this.page.waitForTimeout(300);
            } else {
                break; // No more delete buttons
            }
        }

        // Final check
        const finalDeadline = Date.now() + 10000;
        while (Date.now() < finalDeadline) {
            if ((await this.cartBadgeCount()) <= 0) break;
            await this.page.waitForLoadState('domcontentloaded');
        }
    }

    async validatePlansUI() {
        // Ensure section heading is visible
        const sectionHeading = this.page.getByText('Pick the plan of your choice');
        await sectionHeading.waitFor({ state: 'visible', timeout: 30000 });
        
        // Target plan cards by their unique headings
        const planHeadings = [
            'Business Plan (per user) - Introductory Price',
            'Personal Plan (per user) - Introductory Price'
        ];

        // Guard condition: check if any plan heading is present
        const visibleHeadings = await this.page.getByRole('heading').all();
        if (visibleHeadings.length === 0) {
            throw new Error('No headings found on Subscription page. UI might not have rendered correctly.');
        }

        for (const headingText of planHeadings) {
            const heading = this.page.getByRole('heading', { name: headingText });
            
            await heading.waitFor({ state: 'visible', timeout: 20000 });
            
            // Find the closest container that holds the heading and a select button
            // Using a more stable hierarchical locator instead of generic classes
            const card = this.page.locator('div').filter({ has: heading }).filter({ hasText: /SELECT PLAN/ }).first();
            
            if (await card.count() === 0) {
                throw new Error(`Plan card for "${headingText}" not found after stabilization.`);
            }

            // Use getByRole for the button within the card
            const selectButton = card.getByRole('button', { name: 'SELECT PLAN' }).first();
            await selectButton.waitFor({ state: 'visible', timeout: 10000 });
        }
    }

    private getPlanCard(planName: 'Personal Plan' | 'Business Plan'): Locator {
        const fullName = planName === 'Personal Plan'
            ? 'Personal Plan (per user) - Introductory Price'
            : 'Business Plan (per user) - Introductory Price';
        const planHeading = this.page.getByRole('heading', { name: fullName });
        return planHeading.locator('xpath=ancestor::div[.//button[normalize-space()="SELECT PLAN"]][1]');
    }

    private orderSummaryDrawer(): Locator {
        return this.page.locator('.ant-drawer-content')
            .filter({ has: this.page.getByRole('heading', { name: /order summary/i }) });
    }

    private async closeOrderSummaryIfOpen() {
        const closeDrawer = this.orderSummaryDrawer().getByRole('button', { name: /close panel/i })
            .or(this.page.locator('.ant-drawer-close'))
            .first();
        if (await closeDrawer.isVisible().catch(() => false)) {
            // Use Playwright's built-in scroll method
            await closeDrawer.scrollIntoViewIfNeeded();
            await closeDrawer.click({ force: true });
            const heading = this.orderSummaryDrawer().getByRole('heading', { name: /order summary/i });
            await heading.waitFor({ state: 'hidden', timeout: 10000 }).catch(async () => {
                await this.page.keyboard.press('Escape');
                await heading.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
            });
        }
    }

    private async getAddonCheckbox(addonName: string): Promise<Locator> {
        const planCard = this.getPlanCard(this.selectedPlanName);
        const escapedAddon = addonName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const exactLabel = new RegExp(`^${escapedAddon}$`, 'i');
        const preferredLabel = new RegExp(`^${escapedAddon}\\s*[-–—]\\s*15GB$`, 'i');
        const flexibleLabel = new RegExp(`^${escapedAddon}(?:\\s*[-–—].*)?$`, 'i');

        const label = await this.firstVisibleLocator([
            planCard.getByText(exactLabel),
            planCard.getByText(preferredLabel),
            planCard.getByText(flexibleLabel)
        ], `Addon "${addonName}"`);

        const addonRow = label.locator('xpath=ancestor::div[.//input[@type="checkbox"] or .//*[@role="checkbox"]][1]');
        const checkbox = addonRow.getByRole('checkbox').or(addonRow.locator('input[type="checkbox"]')).first();
        await checkbox.waitFor({ state: 'visible', timeout: 10000 });
        return checkbox;
    }

    private async resetPlanAddonSelections(planCard: Locator) {
        const checkboxes = planCard.locator('input[type="checkbox"]');
        const count = await checkboxes.count();
        for (let i = 0; i < count; i++) {
            const checkbox = checkboxes.nth(i);
            if (await checkbox.isChecked()) {
                await checkbox.evaluate(node => (node as HTMLInputElement).click());
            }
        }
    }

    private async firstVisibleLocator(locators: Locator[], label: string): Promise<Locator> {
        for (const locator of locators) {
            const count = await locator.count();
            for (let i = 0; i < count; i++) {
                const candidate = locator.nth(i);
                if (await candidate.isVisible().catch(() => false)) {
                    return candidate;
                }
            }
        }
        throw new Error(`CRITICAL: ${label} not found in selected plan card.`);
    }

    private async cartBadgeCount(): Promise<number> {
        const badge = this.page.locator('.ant-badge-count').first();
        if (!(await badge.isVisible().catch(() => false))) {
            return 0;
        }

        const text = (await badge.textContent()) || '';
        const digits = text.replace(/\D/g, '');
        return digits ? Number(digits) : 0;
    }
}
