import { createServerFn } from '@tanstack/start-client-core';
import type { Address, Order, OrderItem } from '@/lib/types';
import { verifyPayment } from '@/lib/utils/paystack';

export interface VerifyPaymentInput {
  reference: string;
  shippingAddress: Address;
  billingAddress: Address;
  cartItems: Array<{
    productId: string;
    product: {
      id: string;
      name: string;
      brand: string;
      category?: string;
      condition: string;
      price: number;
      images: string[];
      specifications?: Record<string, string>;
      description?: string;
      inStock?: boolean;
    };
    quantity: number;
  }>;
  totalAmount: number;
}

export const verifyPaymentServer = createServerFn({ method: 'POST' })
  .validator((input: VerifyPaymentInput) => input)
  .handler(async ({ data: body }) => {
    if (!body.reference || !body.shippingAddress || !body.cartItems?.length) {
      throw new Error('Missing required fields');
    }

    const verificationResult = await verifyPayment(body.reference);

    if (!verificationResult.status) {
      throw new Error('Payment verification failed');
    }

    const paymentData = verificationResult.data;

    if (paymentData.status !== 'success') {
      throw new Error(`Payment ${paymentData.status}: ${paymentData.gateway_response}`);
    }

    const paidAmount = paymentData.amount / 100;
    if (Math.abs(paidAmount - body.totalAmount) > 0.01) {
      throw new Error('Payment amount mismatch');
    }

    const orderItems: OrderItem[] = body.cartItems.map((item) => ({
      productId: item.productId,
      product: {
        ...item.product,
        brand: (item.product.brand || 'Apple') as 'Apple' | 'Samsung' | 'Google' | 'LG',
        category: (item.product.category || 'mobile') as 'mobile' | 'desktop' | 'monitor',
        condition: (item.product.condition || 'new') as 'new' | 'used',
        specifications: item.product.specifications || {},
        description: item.product.description || '',
        inStock: item.product.inStock !== undefined ? item.product.inStock : true,
      },
      quantity: item.quantity,
      unitPrice: item.product.price,
      totalPrice: item.product.price * item.quantity,
    }));

    const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const tax = 0;
    const shipping = 0;
    const total = subtotal + tax + shipping;

    const order: Order = {
      id: body.reference,
      orderNumber: body.reference,
      customerEmail: paymentData.customer.email,
      items: orderItems,
      subtotal,
      tax,
      shipping,
      total,
      currency: paymentData.currency,
      status: 'processing',
      paymentStatus: 'paid',
      paymentReference: body.reference,
      shippingAddress: body.shippingAddress,
      billingAddress: body.billingAddress,
      createdAt: new Date(paymentData.paid_at),
      updatedAt: new Date(),
    };

    return {
      success: true,
      message: 'Payment verified successfully',
      order,
    };
  });
