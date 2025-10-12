import type { Product, WhatsAppMessage } from "./types";

/**
 * Simple utility function to merge class names
 * Can be enhanced with clsx and tailwind-merge when available
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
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
  if (message.messageType === 'product-specific' && message.productName) {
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
    return 'Hi! I\'d like to know more about your products. Can you help me?';
  }
}

/**
 * Generate WhatsApp URL with pre-filled message
 */
export function generateWhatsAppUrl(
  phoneNumber: string,
  message: WhatsAppMessage
): string {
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
    messageType: 'product-specific'
  };
}

/**
 * Create general WhatsApp message
 */
export function createGeneralWhatsAppMessage(): WhatsAppMessage {
  return {
    messageType: 'general'
  };
}

/**
 * Handle WhatsApp integration with fallback
 */
export function openWhatsApp(
  phoneNumber: string,
  message: WhatsAppMessage,
  fallbackCallback?: (phoneNumber: string) => void
): void {
  try {
    const whatsappURL = generateWhatsAppUrl(phoneNumber, message);
    
    // Check if WhatsApp is available (basic check)
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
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
        navigator.clipboard.writeText(phoneNumber).then(() => {
          alert(`WhatsApp failed to open. Phone number ${phoneNumber} copied to clipboard.`);
        }).catch(() => {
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
  }
): Product[] {
  return products.filter((product) => {
    // Text search
    if (query) {
      const searchTerm = query.toLowerCase();
      const matchesSearch = 
        product.name.toLowerCase().includes(searchTerm) ||
        product.brand.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        Object.values(product.specifications).some(spec => 
          spec.toLowerCase().includes(searchTerm)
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
  sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest'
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
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Get unique values from array of products for filter options
 */
export function getFilterOptions(products: Product[]) {
  const brands = [...new Set(products.map(p => p.brand))];
  const categories = [...new Set(products.map(p => p.category))];
  const conditions = [...new Set(products.map(p => p.condition))];
  
  const prices = products.map(p => p.price);
  const priceRange: [number, number] = [
    Math.min(...prices),
    Math.max(...prices)
  ];
  
  return {
    brands,
    categories,
    conditions,
    priceRange
  };
}/**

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
 * Generate product URL slug
 */
export function generateProductSlug(product: Product): string {
  // Since product IDs are already URL-friendly, just use the ID
  return product.id;
}

/**
 * Parse product slug to get ID
 */
export function parseProductSlug(slug: string): string {
  // Since product IDs are already URL-friendly, just return the slug as the ID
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
    .filter(p => p.inStock)
    .sort((a, b) => b.price - a.price) // Sort by price desc as a simple featured logic
    .slice(0, count);
}

/**
 * Search products with highlighting
 */
export function searchProductsWithHighlight(
  products: Product[],
  query: string
): Array<Product & { highlightedName?: string; highlightedDescription?: string }> {
  if (!query) return products;
  
  const searchTerm = query.toLowerCase();
  
  return products
    .filter(product => {
      return (
        product.name.toLowerCase().includes(searchTerm) ||
        product.brand.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        Object.values(product.specifications).some(spec => 
          spec.toLowerCase().includes(searchTerm)
        )
      );
    })
    .map(product => {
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
          : product.description
      };
    });
}

/**
 * Get related products based on brand or category
 */
export function getRelatedProducts(
  products: Product[],
  currentProduct: Product,
  count: number = 4
): Product[] {
  return products
    .filter(p => 
      p.id !== currentProduct.id && 
      p.inStock &&
      (p.brand === currentProduct.brand || p.category === currentProduct.category)
    )
    .sort((a, b) => {
      // Prioritize same brand, then same category
      if (a.brand === currentProduct.brand && b.brand !== currentProduct.brand) return -1;
      if (b.brand === currentProduct.brand && a.brand !== currentProduct.brand) return 1;
      return 0;
    })
    .slice(0, count);
}