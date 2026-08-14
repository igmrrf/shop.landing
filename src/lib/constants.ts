// Application constants and configuration

// WhatsApp Configuration
export const WHATSAPP_CONFIG = {
  // Phone number for WhatsApp contact (as specified in requirements)
  phoneNumber: process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+2348137045484',
  PHONE_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+2348137045484',

  // Message templates
  TEMPLATES: {
    PRODUCT_INQUIRY:
      "Hi! I'm interested in the {productName}{condition}{price}. Is it still available?",
    GENERAL_INQUIRY: "Hi! I'd like to know more about your products. Can you help me?",
    AVAILABILITY_CHECK: 'Hello! Is the {productName} still available?',
    PRICE_INQUIRY: "Hi! What's the best price for the {productName}?",
  },
} as const;

// Product categories
export const PRODUCT_CATEGORIES = {
  MOBILE: 'mobile',
  DESKTOP: 'desktop',
  MONITOR: 'monitor',
} as const;

// Product conditions
export const PRODUCT_CONDITIONS = {
  NEW: 'new',
  USED: 'used',
} as const;

// Supported brands
export const BRANDS = {
  APPLE: 'Apple',
  SAMSUNG: 'Samsung',
  GOOGLE: 'Google',
  LG: 'LG',
} as const;

// UI Constants
export const UI_CONFIG = {
  // Primary brand color
  PRIMARY_COLOR: '#612749',

  // Responsive breakpoints (matching Tailwind defaults)
  BREAKPOINTS: {
    SM: 640,
    MD: 768,
    LG: 1024,
    XL: 1280,
    '2XL': 1536,
  },

  // Animation durations
  ANIMATIONS: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500,
  },
} as const;

// Search and filter defaults
export const SEARCH_CONFIG = {
  DEBOUNCE_DELAY: 300,
  MIN_SEARCH_LENGTH: 2,
  MAX_RESULTS: 50,
} as const;

// Performance settings
export const PERFORMANCE_CONFIG = {
  PRODUCTS_PER_PAGE: 12,
  IMAGE_QUALITY: 85,
  LAZY_LOAD_THRESHOLD: '200px',
} as const;
