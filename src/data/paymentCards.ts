import { TEST_USERS } from './users';

export const PAYMENT_CARDS = {
  VALID: {
    cardNumber: '4242424242424242',
    expiry: '12/30',
    cvc: '123',
    cardholderName: TEST_USERS.DEFAULT.fullName,
    postalCode: TEST_USERS.DEFAULT.postalCode,
  },
  INVALID_NUMBER: {
    cardNumber: '4242424242424241',
    expiry: '12/30',
    cvc: '123',
  },
  EXPIRED: {
    cardNumber: '4242424242424242',
    expiry: '01/20',
    cvc: '123',
  },
  INCORRECT_CVC: {
    cardNumber: '4242424242424242',
    expiry: '12/30',
    cvc: '000',
  },
};
