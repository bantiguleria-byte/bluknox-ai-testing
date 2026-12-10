import { Page, Locator, Route, expect } from '@playwright/test';
import { BasePage } from '../framework/core/BasePage';

export class CustomerServicePage extends BasePage {
    private readonly profileHeading: Locator;
    private readonly sidebarCustomerServiceLink: Locator;
    private readonly primarySubModal: Locator;
    private readonly primarySubGotItButton: Locator;
    private readonly primarySubCloseButton: Locator;

    private readonly contactHeading: Locator;
    private readonly addressHeading: Locator;
    private readonly phoneHeading: Locator;
    private readonly nameInput: Locator;
    private readonly phoneInput: Locator;
    private readonly countryDropdownButton: Locator;
    private readonly countryListItems: Locator;
    private readonly indiaCountryOption: Locator;
    private readonly emailInput: Locator;
    private readonly messageTextarea: Locator;
    private readonly teamEmailNote: Locator;
    private readonly submitButton: Locator;
    private readonly fieldErrors: Locator;
    private readonly toastMessages: Locator;

    constructor(page: Page) {
        super(page);

        this.profileHeading = page.locator('main').getByRole('heading', { name: 'Profile Settings' });
        this.sidebarCustomerServiceLink = page.getByRole('link', { name: /Customer Service/i }).first();

        this.primarySubModal = page.getByRole('dialog', { name: /Primary Subscription Notice/i });
        this.primarySubGotItButton = this.primarySubModal.getByRole('button', { name: 'Got it' });
        this.primarySubCloseButton = this.primarySubModal.getByRole('button', { name: 'Close' });

        this.contactHeading = page.getByRole('heading', { name: 'Contact Us', level: 4 });
        this.addressHeading = page.getByRole('heading', { name: 'Our Address', level: 4 });
        this.phoneHeading = page.getByRole('heading', { name: 'Phone', level: 4 });

        this.nameInput = page.locator('#name');
        this.phoneInput = page.locator('.react-tel-input input[type="tel"]').first();
        this.countryDropdownButton = page.locator('.react-tel-input .selected-flag').first();
        this.countryListItems = page.locator('.react-tel-input .country-list .country');
        this.indiaCountryOption = page.locator('.react-tel-input .country-list .country[data-country-code="in"]').first();
        this.emailInput = page.locator('#email');
        this.messageTextarea = page.locator('#message');
        this.teamEmailNote = page.getByText(/Submitting a message sends email to the bluknox\.com team\./i);
        this.submitButton = page.getByRole('button', { name: 'Submit' });
        this.fieldErrors = page.locator('.ant-form-item-explain-error');
        this.toastMessages = page.locator('.ant-message-notice-content');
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

    /** Signs in if needed on `/profile`, dismisses any modal, and clicks the `Customer Service` sidebar link. */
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

        await expect(this.sidebarCustomerServiceLink).toBeVisible({ timeout: 15000 });
        await this.dismissPrimarySubscriptionModal();
        await this.sidebarCustomerServiceLink.click();

        await this.waitForContactPageReady();
    }

    /** Navigates directly to `/contact-us` with CloudFront blank-screen recovery. */
    async openDirect() {
        await this.navigateUntilReady('/contact-us', this.contactHeading);
        await this.waitForContactPageReady();
    }

    private async waitForContactPageReady() {
        await expect(this.page).toHaveURL(/\/contact-us/i, { timeout: 25000 });
        await this.contactHeading.waitFor({ state: 'visible', timeout: 30000 });

        await this.primarySubModal
            .waitFor({ state: 'visible', timeout: 2000 })
            .then(() => this.dismissPrimarySubscriptionModal())
            .catch(() => {});
    }

    // ─── Positive Verifications ───────────────────────────────────────────────

    async verifyLayoutAndInfoCards() {
        await expect(this.page).toHaveURL(/\/contact-us/i);
        await expect(this.contactHeading).toBeVisible();

        await expect(this.addressHeading).toBeVisible();
        const body = this.page.locator('body');
        await expect(body).toContainText(/Blucygnus, Inc\./);
        await expect(body).toContainText(/800 N\. State St, Ste 402/);
        await expect(body).toContainText(/Dover, DE 19901/);

        await expect(this.phoneHeading).toBeVisible();
        await expect(body).toContainText(/\+1 \(302\) 302-3454/);

        await expect(this.nameInput).toBeVisible();
        await expect(this.nameInput).toHaveAttribute('placeholder', 'Enter your name');
        await expect(this.phoneInput).toBeVisible();
        await expect(this.phoneInput).toHaveValue('+1');
        await expect(this.emailInput).toBeVisible();
        await expect(this.emailInput).toHaveAttribute('placeholder', 'Enter your email');
        await expect(this.messageTextarea).toBeVisible();
        await expect(this.messageTextarea).toHaveAttribute('placeholder', 'Enter your message');
        await expect(this.teamEmailNote).toBeVisible();

        await expect(this.submitButton).toBeVisible();
        await expect(this.submitButton).toBeEnabled();
    }

    async verifyPublicAccessWithoutLogin() {
        await expect(this.page).toHaveURL(/\/contact-us/i);
        await expect(this.page).not.toHaveURL(/\/login/i);
        await expect(this.contactHeading).toBeVisible();
        await expect(this.submitButton).toBeVisible();
    }

    private async fillPhoneNumber(fullNumberWithDialCode: string) {
        await this.phoneInput.click();
        await this.page.keyboard.press('Control+A');
        await this.phoneInput.pressSequentially(fullNumberWithDialCode, { delay: 10 });
    }

    async submitValidInquiryAndVerifyPayloadSafely() {
        await this.dismissPrimarySubscriptionModal();

        let capturedPayload: Record<string, string> | null = null;
        const routeHandler = async (route: Route) => {
            const req = route.request();
            if (req.method() === 'POST') {
                capturedPayload = JSON.parse(req.postData() || '{}');
                // Abort before hitting production team email so CI never spams support inbox
                await route.abort();
            } else {
                await route.continue();
            }
        };

        await this.page.route(/\/api\/product_requests\/?/, routeHandler);
        try {
            await this.nameInput.fill('QA Tester');
            await this.fillPhoneNumber('+17025550199');
            await expect(this.phoneInput).toHaveValue('+1 (702) 555-0199');
            await this.emailInput.fill('qa.tester@example.com');
            await this.messageTextarea.fill('Automated Customer Service validation inquiry.');

            await this.submitButton.click();

            await expect
                .poll(() => capturedPayload, { timeout: 10000 })
                .toEqual({
                    name: 'QA Tester',
                    phone_no: '17025550199',
                    email: 'qa.tester@example.com',
                    message: 'Automated Customer Service validation inquiry.',
                });
        } finally {
            await this.page.unroute(/\/api\/product_requests\/?/, routeHandler);
        }
    }

    /** Submits a real valid inquiry on `/contact-us` and verifies 201 Created, "Query Sent Successfully!" toast, and form reset. */
    async submitLiveValidQueryAndVerifySuccessToast() {
        await this.dismissPrimarySubscriptionModal();

        await this.nameInput.fill('QA Staging Test');
        await this.fillPhoneNumber('+16465767770');
        await expect(this.phoneInput).toHaveValue('+1 (646) 576-7770');
        await this.emailInput.fill('qa.staging.test@example.com');
        await this.messageTextarea.fill('[QA Automated Test] Enter Valid Query');

        const [resp] = await Promise.all([
            this.page.waitForResponse(
                (r) => r.url().includes('/api/product_requests/') && r.request().method() === 'POST',
                { timeout: 25000 }
            ),
            this.submitButton.click(),
        ]);

        expect(resp.status()).toBe(201);
        const body = await resp.json().catch(() => null);
        expect(body?.status).toBe(true);
        expect(body?.message).toMatch(/Created successfully/i);

        await expect(
            this.toastMessages.filter({ hasText: /Query Sent Successfully!/i }).first()
        ).toBeVisible({ timeout: 15000 });

        await expect(this.nameInput).toHaveValue('');
        await expect(this.phoneInput).toHaveValue('+1');
        await expect(this.emailInput).toHaveValue('');
        await expect(this.messageTextarea).toHaveValue('');
    }

    // ─── Negative & Edge Verifications ────────────────────────────────────────

    async submitEmptyAndVerifyRequiredErrors() {
        await this.dismissPrimarySubscriptionModal();

        let apiCalled = false;
        const listener = (req: { url: () => string; method: () => string }) => {
            if (req.url().includes('/api/product_requests/') && req.method() === 'POST') {
                apiCalled = true;
            }
        };
        this.page.on('request', listener);

        try {
            await this.submitButton.click();
            await expect(this.fieldErrors.filter({ hasText: 'Please enter your name' })).toBeVisible({ timeout: 10000 });
            await expect(this.fieldErrors.filter({ hasText: 'Please enter your phone number' })).toBeVisible({ timeout: 10000 });
            await expect(this.fieldErrors.filter({ hasText: 'Please enter your email' })).toBeVisible({ timeout: 10000 });
            await expect(this.fieldErrors.filter({ hasText: 'Please enter your message' })).toBeVisible({ timeout: 10000 });
            expect(apiCalled).toBe(false);
        } finally {
            this.page.off('request', listener);
        }
    }

    async submitInvalidPhoneAndVerifyError() {
        await this.dismissPrimarySubscriptionModal();

        let apiCalled = false;
        const listener = (req: { url: () => string; method: () => string }) => {
            if (req.url().includes('/api/product_requests/') && req.method() === 'POST') {
                apiCalled = true;
            }
        };
        this.page.on('request', listener);

        try {
            await this.nameInput.fill('QA Tester');
            await this.fillPhoneNumber('+1123');
            await this.emailInput.fill('qa.tester@example.com');
            await this.messageTextarea.fill('Testing short phone rejection.');

            await this.submitButton.click();
            await expect(this.fieldErrors.filter({ hasText: 'Please enter a valid phone number' })).toBeVisible({
                timeout: 10000,
            });
            expect(apiCalled).toBe(false);
        } finally {
            this.page.off('request', listener);
        }
    }

    /** Documents BUG-CS-02: invalid email syntax must display client validation error. */
    async submitInvalidEmailExpectValidationError() {
        await this.dismissPrimarySubscriptionModal();

        const routeHandler = async (route: Route) => {
            if (route.request().method() === 'POST') {
                await route.abort();
            } else {
                await route.continue();
            }
        };

        await this.page.route(/\/api\/product_requests\/?/, routeHandler);
        try {
            await this.nameInput.fill('QA Tester');
            await this.fillPhoneNumber('+17025550199');
            await this.emailInput.fill('invalid-email');
            await this.messageTextarea.fill('Testing malformed email validation.');

            await this.submitButton.click();
            await expect(this.fieldErrors.filter({ hasText: /valid email/i }).first()).toBeVisible({ timeout: 5000 });
        } finally {
            await this.page.unroute(/\/api\/product_requests\/?/, routeHandler);
        }
    }

    /** Documents BUG-CS-01: whitespace-only Name and Message must be rejected before API dispatch. */
    async submitWhitespaceNameAndMessageExpectRejection() {
        await this.dismissPrimarySubscriptionModal();

        let apiCalled = false;
        const routeHandler = async (route: Route) => {
            if (route.request().method() === 'POST') {
                apiCalled = true;
                await route.abort();
            } else {
                await route.continue();
            }
        };

        await this.page.route(/\/api\/product_requests\/?/, routeHandler);
        try {
            await this.nameInput.fill('   ');
            await this.fillPhoneNumber('+17025550199');
            await this.emailInput.fill('qa@example.com');
            await this.messageTextarea.fill('   ');

            await this.submitButton.click();
            await expect(this.fieldErrors.first()).toBeVisible({ timeout: 5000 });
            expect(apiCalled).toBe(false);
        } finally {
            await this.page.unroute(/\/api\/product_requests\/?/, routeHandler);
        }
    }

    async verifyPhoneCountryCodeSelection() {
        await this.dismissPrimarySubscriptionModal();

        await expect(this.phoneInput).toHaveValue('+1');
        await this.countryDropdownButton.click();

        const countryCount = await this.countryListItems.count();
        expect(countryCount).toBeGreaterThanOrEqual(200);

        await this.indiaCountryOption.click();
        await expect(this.phoneInput).toHaveValue(/^\+91/);
    }
}
