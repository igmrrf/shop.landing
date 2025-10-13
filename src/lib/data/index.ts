// Export database functions for product data
export {
  getAllProducts,
  getProductById,
  getProductBySlug,
  getProductsByCategory,
  getProductsByBrand,
  getProductsByCondition,
  getPriceRange,
  getBrands,
  getCategories,
  getConditions,
  createProduct,
  updateProduct,
  deleteProduct,
  checkDatabaseConnection,
  getDatabaseStats,
  prisma
} from './database';

// Export original mock data for fallback or migration purposes
export {
  products as mockProducts,
  brands as mockBrands,
  categories as mockCategories,
  conditions as mockConditions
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
  createSlug,
  generateSlugFromId,
  generateProductSlug,
  parseProductSlug,
  isProductOnSale,
  getFeaturedProducts,
  searchProductsWithHighlight,
  getRelatedProducts
} from '../utils';