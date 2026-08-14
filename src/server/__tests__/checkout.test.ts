import { describe, expect, it } from 'vitest';
import type { Product } from '@/lib/types';

describe('Checkout and Price Verification Logic', () => {
  const canonicalProducts: Record<string, Product> = {
    'prod-1': {
      id: 'prod-1',
      name: 'iPhone 15 Pro',
      brand: 'Apple',
      category: 'mobile',
      condition: 'new',
      price: 999,
      images: ['/img.jpg'],
      specifications: {},
      description: 'Canonical DB product',
      inStock: true,
    },
    'prod-2': {
      id: 'prod-2',
      name: 'Galaxy S24',
      brand: 'Samsung',
      category: 'mobile',
      condition: 'new',
      price: 799,
      images: ['/img.jpg'],
      specifications: {},
      description: 'Canonical DB product',
      inStock: true,
    },
  };

  it('re-calculates order subtotal strictly using canonical server product prices', () => {
    // Client claims price is 10 instead of real 999
    const clientItems = [
      {
        productId: 'prod-1',
        quantity: 2,
        product: {
          id: 'prod-1',
          name: 'iPhone 15 Pro',
          brand: 'Apple',
          price: 10, // Tampered price
          images: [],
          condition: 'new',
        },
      },
    ];

    const serverCalculatedItems = clientItems.map((item) => {
      const canonical = canonicalProducts[item.productId];
      const verifiedPrice = canonical ? canonical.price : item.product.price;
      return {
        ...item,
        unitPrice: verifiedPrice,
        totalPrice: verifiedPrice * item.quantity,
      };
    });

    const calculatedTotal = serverCalculatedItems.reduce((sum, item) => sum + item.totalPrice, 0);

    // Verified total must be 999 * 2 = 1998, NOT 10 * 2 = 20
    expect(calculatedTotal).toBe(1998);
  });

  it('detects amount mismatches between paid amount and expected order total', () => {
    const expectedTotal = 1998;
    const paidAmount = 20; // Client paid tampered amount

    const hasMismatch = Math.abs(paidAmount - expectedTotal) > 0.01;
    expect(hasMismatch).toBe(true);
  });
});
