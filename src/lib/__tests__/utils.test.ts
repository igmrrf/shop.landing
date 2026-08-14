import { describe, expect, it } from 'vitest';
import type { Product } from '@/lib/types';
import {
  calculateDiscountPercentage,
  createSlug,
  filterProducts,
  formatDiscount,
  formatPrice,
  generateProductSlug,
  generateWhatsAppMessage,
  sortProducts,
  validateCartItem,
} from '@/lib/utils';

const mockSampleProduct: Product = {
  id: 'iphone-15-pro',
  name: 'iPhone 15 Pro',
  brand: 'Apple',
  category: 'mobile',
  condition: 'new',
  price: 999,
  images: ['/test.jpg'],
  specifications: { Storage: '128GB', Color: 'Natural Titanium' },
  description: 'Test product',
  inStock: true,
};

describe('Utility Functions', () => {
  it('formats prices with USD currency correctly', () => {
    expect(formatPrice(999)).toBe('$999.00');
    expect(formatPrice(1299.5)).toBe('$1,299.50');
  });

  it('creates URL-friendly slugs', () => {
    expect(createSlug('iPhone 15 Pro Max!')).toBe('iphone-15-pro-max');
    expect(createSlug('  Samsung Galaxy S24 Ultra   ')).toBe('samsung-galaxy-s24-ultra');
  });

  it('generates consistent product slugs', () => {
    const slug = generateProductSlug(mockSampleProduct);
    expect(slug).toContain('apple-iphone-15-pro');
    expect(slug).toContain('128gb');
  });

  it('calculates and formats discount percentages', () => {
    expect(calculateDiscountPercentage(1000, 800)).toBe(20);
    expect(formatDiscount(1000, 800)).toBe('20% off');
  });

  it('filters products correctly by text search and brand', () => {
    const products: Product[] = [
      mockSampleProduct,
      {
        ...mockSampleProduct,
        id: 'galaxy-s24',
        name: 'Galaxy S24',
        brand: 'Samsung',
      },
    ];

    const appleFiltered = filterProducts(products, '', { brands: ['Apple'] });
    expect(appleFiltered).toHaveLength(1);
    expect(appleFiltered[0]?.name).toBe('iPhone 15 Pro');

    const searchFiltered = filterProducts(products, 'Galaxy', {});
    expect(searchFiltered).toHaveLength(1);
    expect(searchFiltered[0]?.name).toBe('Galaxy S24');
  });

  it('sorts products by price ascending and descending', () => {
    const p1 = { ...mockSampleProduct, id: '1', price: 100 };
    const p2 = { ...mockSampleProduct, id: '2', price: 500 };
    const p3 = { ...mockSampleProduct, id: '3', price: 250 };

    const asc = sortProducts([p1, p2, p3], 'price-asc');
    expect(asc.map((p) => p.price)).toEqual([100, 250, 500]);

    const desc = sortProducts([p1, p2, p3], 'price-desc');
    expect(desc.map((p) => p.price)).toEqual([500, 250, 100]);
  });

  it('generates customized WhatsApp message text', () => {
    const customMessage = generateWhatsAppMessage({
      messageType: 'custom',
      customText: 'Hello from test',
    });
    expect(customMessage).toBe('Hello from test');

    const productMessage = generateWhatsAppMessage({
      messageType: 'product-specific',
      productName: 'iPhone 15 Pro',
      price: 999,
      condition: 'new',
    });
    expect(productMessage).toContain('iPhone 15 Pro');
    expect(productMessage).toContain('$999.00');
  });

  it('validates cart item bounds and availability', () => {
    expect(validateCartItem(mockSampleProduct, 1).isValid).toBe(true);
    expect(validateCartItem(mockSampleProduct, 0).isValid).toBe(false);
    expect(validateCartItem(mockSampleProduct, 11).isValid).toBe(false);
    expect(validateCartItem({ ...mockSampleProduct, inStock: false }, 1).isValid).toBe(false);
  });
});
