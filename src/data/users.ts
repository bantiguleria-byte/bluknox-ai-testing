import { ENV_CONFIG } from '../../config/environment';

export const TEST_USERS = {
  DEFAULT: {
    email: ENV_CONFIG.testEmail,
    password: ENV_CONFIG.testPassword,
    firstName: process.env.TEST_FIRST_NAME || 'Banti',
    lastName: process.env.TEST_LAST_NAME || 'Guleria',
    fullName: process.env.TEST_FULL_NAME || 'Banti Guleria',
    phone: process.env.TEST_PHONE || '7025550199',
    postalCode: process.env.TEST_POSTAL_CODE || '110001',
  },
  INVALID: {
    email: 'invalid.user@example.com',
    password: 'WrongPassword@123',
  },
};
