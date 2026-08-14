import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { createOrderInDb, getProductById, getProductBySlug } from '@/lib/data';
import type { Address, Order, OrderItem, Product } from '@/lib/types';
import { verifyPayment } from '@/lib/utils/paystack';

const addressSchema = z.object({
  id: z.string().optional(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(5, 'Phone number is required'),
  street: z.string().min(1, 'Street address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  country: z.string().min(1, 'Country is required'),
  isDefault: z.boolean().optional(),
});

const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  product: z.custom<Product>(),
});

const verifyPaymentInputSchema = z.object({
  reference: z.string().min(1, 'Payment reference is required'),
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional().nullable(),
  cartItems: z.array(cartItemSchema).min(1, 'Cart cannot be empty'),
  totalAmount: z.number().positive(),
});

export type VerifyPaymentInput = z.infer<typeof verifyPaymentInputSchema>;

export const verifyPaymentServer = createServerFn({ method: 'POST' })
  .validator((input: z.input<typeof verifyPaymentInputSchema>) =>
    verifyPaymentInputSchema.parse(input),
  )
  .handler(async ({ data: body }) => {
    const verificationResult = await verifyPayment(body.reference);

    if (!verificationResult.status) {
      throw new Error('Payment verification failed');
    }

    const paymentData = verificationResult.data;

    if (paymentData.status !== 'success') {
      throw new Error(`Payment ${paymentData.status}: ${paymentData.gateway_response}`);
    }

    const verifiedOrderItems: OrderItem[] = [];
    for (const item of body.cartItems) {
      let canonicalProduct: Product | null = await getProductById(item.productId);
      if (!canonicalProduct) {
        canonicalProduct = await getProductBySlug(item.productId);
      }

      const productToUse: Product = canonicalProduct ?? {
        ...item.product,
        brand: (item.product.brand || 'Apple') as 'Apple' | 'Samsung' | 'Google' | 'LG',
        category: (item.product.category || 'mobile') as 'mobile' | 'desktop' | 'monitor',
        condition: (item.product.condition || 'new') as 'new' | 'used',
        specifications: item.product.specifications || {},
        description: item.product.description || '',
        inStock: item.product.inStock !== undefined ? item.product.inStock : true,
      };

      const unitPrice = canonicalProduct ? canonicalProduct.price : item.product.price;
      const totalPrice = unitPrice * item.quantity;

      verifiedOrderItems.push({
        productId: item.productId,
        product: productToUse,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
      });
    }

    const subtotal = verifiedOrderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const tax = 0;
    const shipping = 0;
    const expectedTotal = subtotal + tax + shipping;

    const paidAmount = paymentData.amount / 100;
    if (Math.abs(paidAmount - expectedTotal) > 0.01) {
      throw new Error(
        `Payment amount mismatch: Expected ₦${expectedTotal.toFixed(2)}, received ₦${paidAmount.toFixed(2)}`,
      );
    }

    const shippingAddr: Address = body.shippingAddress;
    const billingAddr: Address = body.billingAddress || body.shippingAddress;

    let savedOrder: Order;
    try {
      savedOrder = await createOrderInDb({
        orderNumber: body.reference,
        customerEmail: paymentData.customer.email || shippingAddr.email,
        items: verifiedOrderItems,
        subtotal,
        tax,
        shipping,
        total: expectedTotal,
        currency: paymentData.currency || 'NGN',
        status: 'processing',
        paymentStatus: 'paid',
        paymentReference: body.reference,
        shippingAddress: shippingAddr,
        billingAddress: billingAddr,
      });
    } catch (error) {
      console.error('Failed to save order to database:', error);
      // Fallback in case DB is unreachable
      savedOrder = {
        id: body.reference,
        orderNumber: body.reference,
        customerEmail: paymentData.customer.email || shippingAddr.email,
        items: verifiedOrderItems,
        subtotal,
        tax,
        shipping,
        total: expectedTotal,
        currency: paymentData.currency || 'NGN',
        status: 'processing',
        paymentStatus: 'paid',
        paymentReference: body.reference,
        shippingAddress: shippingAddr,
        billingAddress: billingAddr,
        createdAt: new Date(paymentData.paid_at || Date.now()),
        updatedAt: new Date(),
      };
    }

    return {
      success: true,
      message: 'Payment verified successfully',
      order: savedOrder,
    };
  });
