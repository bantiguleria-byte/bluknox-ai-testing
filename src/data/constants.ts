export const CONSTANTS = {
  TIMEOUTS: {
    EXTENDED: 180000,
    LONG: 120000,
    DEFAULT: 90000,
    NAVIGATION: 60000,
    ACTION: 40000,
    MEDIUM: 30000,
    SHORT: 10000,
    ELEMENT: 10000,
  },
  PATHS: {
    STORAGE_STATE: 'src/utils/storageState.json',
  },
  PLANS: {
    PERSONAL: 'Personal Plan' as const,
    BUSINESS: 'Business Plan' as const,
  },
  ADDONS: {
    STORAGE_15GB: 'Additional Encrypted Storage - 15GB',
  },
  URL_PATTERNS: {
    STRIPE_CHECKOUT: /.*checkout\.stripe\.com.*/,
    ORDER_HISTORY: /.*(orders|order-history).*/,
    CHPL: /.*chpl\.healthit\.gov.*/,
    INTELLIXS_DISCLOSURES: /.*intellixs\.com.*Mandatory%20Disclosures\.html.*/,
    INTELLIXS_EXPORT: /.*intellixs\.com.*Patient%20Data%20Export%20Format\.html.*/,
  },
  PRODUCTS: {
    CLASSIC_ID: 'ODQ=',
    CLASSIC_PATH: '/product/ODQ=',
    STANDARD_ID: 'ODU=',
    STANDARD_PATH: '/product/ODU=',
    PREMIUM_ID: 'ODY=',
    PREMIUM_PATH: '/product/ODY=',
    ENTERPRISE_ID: 'ODc=',
    ENTERPRISE_PATH: '/product/ODc=',
    CUSTOM_ID: 'ODg=',
    CUSTOM_PATH: '/product/ODg=',
  },
  VIEWPORTS: {
    WIDE: { width: 1981, height: 558 },
    MOBILE: { width: 375, height: 667 },
  },
};
