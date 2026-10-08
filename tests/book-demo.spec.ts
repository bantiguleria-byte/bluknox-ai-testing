import { test, expect } from '@playwright/test';
import { BookDemoPage } from '../src/pages/BookDemoPage';
import { TEST_USERS } from '../src/data/users';
import { CONSTANTS } from '../src/data/constants';

test.describe('Book a Demo (Contact Us) Module Testing', () => {
    let bookDemoPage: BookDemoPage;

    test.beforeEach(async ({ page }) => {
        bookDemoPage = new BookDemoPage(page);
    });

    test.describe('Positive Test Cases', () => {
        test('TC-BD-001: Verify navigation to Contact Us page from Home Page', async ({ page }) => {
            await bookDemoPage.navigateAndScrollToDemoSection();
            await bookDemoPage.clickRequestDemo();
            
            // Assert redirection to contact-us page
            await expect(page).toHaveURL(/.*contact-us.*/, { timeout: 15000 });
            await expect(bookDemoPage.nameInput).toBeVisible({ timeout: 10000 });
        });

        test('TC-BD-002: Successfully Fill and Submit Demo Request Form', async ({ page }) => {
            await bookDemoPage.goToContactUs();
            
            // Generate dynamic test values to prevent duplicate data issues
            const testName = `QA Automation Test ${Date.now()}`;
            const testPhone = TEST_USERS.DEFAULT.phone;
            const testEmail = `qa-test-${Date.now()}@example.com`;
            const testMessage = 'Hello, this is an automated regression test for the Book a Demo module. Please handle as mock request.';

            await bookDemoPage.fillForm({
                name: testName,
                phone: testPhone,
                email: testEmail,
                message: testMessage
            });

            await bookDemoPage.submitForm();

            // Wait for standard Ant Design success notification or response container
            const successSelector = page.getByText(/success|submitted|received|thank you|request received/i)
                .or(page.locator('.ant-notification-notice-success'))
                .or(page.locator('.ant-message-success'))
                .first();
            await expect(successSelector).toBeVisible({ timeout: 15000 });

            // Confirm all validation errors are hidden
            await expect(page.locator('.ant-form-item-explain-error')).not.toBeVisible();
        });
    });

    test.describe('Negative Test Cases', () => {
        test('TC-BD-NEG-001: Trigger Field Validation Errors on Empty Submit', async ({ page }) => {
            await bookDemoPage.goToContactUs();
            
            // Click submit while all fields are completely blank
            await bookDemoPage.submitForm();

            // Assert that the exact inline validation errors are raised
            const nameError = await bookDemoPage.getErrorMessage('name');
            const phoneError = await bookDemoPage.getErrorMessage('phone');
            const emailError = await bookDemoPage.getErrorMessage('email');
            const messageError = await bookDemoPage.getErrorMessage('message');

            expect(nameError).toBe('Please enter your name');
            expect(phoneError).toBe('Please enter your phone number');
            expect(emailError).toBe('Please enter your email');
            expect(messageError).toBe('Please enter your message');
        });

        test('TC-BD-NEG-002: Test Character Restriction in Phone Field', async ({ page }) => {
            await bookDemoPage.goToContactUs();
            
            // Attempt to type non-numeric character string
            await bookDemoPage.phoneInput.waitFor({ state: 'visible', timeout: 5000 });
            await bookDemoPage.phoneInput.fill('abcde!@#');
            
            // Assert that non-numeric characters are rejected (only keeping default numeric parts/flags or empty)
            await expect(bookDemoPage.phoneInput).not.toHaveValue(/abcde|!@#/);
        });

        test('TC-BD-NEG-003: Test Invalid Email Format Acceptability', async ({ page }) => {
            await bookDemoPage.goToContactUs();
            
            // Fill invalid email along with valid entries for other fields
            await bookDemoPage.fillForm({
                name: 'Invalid Email QA Tester',
                phone: TEST_USERS.DEFAULT.phone,
                email: 'invalid-email-syntax',
                message: 'Verifying lax frontend validation check on email structure.'
            });

            await bookDemoPage.submitForm();

            // Verify that the email input is accepted without showing an error on the client side
            const emailError = await bookDemoPage.getErrorMessage('email');
            expect(emailError).toBe('');
        });

        test('TC-BD-NEG-004: Verify Form Layout on Small Mobile Screens', async ({ page }) => {
            // Simulate small viewport matching iPhone SE layout
            await page.setViewportSize(CONSTANTS.VIEWPORTS.MOBILE);
            
            await bookDemoPage.goToContactUs();

            // Assert all vital interaction fields and buttons scale nicely and are visible
            await expect(bookDemoPage.nameInput).toBeVisible();
            await expect(bookDemoPage.phoneInput).toBeVisible();
            await expect(bookDemoPage.emailInput).toBeVisible();
            await expect(bookDemoPage.messageInput).toBeVisible();
            await expect(bookDemoPage.submitBtn).toBeVisible();
        });
    });
});
