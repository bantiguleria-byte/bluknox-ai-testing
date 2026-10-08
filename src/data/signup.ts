export interface SignupData {
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  password: string;
  confirmPassword: string;
}

export const DEFAULT_SIGNUP_PASSWORD = 'Password@123';

/**
 * Generates dynamic signup test data on every call.
 * All fields (firstName, lastName, email) are generated dynamically except password.
 */
export function generateSignupData(overrides: Partial<SignupData> = {}): SignupData {
  const timestamp = Date.now();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);

  return {
    firstName: `AutoFirst${randomSuffix}`,
    lastName: `AutoLast${randomSuffix}`,
    email: `autouser_${timestamp}_${randomSuffix}@yopmail.com`,
    country: 'India',
    password: DEFAULT_SIGNUP_PASSWORD,
    confirmPassword: DEFAULT_SIGNUP_PASSWORD,
    ...overrides,
  };
}

export const SIGNUP_TEST_DATA = {
  get DEFAULT(): SignupData {
    return generateSignupData();
  },
  get PASSWORD_MISMATCH(): SignupData {
    return generateSignupData({
      confirmPassword: 'WrongPassword@123',
    });
  },
  generate: generateSignupData,
};
