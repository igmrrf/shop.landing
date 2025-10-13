import { NextRequest, NextResponse } from 'next/server';
import { initializePayment, generatePaymentReference } from '@/lib/utils/paystack';
import { Address, OrderItem } from '@/lib/types';

interface InitializeCheckoutRequest {
  email: string;
  amount: number;
  shippingAddress: Address;
  billingAddress?: Address;
  cartItems: Array<{
    productId: string;
    product: {
      id: string;
      name: string;
      brand: string;
      price: number;
    };
    quantity: number;
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const body: InitializeCheckoutRequest = await request.json();
    
    // Validate required fields
    if (!body.email || !body.amount || !body.shippingAddress || !body.cartItems?.length) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate amount
    if (body.amount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid amount' },
        { status: 400 }
      );
    }

    // Generate payment reference
    const reference = generatePaymentReference('ORDER');

    // Prepare metadata
    const metadata = {
      orderId: reference,
      customerName: `${body.shippingAddress.firstName} ${body.shippingAddress.lastName}`,
      customerPhone: body.shippingAddress.phone,
      customerEmail: body.email,
      shippingAddress: body.shippingAddress,
      billingAddress: body.billingAddress || body.shippingAddress,
      items: body.cartItems.map(item => ({
        productId: item.productId,
        productName: item.product.name,
        productBrand: item.product.brand,
        quantity: item.quantity,
        unitPrice: item.product.price,
        totalPrice: item.product.price * item.quantity
      })),
      totalAmount: body.amount,
      currency: 'NGN'
    };

    // Initialize payment with Paystack
    const paymentResult = await initializePayment({
      email: body.email,
      amount: body.amount,
      reference,
      currency: 'NGN',
      metadata,
      callback_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?reference=${reference}`
    });

    if (!paymentResult.status) {
      return NextResponse.json(
        { success: false, message: paymentResult.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        reference,
        authorization_url: paymentResult.data?.authorization_url,
        access_code: paymentResult.data?.access_code
      }
    });

  } catch (error) {
    console.error('Checkout initialization error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}