import { NextRequest, NextResponse } from 'next/server';
import { verifyPayment } from '@/lib/utils/paystack';
import { Address, Order, OrderItem } from '@/lib/types';

interface VerifyPaymentRequest {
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

export async function POST(request: NextRequest) {
  try {
    const body: VerifyPaymentRequest = await request.json();
    
    // Validate required fields
    if (!body.reference || !body.shippingAddress || !body.cartItems?.length) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify payment with Paystack
    const verificationResult = await verifyPayment(body.reference);
    
    if (!verificationResult.status) {
      return NextResponse.json(
        { success: false, message: 'Payment verification failed' },
        { status: 400 }
      );
    }

    const paymentData = verificationResult.data;
    
    // Check if payment was successful
    if (paymentData.status !== 'success') {
      return NextResponse.json(
        { 
          success: false, 
          message: `Payment ${paymentData.status}: ${paymentData.gateway_response}` 
        },
        { status: 400 }
      );
    }

    // Verify amount matches
    const paidAmount = paymentData.amount / 100; // Convert from kobo to naira
    if (Math.abs(paidAmount - body.totalAmount) > 0.01) {
      return NextResponse.json(
        { success: false, message: 'Payment amount mismatch' },
        { status: 400 }
      );
    }

    // Create order items
    const orderItems: OrderItem[] = body.cartItems.map(item => ({
      productId: item.productId,
      product: {
        ...item.product,
        brand: item.product.brand as 'Apple' | 'Samsung' | 'Google' | 'LG',
        category: (item.product.category || 'mobile') as 'mobile' | 'desktop' | 'monitor',
        condition: item.product.condition as 'new' | 'used',
        specifications: item.product.specifications || {},
        description: item.product.description || '',
        inStock: item.product.inStock !== undefined ? item.product.inStock : true
      },
      quantity: item.quantity,
      unitPrice: item.product.price,
      totalPrice: item.product.price * item.quantity
    }));

    // Calculate totals
    const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const tax = 0; // No tax for now
    const shipping = 0; // Free shipping for now
    const total = subtotal + tax + shipping;

    // Create order object
    const order: Order = {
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
      updatedAt: new Date()
    };

    // In a real application, you would save the order to a database here
    // For now, we'll just return success
    
    // TODO: Save order to database
    // await saveOrderToDatabase(order);
    
    // TODO: Send confirmation email
    // await sendOrderConfirmationEmail(order);
    
    // TODO: Update inventory
    // await updateProductInventory(orderItems);

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully',
      order: {
        ...order,
        id: body.reference // Use reference as temporary ID
      }
    });

  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { success: false, message: 'Payment verification failed' },
      { status: 500 }
    );
  }
}