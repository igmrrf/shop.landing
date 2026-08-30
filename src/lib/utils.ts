import type { Product, WhatsAppMessage } from './types';

/**
 * Simple utility function to merge class names
 * Can be enhanced with clsx and tailwind-merge when available
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Generate a unique ID for notifications and other entities
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

/**
 * Format price with currency symbol
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

/**
 * Generate WhatsApp message templates for different contexts
 */
export function generateWhatsAppMessage(message: WhatsAppMessage): string {
  if (message.customText) {
    return message.customText;
  }
  if (message.messageType === 'cart' && message.cartItems && message.cartItems.length > 0) {
    return generateCartWhatsAppMessage(message.cartItems, message.totalPrice || 0);
  } else if (message.messageType === 'product-specific' && message.productName) {
    let messageText = `Hi! I'm interested in the ${message.productName}`;

    if (message.condition) {
      messageText += ` (${message.condition})`;
    }

    if (message.price) {
      messageText += ` listed for ${formatPrice(message.price)}`;
    }

    messageText += '. Is it still available?';
    return messageText;
  } else {
    return "Hi! I'd like to know more about your products. Can you help me?";
  }
}

/**
 * Generate WhatsApp URL with pre-filled message
 */
export function generateWhatsAppUrl(phoneNumber: string, message: WhatsAppMessage): string {
  try {
    // Validate phone number format (basic validation)
    const cleanPhoneNumber = phoneNumber.replace(/\D/g, '');
    if (!cleanPhoneNumber || cleanPhoneNumber.length < 10) {
      throw new Error('Invalid phone number format');
    }

    const messageText = generateWhatsAppMessage(message);
    const encodedMessage = encodeURIComponent(messageText);

    return `https://wa.me/${cleanPhoneNumber}?text=${encodedMessage}`;
  } catch (error) {
    console.error('Error generating WhatsApp URL:', error);
    // Return fallback URL without message
    return `https://wa.me/${phoneNumber.replace(/\D/g, '')}`;
  }
}

/**
 * Create WhatsApp message for product inquiry
 */
export function createProductWhatsAppMessage(product: Product): WhatsAppMessage {
  return {
    productId: product.id,
    productName: product.name,
    price: product.price,
    condition: product.condition,
    messageType: 'product-specific',
  };
}

/**
 * Create general WhatsApp message
 */
export function createGeneralWhatsAppMessage(): WhatsAppMessage {
  return {
    messageType: 'general',
  };
}

/**
 * Create WhatsApp message for cart inquiry
 */
export function createCartWhatsAppMessage(
  cartItems: Array<{
    product: Product;
    quantity: number;
  }>,
  totalPrice: number,
  totalItems: number,
): WhatsAppMessage {
  return {
    messageType: 'cart',
    cartItems,
    totalPrice,
    totalItems,
  };
}

/**
 * Handle WhatsApp integration with fallback
 */
export function openWhatsApp(
  phoneNumber: string,
  message: WhatsAppMessage,
  fallbackCallback?: (phoneNumber: string) => void,
): void {
  try {
    const whatsappURL = generateWhatsAppUrl(phoneNumber, message);

    // Check if WhatsApp is available (basic check)
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );

    if (isMobile) {
      // On mobile, try to open WhatsApp app first
      window.location.href = whatsappURL;
    } else {
      // On desktop, open in new tab
      const newWindow = window.open(whatsappURL, '_blank', 'noopener,noreferrer');

      // If popup was blocked, try alternative
      if (!newWindow) {
        window.location.href = whatsappURL;
      }
    }
  } catch (error) {
    console.error('Failed to open WhatsApp:', error);

    // Execute fallback callback if provided
    if (fallbackCallback) {
      fallbackCallback(phoneNumber);
    } else {
      // Default fallback: copy phone number to clipboard or show alert
      if (navigator.clipboard) {
        navigator.clipboard
          .writeText(phoneNumber)
          .then(() => {
            alert(`WhatsApp failed to open. Phone number ${phoneNumber} copied to clipboard.`);
          })
          .catch(() => {
            alert(`Please contact us at: ${phoneNumber}`);
          });
      } else {
        alert(`Please contact us at: ${phoneNumber}`);
      }
    }
  }
}

/**
 * Filter products based on search query and filters
 */
export function filterProducts(
  products: Product[],
  query: string,
  filters: {
    brands?: string[];
    categories?: string[];
    conditions?: string[];
    priceRange?: [number, number];
  },
): Product[] {
  return products.filter((product) => {
    // Text search
    if (query) {
      const searchTerm = query.toLowerCase();
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm) ||
        product.brand.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        Object.values(product.specifications).some((spec) =>
          spec.toLowerCase().includes(searchTerm),
        );

      if (!matchesSearch) return false;
    }

    // Brand filter
    if (filters.brands && filters.brands.length > 0) {
      if (!filters.brands.includes(product.brand)) return false;
    }

    // Category filter
    if (filters.categories && filters.categories.length > 0) {
      if (!filters.categories.includes(product.category)) return false;
    }

    // Condition filter
    if (filters.conditions && filters.conditions.length > 0) {
      if (!filters.conditions.includes(product.condition)) return false;
    }

    // Price range filter
    if (filters.priceRange) {
      const [minPrice, maxPrice] = filters.priceRange;
      if (product.price < minPrice || product.price > maxPrice) return false;
    }

    return true;
  });
}

/**
 * Sort products based on sort criteria
 */
export function sortProducts(
  products: Product[],
  sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest',
): Product[] {
  const sorted = [...products];

  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'newest':
      // Assuming newer products have higher IDs or we could add a createdAt field
      return sorted.sort((a, b) => b.id.localeCompare(a.id));
    default:
      return sorted;
  }
}

/**
 * Debounce function for search input
 */
export function debounce<Args extends unknown[]>(
  func: (...args: Args) => void | Promise<void>,
  wait: number,
): (...args: Args) => void {
  let timeout: NodeJS.Timeout;

  return (...args: Args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      void func(...args);
    }, wait);
  };
}

/**
 * Get unique values from array of products for filter options
 */
export function getFilterOptions(products: Product[]) {
  const brands = [...new Set(products.map((p) => p.brand))];
  const categories = [...new Set(products.map((p) => p.category))];
  const conditions = [...new Set(products.map((p) => p.condition))];

  const prices = products.map((p) => p.price);
  const priceRange: [number, number] = [Math.min(...prices), Math.max(...prices)];

  return {
    brands,
    categories,
    conditions,
    priceRange,
  };
} /**

 * Calculate discount percentage for used products
 */
export function calculateDiscountPercentage(originalPrice: number, currentPrice: number): number {
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}

/**
 * Format discount display text
 */
export function formatDiscount(originalPrice: number, currentPrice: number): string {
  const discount = calculateDiscountPercentage(originalPrice, currentPrice);
  return `${discount}% off`;
}

/**
 * Get product condition badge color
 */
export function getConditionBadgeColor(condition: Product['condition']): string {
  switch (condition) {
    case 'new':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'used':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

/**
 * Get category display name
 */
export function getCategoryDisplayName(category: Product['category']): string {
  switch (category) {
    case 'mobile':
      return 'Mobile Phones';
    case 'desktop':
      return 'Desktops & Laptops';
    case 'monitor':
      return 'Monitors';
    default:
      return category;
  }
}

/**
 * Generate a URL-friendly slug from text
 */
export function createSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim()
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Generate product slug from existing ID (for migration)
 */
export function generateSlugFromId(id: string): string {
  return id; // Use existing ID as slug for migration
}

/**
 * Generate product slug from name and specifications
 */
export function generateProductSlug(product: Product): string;
export function generateProductSlug(
  name: string,
  brand: string,
  specifications: Record<string, string>,
): string;

/**
 * Generate SEO-friendly URL slug for products
 */
export function generateProductSlug(
  nameOrProduct: string | Product,
  brand?: string,
  specifications?: Record<string, string>,
): string {
  // Handle Product object overload
  if (typeof nameOrProduct === 'object') {
    const product = nameOrProduct;
    return generateProductSlug(product.name, product.brand, product.specifications);
  }

  // Handle individual parameters
  const name = nameOrProduct as string;
  const productBrand = brand ?? '';
  const productSpecs = specifications ?? {};

  // Get key specifications for slug generation
  const storage = productSpecs.Storage || productSpecs.Memory || '';
  const color = productSpecs.Color || '';

  // Create base slug from name and brand
  let slug = createSlug(`${productBrand} ${name}`);

  // Add storage if available
  if (storage) {
    const storageSlug = createSlug(storage);
    slug += `-${storageSlug}`;
  }

  // Add color if available and not too generic
  if (color && !['black', 'white', 'silver'].includes(color.toLowerCase())) {
    const colorSlug = createSlug(color);
    slug += `-${colorSlug}`;
  }

  return slug;
}

/**
 * Parse product slug to get slug (for URL routing)
 */
export function parseProductSlug(slug: string): string {
  return slug;
}

/**
 * Check if product is on sale (used with original price)
 */
export function isProductOnSale(product: Product): boolean {
  return product.condition === 'used' && !!product.originalPrice;
}

/**
 * Get featured products (can be enhanced with actual featured logic)
 */
export function getFeaturedProducts(products: Product[], count: number = 4): Product[] {
  // For now, return newest products or highest rated
  // This can be enhanced with actual featured product logic
  return products
    .filter((p) => p.inStock)
    .sort((a, b) => b.price - a.price) // Sort by price desc as a simple featured logic
    .slice(0, count);
}

/**
 * Search products with highlighting
 */
export function searchProductsWithHighlight(
  products: Product[],
  query: string,
): Array<Product & { highlightedName?: string; highlightedDescription?: string }> {
  if (!query) return products;

  const searchTerm = query.toLowerCase();

  return products
    .filter((product) => {
      return (
        product.name.toLowerCase().includes(searchTerm) ||
        product.brand.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        Object.values(product.specifications).some((spec) =>
          spec.toLowerCase().includes(searchTerm),
        )
      );
    })
    .map((product) => {
      const highlightText = (text: string) => {
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
      };

      return {
        ...product,
        highlightedName: product.name.toLowerCase().includes(searchTerm)
          ? highlightText(product.name)
          : product.name,
        highlightedDescription: product.description.toLowerCase().includes(searchTerm)
          ? highlightText(product.description)
          : product.description,
      };
    });
}

/**
 * Get related products based on brand or category
 */
export function getRelatedProducts(
  products: Product[],
  currentProduct: Product,
  count: number = 4,
): Product[] {
  return products
    .filter(
      (p) =>
        p.id !== currentProduct.id &&
        p.inStock &&
        (p.brand === currentProduct.brand || p.category === currentProduct.category),
    )
    .sort((a, b) => {
      // Prioritize same brand, then same category
      if (a.brand === currentProduct.brand && b.brand !== currentProduct.brand) return -1;
      if (b.brand === currentProduct.brand && a.brand !== currentProduct.brand) return 1;
      return 0;
    })
    .slice(0, count);
}

/**
 * Cart validation and utility functions
 */

/**
 * Validate if a product can be added to cart
 */
export function validateCartItem(
  product: Product,
  quantity: number = 1,
): {
  isValid: boolean;
  error?: string;
} {
  // Check if product exists
  if (!product?.id) {
    return { isValid: false, error: 'Product not found' };
  }

  // Check if product is in stock
  if (!product.inStock) {
    return { isValid: false, error: 'Product is out of stock' };
  }

  // Validate quantity
  if (quantity <= 0) {
    return { isValid: false, error: 'Quantity must be greater than 0' };
  }

  if (quantity > 10) {
    return { isValid: false, error: 'Maximum quantity per item is 10' };
  }

  // Check if quantity is a whole number
  if (!Number.isInteger(quantity)) {
    return { isValid: false, error: 'Quantity must be a whole number' };
  }

  return { isValid: true };
}

/**
 * Check product availability for cart items
 */
export function checkProductAvailability(product: Product): {
  isAvailable: boolean;
  message?: string;
} {
  if (!product.inStock) {
    return {
      isAvailable: false,
      message: 'This product is no longer in stock',
    };
  }

  return { isAvailable: true };
}

/**
 * Validate cart total and limits
 */
export function validateCartLimits(
  totalItems: number,
  totalPrice: number,
): {
  isValid: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];

  // Check maximum items limit
  if (totalItems > 50) {
    warnings.push('Cart has reached maximum item limit (50 items)');
  }

  // Check maximum cart value (optional business rule)
  if (totalPrice > 100000) {
    warnings.push('Cart value exceeds maximum limit. Please contact us for bulk orders.');
  }

  return {
    isValid: warnings.length === 0,
    warnings,
  };
}

/**
 * Calculate cart item subtotal
 */
export function calculateCartItemSubtotal(price: number, quantity: number): number {
  return price * quantity;
}

/**
 * Format cart summary for display
 */
export function formatCartSummary(totalItems: number, totalPrice: number): string {
  const itemText = totalItems === 1 ? 'item' : 'items';
  return `${totalItems} ${itemText} • ${formatPrice(totalPrice)}`;
}

/**
 * Generate cart message for WhatsApp
 */
export function generateCartWhatsAppMessage(
  cartItems: Array<{
    product: Product;
    quantity: number;
  }>,
  totalPrice: number,
): string {
  if (cartItems.length === 0) {
    return "Hi! I'd like to know more about your products. Can you help me?";
  }

  let message = "Hi! I'm interested in purchasing the following items from Premtech:\n\n";
  message += '📱 *ORDER DETAILS*\n';
  message += '━━━━━━━━━━━━━━━━━━━━\n\n';

  cartItems.forEach((item, index) => {
    const subtotal = calculateCartItemSubtotal(item.product.price, item.quantity);
    message += `${index + 1}. *${item.product.name}*\n`;
    message += `   • Brand: ${item.product.brand}\n`;
    message += `   • Condition: ${item.product.condition.charAt(0).toUpperCase() + item.product.condition.slice(1)}\n`;
    message += `   • Quantity: ${item.quantity}x\n`;
    message += `   • Unit Price: ${formatPrice(item.product.price)}\n`;
    message += `   • Subtotal: ${formatPrice(subtotal)}\n\n`;
  });

  message += '━━━━━━━━━━━━━━━━━━━━\n';
  message += `💰 *TOTAL AMOUNT: ${formatPrice(totalPrice)}*\n\n`;
  message += '❓ Are these items still available?\n';
  message += '📦 What are the delivery options?\n';
  message += '💳 What payment methods do you accept?\n\n';
  message += 'Looking forward to your response!';

  return message;
}

/**
 * Check if cart has any out-of-stock items
 */
export function hasOutOfStockItems(cartItems: Array<{ product: Product }>): boolean {
  return cartItems.some((item) => !item.product.inStock);
}

/**
 * Get out-of-stock items from cart
 */
export function getOutOfStockItems(
  cartItems: Array<{ product: Product }>,
): Array<{ product: Product }> {
  return cartItems.filter((item) => !item.product.inStock);
}

/**
 * Calculate cart statistics
 */
export function calculateCartStatistics(cartItems: Array<{ product: Product; quantity: number }>) {
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const uniqueProducts = cartItems.length;
  const averageItemPrice = totalItems > 0 ? totalPrice / totalItems : 0;

  return {
    totalItems,
    totalPrice,
    uniqueProducts,
    averageItemPrice,
    isEmpty: cartItems.length === 0,
  };
}
