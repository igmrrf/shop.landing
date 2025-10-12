// Export all product data and related utilities
export {
  products,
  brands,
  categories,
  conditions,
  getProductsByCategory,
  getProductsByBrand,
  getProductsByCondition,
  getPriceRange
} from './products';

// Re-export types for convenience
export type { Product, FilterOptions, SearchState, WhatsAppMessage } from '../types';

// Export utility functions
export {
  cn,
  formatPrice,
  generateWhatsAppUrl,
  filterProducts,
  sortProducts,
  debounce,
  getFilterOptions,
  calculateDiscountPercentage,
  formatDiscount,
  getConditionBadgeColor,
  getCategoryDisplayName,
  generateProductSlug,
  parseProductSlug,
  isProductOnSale,
  getFeaturedProducts,
  searchProductsWithHighlight,
  getRelatedProducts
} from '../utils';