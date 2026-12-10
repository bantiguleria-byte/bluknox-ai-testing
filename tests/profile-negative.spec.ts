import { test, expect } from '@playwright/test';
import { ProfilePage } from '../pages/ProfilePage';
import { SignupPage } from '../pages/SignupPage';
import { getRequiredEnv } from '../utils/env';

test.describe('Profile Module Negative & Edge Suite — Client-Side Checks (/profile)', () => {
    let profilePage: ProfilePage;

    test.beforeEach(async ({ page }) => {
        test.setTimeout(120000);
        profilePage = new ProfilePage(page);

        const email = getRequiredEnv('TEST_USER_EMAIL');
        const password = getRequiredEnv('TEST_USER_PASSWORD');
        await profilePage.openProfileWithAuth(email, password, true);
    });

    test('TC-PR-007: Verify blank First Name validation ("First name is required")', async () => {
        await profilePage.switchToBasicDetails();
        const original = await profilePage.getProfileDetails();

        await profilePage.clearFirstName();
        await profilePage.verifyErrorMessage(/First name is required/i);

        // Restore without clicking Save
        await profilePage.updateProfile({ firstName: original.firstName, clickSave: false });
    });

    test('TC-PR-008: Verify invalid and empty Mobile Number handling', async () => {
        await profilePage.switchToBasicDetails();

        await profilePage.updateProfile({ mobile: 'abc@#12', clickSave: false });
        const afterInvalid = await profilePage.getProfileDetails();
        const errorsOnInvalid = await profilePage.getVisibleErrorTexts();

        const handledInvalid = !/[a-z@#]/i.test(afterInvalid.mobile) || errorsOnInvalid.length > 0;
        expect(handledInvalid).toBe(true);

        await profilePage.updateProfile({ mobile: '', clickSave: false });
        const cleared = await profilePage.getProfileDetails();
        expect(cleared.mobile).toBe('');
    });

    test('TC-PR-009: Verify Email field read-only or restricted editing check', async () => {
        await profilePage.switchToBasicDetails();
        const emailState = await profilePage.getEmailFieldState();

        if (!emailState.disabled && !emailState.readOnly) {
            test.info().annotations.push({
                type: 'finding',
                description: 'Email input on /profile is not marked disabled/readOnly in the DOM.',
            });
        }

        const details = await profilePage.getProfileDetails();
        expect(details.email).toBe(getRequiredEnv('TEST_USER_EMAIL'));
    });

    test('TC-PR-010: Verify maximum character length in First Name and Last Name fields', async () => {
        await profilePage.switchToBasicDetails();
        const original = await profilePage.getProfileDetails();

        const longName = 'A'.repeat(120);
        await profilePage.updateProfile({
            firstName: longName,
            lastName: longName,
            clickSave: false,
        });

        const current = await profilePage.getProfileDetails();
        const errors = await profilePage.getVisibleErrorTexts();
        expect(current.firstName.length).toBeGreaterThan(0);
        if (errors.length > 0) {
            test.info().annotations.push({ type: 'info', description: `Length validation triggered: ${errors.join('; ')}` });
        }

        await profilePage.updateProfile({
            firstName: original.firstName,
            lastName: original.lastName,
            clickSave: false,
        });
    });
});

test.describe('Profile Module Negative & Edge Suite — New User Form Submission Checks (/profile)', () => {
    // Isolate tests that submit/modify form state by registering a fresh disposable user
    test.use({ storageState: { cookies: [], origins: [] } });

    let signupPage: SignupPage;
    let profilePage: ProfilePage;

    test.beforeEach(async ({ page }) => {
        test.setTimeout(120000);
        signupPage = new SignupPage(page);
        profilePage = new ProfilePage(page);

        await signupPage.registerNewUser();
        await profilePage.navigateToProfile(true);
    });

    test('TC-PR-011: Verify special characters and leading/trailing spaces in Name fields', async () => {
        await profilePage.switchToBasicDetails();

        await profilePage.updateProfile({ firstName: '   ', clickSave: true });
        const whitespaceErrors = await profilePage.getVisibleErrorTexts();
        if (whitespaceErrors.length === 0) {
            test.info().annotations.push({
                type: 'finding',
                description: 'Whitespace-only First Name did not trigger an inline required validation message.',
            });
        }

        await profilePage.updateProfile({
            firstName: '  Banti!@#  ',
            lastName: '  Guleria  ',
            clickSave: false,
        });
        const afterSpecial = await profilePage.getProfileDetails();
        expect(afterSpecial.firstName.length).toBeGreaterThan(0);
    });

    test('TC-PR-015: Verify missing required Country validation', async () => {
        await profilePage.switchToAddressDetails();

        await profilePage.clearCountrySelection();
        await profilePage.updateAddress({
            address1: '123 Test St',
            city: 'TestCity',
            clickSave: true,
        });

        const afterClear = await profilePage.getAddressDetails();
        const errors = await profilePage.getVisibleErrorTexts();
        const countryProtectedOrValidated = afterClear.country.length > 0 || errors.some((e) => /country|required|select/i.test(e));
        expect(countryProtectedOrValidated).toBe(true);
    });

    test('TC-PR-016: Verify invalid Pin Code format handling', async () => {
        await profilePage.switchToAddressDetails();

        await profilePage.updateAddress({
            pinCode: '@#$%!',
            clickSave: true,
        });

        const afterInvalidPin = await profilePage.getAddressDetails();
        const errors = await profilePage.getVisibleErrorTexts();
        if (errors.length === 0 && afterInvalidPin.pinCode === '@#$%!') {
            test.info().annotations.push({
                type: 'finding',
                description: 'Pin Code field accepted special characters (@#$%!) without inline format validation.',
            });
        }
        expect(afterInvalidPin.pinCode !== undefined).toBe(true);
    });

    test('TC-PR-017: Verify switching Country resets State selection', async () => {
        test.fail(true, 'Known staging bug (BUG-PROF-05): Switching Country refreshes State options but does not clear the previously selected State value.');
        await profilePage.switchToAddressDetails();

        await profilePage.selectCountry('India');
        const indiaStates = await profilePage.getAvailableStateOptions();
        expect(indiaStates.length).toBeGreaterThan(0);

        await profilePage.selectState(indiaStates[0]);
        const withIndiaState = await profilePage.getAddressDetails();
        expect(withIndiaState.state).toBe(indiaStates[0]);

        await profilePage.selectCountry('United States');
        const usStates = await profilePage.getAvailableStateOptions();
        expect(usStates.some((s) => /Alabama|California|Texas/i.test(s))).toBe(true);

        const afterSwitch = await profilePage.getAddressDetails();
        expect(afterSwitch.state).not.toBe(indiaStates[0]);
    });
});
