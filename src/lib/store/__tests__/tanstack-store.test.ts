import { describe, expect, it, beforeEach } from 'vitest';
import { globalStore, storeActions } from '../tanstack-store';
import { getInitialState } from '../reducers';
import type { Product } from '@/lib/types';

const mockProduct: Product = {
  id: 'prod-1',
  name: 'Test Product',
  brand: 'Test Brand',
  category: 'mobile',
  condition: 'new',
  price: 100,
  images: ['/test.jpg'],
  inStock: true,
  description: 'Test description',
  specifications: {},
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('Global Store Actions - User Flows', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    globalStore.setState(() => getInitialState());
  });

  describe('Cart Flow', () => {
    it('should add a product to the cart', () => {
      storeActions.addToCart(mockProduct, 1);
      
      const state = globalStore.state;
      expect(state.cart.items).toHaveLength(1);
      expect(state.cart.items[0].productId).toBe('prod-1');
      expect(state.cart.items[0].quantity).toBe(1);
      expect(state.cart.totalItems).toBe(1);
      expect(state.cart.totalPrice).toBe(100);
    });

    it('should increment quantity if product already exists in cart', () => {
      storeActions.addToCart(mockProduct, 1);
      storeActions.addToCart(mockProduct, 2);
      
      const state = globalStore.state;
      expect(state.cart.items).toHaveLength(1);
      expect(state.cart.items[0].quantity).toBe(3);
      expect(state.cart.totalItems).toBe(3);
      expect(state.cart.totalPrice).toBe(300);
    });

    it('should update cart item quantity directly', () => {
      storeActions.addToCart(mockProduct, 1);
      storeActions.updateCartItemQuantity('prod-1', 5);
      
      const state = globalStore.state;
      expect(state.cart.items[0].quantity).toBe(5);
      expect(state.cart.totalItems).toBe(5);
      expect(state.cart.totalPrice).toBe(500);
    });

    it('should remove item from cart if quantity is updated to 0', () => {
      storeActions.addToCart(mockProduct, 1);
      storeActions.updateCartItemQuantity('prod-1', 0);
      
      const state = globalStore.state;
      expect(state.cart.items).toHaveLength(0);
      expect(state.cart.totalItems).toBe(0);
      expect(state.cart.totalPrice).toBe(0);
    });

    it('should remove a product from the cart completely', () => {
      storeActions.addToCart(mockProduct, 1);
      storeActions.removeFromCart('prod-1');
      
      const state = globalStore.state;
      expect(state.cart.items).toHaveLength(0);
    });

    it('should clear the entire cart', () => {
      storeActions.addToCart(mockProduct, 5);
      storeActions.clearCart();
      
      const state = globalStore.state;
      expect(state.cart.items).toHaveLength(0);
      expect(state.cart.totalItems).toBe(0);
      expect(state.cart.totalPrice).toBe(0);
    });
  });

  describe('Checkout Flow', () => {
    it('should advance checkout step', () => {
      expect(globalStore.state.checkout.step).toBe('shipping');
      storeActions.setCheckoutStep('payment');
      expect(globalStore.state.checkout.step).toBe('payment');
    });

    it('should store shipping and billing addresses', () => {
      const mockAddress = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '1234567890',
        address: '123 Test St',
        city: 'Test City',
        state: 'TX',
        zipCode: '12345',
        country: 'US',
      };

      storeActions.setShippingAddress(mockAddress);
      expect(globalStore.state.checkout.shippingAddress).toEqual(mockAddress);

      storeActions.setUseSameAddress(false);
      storeActions.setBillingAddress(mockAddress);
      expect(globalStore.state.checkout.billingAddress).toEqual(mockAddress);
    });

    it('should handle payment state tracking', () => {
      storeActions.setPaymentMethod('paystack');
      storeActions.setPaymentReference('TEST-REF-123');
      storeActions.setCheckoutProcessing(true);

      const state = globalStore.state;
      expect(state.checkout.paymentMethod).toBe('paystack');
      expect(state.checkout.paymentReference).toBe('TEST-REF-123');
      expect(state.checkout.isProcessing).toBe(true);
    });

    it('should reset checkout state', () => {
      storeActions.setCheckoutStep('payment');
      storeActions.setPaymentMethod('paystack');
      storeActions.resetCheckout();

      const state = globalStore.state;
      expect(state.checkout.step).toBe('shipping');
      expect(state.checkout.paymentMethod).toBeNull();
      expect(state.checkout.shippingAddress).toBeNull();
    });
  });

  describe('UI and Preferences Flow', () => {
    it('should track recently viewed products', () => {
      storeActions.addToRecentlyViewed('prod-1');
      storeActions.addToRecentlyViewed('prod-2');
      
      const state = globalStore.state;
      expect(state.userPreferences.recentlyViewed).toEqual(['prod-2', 'prod-1']);
    });

    it('should limit recently viewed products to 10', () => {
      for (let i = 1; i <= 15; i++) {
        storeActions.addToRecentlyViewed(`prod-${i}`);
      }
      
      const state = globalStore.state;
      expect(state.userPreferences.recentlyViewed).toHaveLength(10);
      // Most recent should be at the beginning
      expect(state.userPreferences.recentlyViewed[0]).toBe('prod-15');
      expect(state.userPreferences.recentlyViewed[9]).toBe('prod-6');
    });
  });
});
