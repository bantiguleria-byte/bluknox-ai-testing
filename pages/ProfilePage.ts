import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export type ProfileGender = 'Male' | 'Female' | 'Others';

export interface BasicDetailsData {
    firstName: string;
    lastName: string;
    email: string;
    mobile: string;
    gender: ProfileGender | null;
}

export interface AddressDetailsData {
    address1: string;
    address2: string;
    country: string;
    state: string;
    city: string;
    pinCode: string;
}

export class ProfilePage extends BasePage {
    // Sidebar Locators
    private readonly profileLink: Locator;
    private readonly orderHistoryLink: Locator;
    private readonly billingLink: Locator;
    private readonly redeemGiftLink: Locator;
    private readonly changePasswordLink: Locator;
    private readonly trainingMaterialLink: Locator;
    private readonly customerServiceLink: Locator;
    private readonly logoutMenuItem: Locator;

    // Entry Modal (Primary Subscription Notice)
    private readonly primarySubModal: Locator;
    private readonly primarySubGotItButton: Locator;
    private readonly primarySubCloseButton: Locator;
    private readonly primarySubViewBillingButton: Locator;

    // Profile Tabs & Section Headers
    private readonly basicDetailsTab: Locator;
    private readonly addressDetailsTab: Locator;
    private readonly profileHeader: Locator;
    private readonly addressHeader: Locator;

    // Basic Details Form Fields
    private readonly profilePictureImg: Locator;
    private readonly cameraUploadButton: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly mobileInput: Locator;
    private readonly mobileCountryCodeButton: Locator;
    private readonly dialCodeOptions: Locator;

    // Address Details Form Fields
    private readonly address1Input: Locator;
    private readonly address2Input: Locator;
    private readonly countryCombobox: Locator;
    private readonly stateCombobox: Locator;
    private readonly countryFormItem: Locator;
    private readonly stateFormItem: Locator;
    private readonly cityInput: Locator;
    private readonly pinCodeInput: Locator;

    // Shared Form Controls & Feedback
    private readonly saveButton: Locator;
    private readonly errorMessage: Locator;
    private readonly notificationNotice: Locator;
    private readonly successMessage: Locator;
    private readonly spinner: Locator;

    // Delete Account Controls & Confirmation Dialog
    private readonly deleteAccountWarning: Locator;
    private readonly deleteAccountButton: Locator;
    private readonly deleteConfirmDialog: Locator;
    private readonly deleteCancelButton: Locator;

    // Change Password / Support Locators (retained for shared section helpers)
    private readonly oldPasswordInput: Locator;
    private readonly newPasswordInput: Locator;
    private readonly confirmPasswordInput: Locator;

    constructor(page: Page) {
        super(page);

        // Sidebar
        const sidebar = page.getByRole('complementary').or(page.locator('aside, .ant-layout-sider')).first();
        this.profileLink = sidebar.getByRole('link', { name: /Profile/i }).or(sidebar.getByText('Profile', { exact: true })).first();
        this.orderHistoryLink = sidebar.getByRole('link', { name: /Order History/i }).or(sidebar.getByText('Order History')).first();
        this.billingLink = sidebar.getByRole('link', { name: /Billing/i }).or(sidebar.getByText('Billing')).first();
        this.redeemGiftLink = sidebar.getByRole('link', { name: /Redeem Gift/i }).or(sidebar.getByText('Redeem Gift')).first();
        this.changePasswordLink = sidebar.getByRole('link', { name: /Change Password/i }).or(sidebar.getByText('Change Password')).first();
        this.trainingMaterialLink = sidebar.getByRole('link', { name: /Training Material/i }).or(sidebar.getByText('Training Material')).first();
        this.customerServiceLink = sidebar.getByRole('link', { name: /Customer Service/i }).or(sidebar.getByText('Customer Service')).first();
        this.logoutMenuItem = sidebar.getByRole('menuitem', { name: /Logout/i }).first();

        // Entry Modal (Primary Subscription Notice)
        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });
        this.primarySubCloseButton = this.primarySubModal.getByRole('button', { name: 'Close' });
        this.primarySubViewBillingButton = this.primarySubModal.getByRole('button', { name: /View in Billing/i });

        // Profile Tabs & Headers
        this.basicDetailsTab = page.getByRole('button', { name: 'Basic Details' });
        this.addressDetailsTab = page.getByRole('button', { name: 'Address Details' });
        this.profileHeader = page.getByRole('heading', { name: 'Profile Settings' }).or(page.getByText('Profile Settings')).first();
        this.addressHeader = page.getByRole('heading', { name: 'Address Details' }).first();

        // Basic Details Inputs
        this.profilePictureImg = page.getByRole('img', { name: 'Profile Picture' });
        this.cameraUploadButton = page.getByRole('button', { name: 'camera' });
        this.firstNameInput = page.getByRole('textbox', { name: /First Name/i }).or(page.locator('input[id*="firstName"], input[id*="first_name"]')).first();
        this.lastNameInput = page.getByRole('textbox', { name: /Last Name/i }).or(page.locator('input[id*="lastName"], input[id*="last_name"]')).first();
        this.emailInput = page.getByRole('textbox', { name: /Email/i }).or(page.locator('input[id*="email"]')).first();
        this.mobileInput = page.getByPlaceholder('1 (702) 123-4567').or(page.locator('input[type="tel"], input.form-control')).first();
        this.mobileCountryCodeButton = page.locator('form button[aria-haspopup="listbox"], .selected-flag, .flag-dropdown').first();
        this.dialCodeOptions = page.getByRole('option');

        // Address Details Inputs
        this.address1Input = page.getByRole('textbox', { name: 'Address 1' }).or(page.getByPlaceholder('Enter Address Line 1')).first();
        this.address2Input = page.getByRole('textbox', { name: 'Address 2' }).or(page.getByPlaceholder('Enter Address Line 2')).first();
        this.countryCombobox = page.getByRole('combobox', { name: /Country/i }).first();
        this.stateCombobox = page.getByRole('combobox', { name: 'State' }).first();
        this.countryFormItem = page.locator('.ant-form-item').filter({ has: this.countryCombobox }).first();
        this.stateFormItem = page.locator('.ant-form-item').filter({ has: this.stateCombobox }).first();
        this.cityInput = page.getByRole('textbox', { name: 'City' }).or(page.getByPlaceholder('Enter City')).first();
        this.pinCodeInput = page.getByRole('textbox', { name: 'Pin Code' }).or(page.getByPlaceholder('Enter PinCode')).first();

        // Shared Buttons & Messages
        this.saveButton = page.getByRole('button', { name: 'Save' });
        this.errorMessage = page.locator('.ant-form-item-explain-error, .ant-notification-notice-error, .ant-message-error, [role="alert"]');
        this.notificationNotice = page.locator('.ant-notification-notice-error, .ant-message-error, .ant-notification-notice-message');
        this.successMessage = page.locator('.ant-message-success, .ant-notification-notice-success');
        this.spinner = page.locator('.ant-spin-spinning, .ant-skeleton');

        // Delete Account Controls
        this.deleteAccountWarning = page.getByText(/Permanently delete your account/i);
        this.deleteAccountButton = page.getByRole('button', { name: 'Delete Account' });
        this.deleteConfirmDialog = page.getByRole('dialog').or(page.locator('.ant-modal, .ant-popconfirm')).filter({ hasText: /delete|confirm|permanently/i }).last();
        this.deleteCancelButton = this.deleteConfirmDialog.getByRole('button', { name: /Cancel|No|Close/i }).first();

        // Change Password Inputs
        this.oldPasswordInput = page.getByRole('textbox', { name: /Old Password/i }).or(page.locator('input[id*="oldPassword"]')).first();
        this.newPasswordInput = page.getByRole('textbox', { name: /New Password/i }).or(page.locator('input[id*="newPassword"]')).first();
        this.confirmPasswordInput = page.getByRole('textbox', { name: /Confirm Password/i }).or(page.locator('input[id*="confirmPassword"]')).first();
    }

    /** Opens `/profile` directly when session is valid, or signs in if redirected to `/login`. */
    async openProfileWithAuth(email: string, password: string, autoDismissModal = true) {
        const emailField = this.page.getByPlaceholder('Email');
        const settledTarget = this.basicDetailsTab
            .or(this.primarySubModal)
            .or(this.profileHeader)
            .or(emailField)
            .first();

        for (let attempt = 0; attempt < 3; attempt++) {
            if (attempt > 0) {
                await this.clearBrowserCacheSafely();
                await this.navigateTo(`/login?cb=${Date.now()}`, 'domcontentloaded');
            } else {
                await this.navigateTo('/profile', 'domcontentloaded');
            }

            const settled = await settledTarget
                .waitFor({ state: 'visible', timeout: 15000 })
                .then(() => true)
                .catch(() => false);
            if (settled) break;
        }

        await settledTarget.waitFor({ state: 'visible', timeout: 25000 });

        if (this.page.url().includes('/login') || (await emailField.isVisible().catch(() => false))) {
            await emailField.fill(email);
            await this.page.getByPlaceholder('Password').fill(password);
            await this.page.getByRole('button', { name: 'Sign in' }).click();
            await this.basicDetailsTab
                .or(this.primarySubModal)
                .or(this.profileHeader)
                .or(this.page.locator('.ant-avatar, .ant-dropdown-trigger'))
                .first()
                .waitFor({ state: 'visible', timeout: 60000 });

            if (!this.page.url().includes('/profile')) {
                await this.navigateTo('/profile');
            }
        }

        if (autoDismissModal) {
            await this.dismissPrimarySubscriptionModal();
        }
        await this.ensureProfileSectionLoaded(autoDismissModal);
    }

    private async clearBrowserCacheSafely() {
        try {
            const cdp = await this.page.context().newCDPSession(this.page);
            await cdp.send('Network.clearBrowserCache');
            await cdp.detach();
        } catch {
            // Non-Chromium fallback
        }
    }

    /** Navigates to `/profile`, optionally dismissing the Primary Subscription Notice modal. */
    async navigateToProfile(autoDismissModal = true) {
        if (!this.page.url().includes('/profile')) {
            // Brief wait for header avatar if landing from login/signup, without failing if home chunk stalls
            await this.page.locator('.ant-dropdown-trigger, .ant-avatar').or(this.page.getByRole('button', { name: /bell/i })).first()
                .waitFor({ state: 'visible', timeout: 5000 })
                .catch(() => { });

            await this.navigateTo('/profile', 'domcontentloaded');
            await expect(this.page).toHaveURL(/.*profile.*/, { timeout: 15000 });
        }

        const profileReady = this.basicDetailsTab.or(this.primarySubModal).or(this.profileHeader).first();
        for (let attempt = 0; attempt < 2; attempt++) {
            const ready = await profileReady
                .waitFor({ state: 'visible', timeout: 15000 })
                .then(() => true)
                .catch(() => false);
            if (ready) break;
            await this.clearBrowserCacheSafely();
            await this.navigateTo(`/profile?cb=${Date.now()}`, 'domcontentloaded');
        }

        if (autoDismissModal) {
            await this.dismissPrimarySubscriptionModal();
        }

        await this.ensureProfileSectionLoaded(autoDismissModal);
    }

    /** Reloads the `/profile` route and waits for the form to settle. */
    async reloadProfile(autoDismissModal = true) {
        await this.page.reload({ waitUntil: 'domcontentloaded' });
        const profileReady = this.basicDetailsTab.or(this.primarySubModal).or(this.profileHeader).first();
        try {
            await profileReady.waitFor({ state: 'visible', timeout: 15000 });
        } catch {
            await this.clearBrowserCacheSafely();
            await this.navigateTo(`/profile?cb=${Date.now()}`, 'domcontentloaded');
        }
        await this.ensureProfileSectionLoaded(autoDismissModal);
    }

    /** Checks whether the Primary Subscription Notice modal is visible within a timeout. */
    async isPrimarySubscriptionModalVisible(timeout = 6000): Promise<boolean> {
        return await this.primarySubModal
            .waitFor({ state: 'visible', timeout })
            .then(() => true)
            .catch(() => false);
    }

    /** Asserts that the Primary Subscription Notice dialog and its action buttons are visible. */
    async verifyPrimarySubscriptionModalContent() {
        await expect(this.primarySubModal).toBeVisible({ timeout: 15000 });
        await expect(this.primarySubModal).toContainText(/Primary Subscription Notice/i);
        await expect(this.primarySubModal).toContainText(/Expires on/i);
        await expect(this.primarySubGotItButton).toBeVisible();
        await expect(this.primarySubViewBillingButton).toBeVisible();
    }

    /** Dismisses the Primary Subscription Notice modal if present using "Got it" (or "Close"). */
    async dismissPrimarySubscriptionModal(): Promise<boolean> {
        const visible = await this.isPrimarySubscriptionModalVisible(1500);
        if (!visible) return false;

        if (await this.primarySubGotItButton.isVisible().catch(() => false)) {
            await this.primarySubGotItButton.click();
        } else if (await this.primarySubCloseButton.isVisible().catch(() => false)) {
            await this.primarySubCloseButton.click();
        }
        await expect(this.primarySubModal).toBeHidden({ timeout: 10000 });
        return true;
    }

    /** Clicks "View in Billing" in the Primary Subscription Notice modal and waits for `/billing`. */
    async clickViewInBilling() {
        await expect(this.primarySubViewBillingButton).toBeVisible({ timeout: 15000 });
        await this.primarySubViewBillingButton.click();
        await expect(this.page).toHaveURL(/.*\/billing.*/, { timeout: 15000 });
    }

    /** Navigates across sidebar sections in the Profile shell. */
    async goToSection(sectionName: 'Profile' | 'Order History' | 'Billing' | 'Redeem Gift' | 'Change Password' | 'Training Material' | 'Customer Service') {
        switch (sectionName) {
            case 'Profile':
                await this.click(this.profileLink);
                break;
            case 'Order History':
                await this.click(this.orderHistoryLink);
                break;
            case 'Billing':
                await this.click(this.billingLink);
                break;
            case 'Redeem Gift':
                await this.click(this.redeemGiftLink);
                await expect(this.page).toHaveURL(/.*\/m\/redeem-gift.*/, { timeout: 15000 });
                return;
            case 'Change Password':
                await this.click(this.changePasswordLink);
                break;
            case 'Training Material':
                if (await this.trainingMaterialLink.isVisible().catch(() => false)) {
                    await this.click(this.trainingMaterialLink);
                } else {
                    await this.navigateTo('/m/training-material');
                }
                await expect(this.page).toHaveURL(/.*\/m\/training-material.*/, { timeout: 15000 });
                return;
            case 'Customer Service':
                await this.click(this.customerServiceLink);
                break;
        }
        await this.waitForLoading();
    }

    async waitForLoading() {
        if ((await this.spinner.count()) > 0) {
            await expect(this.spinner.first()).toBeHidden({ timeout: 20000 }).catch(() => { });
        }
    }

    private async ensureProfileSectionLoaded(autoDismissModal = true) {
        await this.waitForLoading();
        if (autoDismissModal) {
            await this.dismissPrimarySubscriptionModal();
        }

        if (!(await this.profileHeader.isVisible().catch(() => false)) && (await this.profileLink.isVisible().catch(() => false))) {
            await this.profileLink.click();
            await this.waitForLoading();
        }

        await expect(this.basicDetailsTab.or(this.profileHeader).or(this.firstNameInput).first()).toBeVisible({ timeout: 30000 });
    }

    /** Switches to the Basic Details tab on `/profile`. */
    async switchToBasicDetails() {
        await this.dismissPrimarySubscriptionModal();
        await this.click(this.basicDetailsTab);
        await expect(this.profileHeader).toBeVisible({ timeout: 15000 });
        await expect(this.firstNameInput).toBeVisible({ timeout: 15000 });
    }

    /** Verifies core Basic Details UI controls are visible on `/profile`. */
    async verifyBasicDetailsVisible() {
        await expect(this.basicDetailsTab).toBeVisible();
        await expect(this.addressDetailsTab).toBeVisible();
        await expect(this.profileHeader).toBeVisible();
        await expect(this.profilePictureImg).toBeVisible();
        await expect(this.cameraUploadButton).toBeVisible();
        await expect(this.firstNameInput).toBeVisible();
        await expect(this.lastNameInput).toBeVisible();
        await expect(this.emailInput).toBeVisible();
        await expect(this.mobileInput).toBeVisible();
        await expect(this.genderRadio('Male')).toBeVisible();
        await expect(this.genderRadio('Female')).toBeVisible();
        await expect(this.genderRadio('Others')).toBeVisible();
        await expect(this.saveButton).toBeVisible();
        await expect(this.deleteAccountButton).toBeVisible();
    }

    /** Reads the current Basic Details form values. */
    async getProfileDetails(): Promise<BasicDetailsData> {
        let gender: ProfileGender | null = null;
        for (const option of ['Male', 'Female', 'Others'] as ProfileGender[]) {
            if (await this.isGenderChecked(option)) {
                gender = option;
                break;
            }
        }
        return {
            firstName: await this.firstNameInput.inputValue(),
            lastName: await this.lastNameInput.inputValue(),
            email: await this.emailInput.inputValue(),
            mobile: await this.mobileInput.inputValue(),
            gender,
        };
    }

    /** Updates Basic Details fields and optionally clicks Save. */
    async updateProfile(details: {
        firstName?: string;
        lastName?: string;
        email?: string;
        mobile?: string;
        gender?: ProfileGender;
        clickSave?: boolean;
    }) {
        if (details.firstName !== undefined) {
            await this.firstNameInput.fill(details.firstName);
        }
        if (details.lastName !== undefined) {
            await this.lastNameInput.fill(details.lastName);
        }
        if (details.email !== undefined) {
            const state = await this.getEmailFieldState();
            if (!state.disabled && !state.readOnly) {
                await this.emailInput.fill(details.email);
            }
        }
        if (details.mobile !== undefined) {
            await this.mobileInput.fill(details.mobile);
        }
        if (details.gender !== undefined) {
            await this.selectGender(details.gender);
        }
        if (details.clickSave !== false) {
            await this.clickSave();
        }
    }

    /** Clears the First Name input to trigger client-side required validation. */
    async clearFirstName() {
        await this.firstNameInput.click();
        await this.firstNameInput.fill('');
        await this.firstNameInput.blur();
    }

    /** Selects a Gender radio button (`Male`, `Female`, or `Others`). */
    async selectGender(gender: ProfileGender) {
        const radio = this.genderRadio(gender);
        await radio.check({ force: true });
        await expect(radio).toBeChecked();
    }

    /** Returns whether the given Gender radio button is checked. */
    async isGenderChecked(gender: ProfileGender): Promise<boolean> {
        return await this.genderRadio(gender).isChecked().catch(() => false);
    }

    private genderRadio(gender: ProfileGender): Locator {
        return this.page.getByRole('radio', { name: new RegExp(`^${gender}\\b`, 'i') });
    }

    /** Clicks the mobile country dial-code button and selects a matching option from the listbox. */
    async selectMobileCountryCode(countryQuery: string | RegExp) {
        await this.click(this.mobileCountryCodeButton);
        const option = this.dialCodeOptions.filter({ hasText: countryQuery }).first();
        await option.scrollIntoViewIfNeeded();
        await expect(option).toBeVisible({ timeout: 10000 });
        await option.click();
    }

    /** Inspects the mobile country flag selector before selection to diagnose BUG-PROF-03. */
    async getMobileCountryFlagDiagnostics(): Promise<{ buttonVisible: boolean; hasImageOrSvg: boolean; ariaLabel: string | null; innerText: string }> {
        await expect(this.mobileCountryCodeButton).toBeVisible();
        const hasImageOrSvg = (await this.mobileCountryCodeButton.locator('img, svg, .flag').count()) > 0;
        const ariaLabel = await this.mobileCountryCodeButton.getAttribute('aria-label');
        const innerText = ((await this.mobileCountryCodeButton.textContent()) || '').trim();
        return {
            buttonVisible: true,
            hasImageOrSvg,
            ariaLabel,
            innerText,
        };
    }

    /** Clicks the camera overlay button and verifies the native file chooser triggers. */
    async triggerProfilePictureUploadChooser(): Promise<boolean> {
        await expect(this.cameraUploadButton).toBeVisible();
        const [chooser] = await Promise.all([
            this.page.waitForEvent('filechooser', { timeout: 10000 }),
            this.cameraUploadButton.click(),
        ]);
        return chooser !== null;
    }

    /** Returns whether the Email textbox is disabled or readOnly in the DOM. */
    async getEmailFieldState(): Promise<{ disabled: boolean; readOnly: boolean }> {
        await expect(this.emailInput).toBeVisible();
        const disabled = await this.emailInput.isDisabled();
        const readOnly = await this.emailInput.evaluate((el) => (el as HTMLInputElement).readOnly === true);
        return { disabled, readOnly };
    }

    /** Clicks the Save button if enabled (or forces click when testing negative validation). */
    async clickSave(force = false) {
        if (force) {
            await this.saveButton.click({ force: true });
        } else {
            await this.click(this.saveButton);
        }
    }

    /** Verifies whether the Save button is disabled via attribute or AntD disabled class. */
    async isSaveButtonDisabled(): Promise<boolean> {
        const disabled = await this.saveButton.isDisabled().catch(() => false);
        const className = (await this.saveButton.getAttribute('class')) || '';
        return disabled || /disabled/i.test(className);
    }

    /** Waits for inline form errors or toast errors matching a regex pattern. */
    async verifyErrorMessage(pattern: RegExp) {
        const error = this.errorMessage.first().or(this.notificationNotice.first());
        await expect(error).toBeVisible({ timeout: 15000 });
        await expect(error).toContainText(pattern);
    }

    /** Returns all currently visible inline/notification error texts. */
    async getVisibleErrorTexts(): Promise<string[]> {
        await this.page.waitForTimeout(300);
        const texts = await this.errorMessage.allTextContents();
        return texts.map((t) => t.trim()).filter(Boolean);
    }

    /** Submits Address Details Save and returns the `/api/auth/address/` HTTP status if captured. */
    async saveAddressAndCaptureStatus(): Promise<number | null> {
        const responsePromise = this.page
            .waitForResponse((res) => res.url().includes('/api/auth/address/') && res.request().method() !== 'GET', { timeout: 15000 })
            .catch(() => null);
        await this.clickSave(true);
        const res = await responsePromise;
        return res ? res.status() : null;
    }

    /** Asserts a save success notification/message appears matching the pattern. */
    async verifySaveSuccess(pattern: RegExp = /updated|saved|success/i) {
        const toast = this.successMessage.or(this.page.locator('.ant-message-notice-content, .ant-notification-notice-message').filter({ hasText: /success|updated|saved/i })).first();
        await expect(toast).toBeVisible({ timeout: 10000 });
        await expect(toast).toContainText(pattern);
    }

    /** Waits briefly for a success toast or settled network state after Save. */
    async waitForSaveCompletion() {
        await this.successMessage.first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => { });
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => { });
        await this.waitForLoading();
    }

    // ─── Address Details Tab Methods ──────────────────────────────────────────

    /** Switches to the Address Details tab and waits for Country/State dropdowns to finish loading. */
    async switchToAddressDetails() {
        await this.dismissPrimarySubscriptionModal();
        await this.click(this.addressDetailsTab);
        await expect(this.addressHeader).toBeVisible({ timeout: 15000 });
        await this.waitForAddressDropdownsReady();
    }

    /** Waits until Country and State finish initial API fetch (including cascading address + state list). */
    async waitForAddressDropdownsReady() {
        await expect(this.countryCombobox).toBeVisible({ timeout: 15000 });
        await expect(this.countryCombobox).toBeEnabled({ timeout: 20000 });
        await expect(this.stateCombobox).toBeEnabled({ timeout: 20000 });
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => { });
        await expect(this.countryFormItem.locator('.ant-select-selection-item')).toBeVisible({ timeout: 10000 }).catch(() => { });
    }

    /** Verifies all Address Details form fields and Save button are visible. */
    async verifyAddressDetailsVisible() {
        await expect(this.addressHeader).toBeVisible();
        await expect(this.address1Input).toBeVisible();
        await expect(this.address2Input).toBeVisible();
        await expect(this.countryCombobox).toBeVisible();
        await expect(this.stateCombobox).toBeVisible();
        await expect(this.cityInput).toBeVisible();
        await expect(this.pinCodeInput).toBeVisible();
        await expect(this.saveButton).toBeVisible();
    }

    /** Reads current Address Details values without blocking on empty AntD Select items. */
    async getAddressDetails(): Promise<AddressDetailsData> {
        const countryItem = this.countryFormItem.locator('.ant-select-selection-item').first();
        const stateItem = this.stateFormItem.locator('.ant-select-selection-item').first();
        const country = (await countryItem.count()) > 0
            ? ((await countryItem.textContent({ timeout: 1000 }).catch(() => '')) || '').trim()
            : '';
        const state = (await stateItem.count()) > 0
            ? ((await stateItem.textContent({ timeout: 1000 }).catch(() => '')) || '').trim()
            : '';
        return {
            address1: await this.address1Input.inputValue(),
            address2: await this.address2Input.inputValue(),
            country,
            state,
            city: await this.cityInput.inputValue(),
            pinCode: await this.pinCodeInput.inputValue(),
        };
    }

    /** Selects a country in the searchable AntD Country combobox using visible AntD options. */
    async selectCountry(countryName: string) {
        await this.waitForAddressDropdownsReady();
        const current = await this.getAddressDetails();
        if (current.country.toLowerCase() === countryName.toLowerCase()) {
            return;
        }

        const selector = this.countryFormItem.locator('.ant-select-selector').first();
        await selector.click();
        await this.countryCombobox.fill(countryName);

        const targetOption = this.page
            .locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')
            .filter({ hasText: new RegExp(`^\\s*${countryName}\\s*$`, 'i') })
            .first();

        await targetOption.waitFor({ state: 'visible', timeout: 10000 });
        await targetOption.click();
        await this.page.waitForTimeout(400);
    }

    /** Selects a state in the AntD State combobox and confirms it is selected. */
    async selectState(stateName: string) {
        await expect(this.stateCombobox).toBeEnabled({ timeout: 15000 });
        const selector = this.stateFormItem.locator('.ant-select-selector').first();
        await selector.click();
        await this.stateCombobox.fill(stateName);
        const option = this.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')
            .filter({ hasText: new RegExp(`^\\s*${stateName}\\s*$`, 'i') })
            .first();
        await option.waitFor({ state: 'visible', timeout: 10000 });
        await option.click();
        await expect(this.stateFormItem.locator('.ant-select-selection-item').first()).toContainText(new RegExp(stateName, 'i'), { timeout: 10000 });
    }

    /** Opens the State dropdown, reads visible state option labels, and closes the dropdown. */
    async getAvailableStateOptions(): Promise<string[]> {
        await expect(this.stateCombobox).toBeEnabled({ timeout: 15000 });
        const selector = this.stateFormItem.locator('.ant-select-selector').first();
        await selector.click();
        const visibleDropdown = this.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').last();
        await expect(visibleDropdown).toBeVisible({ timeout: 10000 });
        const options = await visibleDropdown.locator('.ant-select-item-option-content').allTextContents();
        await this.page.keyboard.press('Escape');
        return options.map((o) => o.trim()).filter(Boolean);
    }

    /** Clears the Country selection if clearable, or attempts clearing via keyboard. */
    async clearCountrySelection() {
        await this.countryFormItem.hover();
        const clearBtn = this.countryFormItem.locator('.ant-select-clear').first();
        if ((await clearBtn.count()) > 0 && (await clearBtn.isVisible().catch(() => false))) {
            await clearBtn.click();
        } else {
            await this.countryFormItem.locator('.ant-select-selector').click();
            await this.countryCombobox.press('Control+A');
            await this.countryCombobox.press('Backspace');
            await this.page.keyboard.press('Escape');
        }
    }

    /** Updates Address Details fields and optionally saves. */
    async updateAddress(details: {
        address1?: string;
        address2?: string;
        country?: string;
        state?: string;
        city?: string;
        pinCode?: string;
        clickSave?: boolean;
    }) {
        if (details.address1 !== undefined) await this.address1Input.fill(details.address1);
        if (details.address2 !== undefined) await this.address2Input.fill(details.address2);
        if (details.country !== undefined) await this.selectCountry(details.country);
        if (details.state !== undefined) await this.selectState(details.state);
        if (details.city !== undefined) await this.cityInput.fill(details.city);
        if (details.pinCode !== undefined) await this.pinCodeInput.fill(details.pinCode);
        if (details.clickSave !== false) {
            await this.clickSave(true);
        }
    }

    /** Reads the State placeholder text (or current selected value fallback) to check BUG-PROF-02. */
    async getStatePlaceholderText(): Promise<string> {
        const placeholderEl = this.stateFormItem.locator('.ant-select-selection-placeholder').first();
        if (await placeholderEl.isVisible().catch(() => false)) {
            return ((await placeholderEl.textContent()) || '').trim();
        }
        return ((await this.stateFormItem.textContent()) || '').trim();
    }

    // ─── Account Actions (Delete Account) ─────────────────────────────────────

    /** Verifies Delete Account warning text and button are visible without clicking Delete. */
    async verifyDeleteAccountSectionVisible() {
        await this.deleteAccountWarning.scrollIntoViewIfNeeded();
        await expect(this.deleteAccountWarning).toBeVisible();
        await expect(this.deleteAccountButton).toBeVisible();
    }

    /** Opens the Delete Account confirmation modal (never confirms permanent deletion). */
    async openDeleteAccountModal() {
        await this.verifyDeleteAccountSectionVisible();
        await this.deleteAccountButton.click();
        await expect(this.deleteConfirmDialog).toBeVisible({ timeout: 10000 });
    }

    /** Cancels and closes the Delete Account confirmation modal safely. */
    async cancelDeleteAccount() {
        await expect(this.deleteCancelButton).toBeVisible({ timeout: 10000 });
        await this.deleteCancelButton.click();
        await expect(this.deleteConfirmDialog).toBeHidden({ timeout: 10000 });
    }

    /** Confirms user remains authenticated on `/profile`. */
    async verifyStillAuthenticatedOnProfile() {
        await expect(this.page).toHaveURL(/.*\/profile.*/);
        await expect(this.profileHeader).toBeVisible();
    }

    // ─── Legacy / Shared Section Helpers ──────────────────────────────────────

    async updatePassword(old: string, newP: string, confirm: string) {
        await this.oldPasswordInput.fill(old);
        await this.newPasswordInput.fill(newP);
        await this.confirmPasswordInput.fill(confirm);
        await this.saveButton.click();
    }

    async verifyOrderHistoryVisible() {
        const item = this.page.getByText('BluKnox Classic').or(this.page.locator('.ant-card'));
        await expect(item.first()).toBeVisible({ timeout: 15000 });
    }

    async verifyBillingDetails() {
        await this.page.waitForTimeout(1500);
        await expect(this.page.getByText('Billing & Subscription').or(this.page.getByText(/billing/i)).first()).toBeVisible({ timeout: 20000 });
        await expect(this.page.getByText(/BluKnox Classic|Plan Details|Billing|Subscription/i).first()).toBeVisible({ timeout: 20000 });
    }

    async verifyContactFormVisible() {
        await this.page.waitForTimeout(1500);
        await expect(this.page.getByText('Contact Us').first()).toBeVisible({ timeout: 20000 });
        const nameField = this.page
            .getByRole('textbox', { name: /^name$/i })
            .or(this.page.getByPlaceholder(/your name|^name$/i))
            .or(this.page.locator('input[placeholder*="Name" i]'))
            .first();
        await expect(nameField).toBeVisible({ timeout: 20000 });
        const messageField = this.page
            .getByRole('textbox', { name: /message/i })
            .or(this.page.getByPlaceholder(/message/i))
            .or(this.page.locator('textarea[placeholder*="Message" i]'))
            .first();
        await expect(messageField).toBeVisible({ timeout: 20000 });
    }
}
