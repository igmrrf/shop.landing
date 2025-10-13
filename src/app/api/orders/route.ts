import { NextRequest, NextResponse } from 'next/server';
import { Order, OrderItem, Address } from '@/lib/types';

// Validation helper functions
function validateAddress(address: Address): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!address.firstName?.trim()) errors.push('First name is required');
  if (!address.lastName?.trim()) errors.push('Last name is required');
  if (!address.email?.trim()) errors.push('Email is required');
  if (!address.phone?.trim()) errors.push('Phone is required');
  if (!address.street?.trim()) errors.push('Street address is required');
  if (!address.city?.trim()) errors.push('City is required');
  if (!address.state?.trim()) errors.push('State is required');
  if (!address.postalCode?.trim()) errors.push('Postal code is required');
  if (!address.country?.trim()) errors.push('Country is required');
  
  // Email validation
  if (address.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email)) {
    errors.push('Invalid email format');
  }
  
  return { isValid: errors.length === 0, errors };
}

function validateOrderItems(items: OrderItem[]): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!items || items.length === 0) {
    errors.push('Order must contain at least one item');
    return { isValid: false, errors };
  }
  
  items.forEach((item, index) => {
    if (!item.productId?.trim()) errors.push(`Item ${index + 1}: Product ID is required`);
    if (!item.product?.name?.trim()) errors.push(`Item ${index + 1}: Product name is required`);
    if (!item.quantity || item.quantity <= 0) errors.push(`Item ${index + 1}: Quantity must be greater than 0`);
    if (!item.unitPrice || item.unitPrice <= 0) errors.push(`Item ${index + 1}: Unit price must be greater than 0`);
    if (item.totalPrice !== item.unitPrice * item.quantity) {
      errors.push(`Item ${index + 1}: Total price calculation is incorrect`);
    }
  });
  
  return { isValid: errors.length === 0, errors };
}

// Create a new order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['customerEmail', 'items', 'shippingAddress', 'total'];
    const missingFields = requiredFields.filter(field => !body[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          message: `Missing required fields: ${missingFields.join(', ')}` 
        },
        { status: 400 }
      );
    }

    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.customerEmail)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate shipping address
    const shippingValidation = validateAddress(body.shippingAddress);
    if (!shippingValidation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid shipping address', 
          errors: shippingValidation.errors 
        },
        { status: 400 }
      );
    }

    // Validate billing address if provided
    const billingAddress = body.billingAddress || body.shippingAddress;
    const billingValidation = validateAddress(billingAddress);
    if (!billingValidation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid billing address', 
          errors: billingValidation.errors 
        },
        { status: 400 }
      );
    }

    // Validate order items
    const itemsValidation = validateOrderItems(body.items);
    if (!itemsValidation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid order items', 
          errors: itemsValidation.errors 
        },
        { status: 400 }
      );
    }

    // Calculate totals and validate
    const calculatedSubtotal = body.items.reduce((sum: number, item: OrderItem) => sum + item.totalPrice, 0);
    const tax = body.tax || 0;
    const shipping = body.shipping || 0;
    const calculatedTotal = calculatedSubtotal + tax + shipping;
    
    if (Math.abs(calculatedTotal - body.total) > 0.01) {
      return NextResponse.json(
        { success: false, message: 'Order total calculation is incorrect' },
        { status: 400 }
      );
    }

    // Generate order number if not provided
    const orderNumber = body.orderNumber || `ORD_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Create order object
    const order: Order = {
      id: orderNumber, // Using order number as ID for now
      orderNumber,
      customerId: body.customerId,
      customerEmail: body.customerEmail,
      items: body.items,
      subtotal: calculatedSubtotal,
      tax,
      shipping,
      total: calculatedTotal,
      currency: body.currency || 'NGN',
      status: body.status || 'pending',
      paymentStatus: body.paymentStatus || 'pending',
      paymentReference: body.paymentReference,
      shippingAddress: body.shippingAddress,
      billingAddress: billingAddress,
      notes: body.notes,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // In a real application, you would save the order to a database here
    // For now, we'll just return the created order
    
    // TODO: Save order to database
    // const savedOrder = await saveOrderToDatabase(order);
    
    // TODO: Send order confirmation email
    // await sendOrderConfirmationEmail(order);
    
    // TODO: Update inventory
    // await updateProductInventory(order.items);
    
    // TODO: Log order creation for analytics
    // await logOrderCreation(order);

    return NextResponse.json({
      success: true,
      message: 'Order created successfully',
      order
    }, { status: 201 });

  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create order' },
      { status: 500 }
    );
  }
}

// This is a mock implementation. In a real application, you would fetch from a database.
// For now, we'll create a mock order based on the reference parameter.
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get('reference');
    
    if (!reference) {
      return NextResponse.json(
        { success: false, message: 'Order reference is required' },
        { status: 400 }
      );
    }

    // In a real application, you would fetch the order from your database
    // For now, we'll create a mock order for demonstration
    const mockOrder: Order = {
      id: reference,
      orderNumber: reference,
      customerEmail: 'customer@example.com',
      items: [
        {
          id: '1',
          productId: 'mock-product-1',
          product: {
            id: 'mock-product-1',
            name: 'iPhone 14 Pro',
            brand: 'Apple',
            category: 'mobile',
            condition: 'new',
            price: 450000,
            images: ['/placeholder-product.jpg'],
            specifications: {},
            description: 'Latest iPhone model',
            inStock: true
          },
          quantity: 1,
          unitPrice: 450000,
          totalPrice: 450000
        }
      ],
      subtotal: 450000,
      tax: 0,
      shipping: 0,
      total: 450000,
      currency: 'NGN',
      status: 'processing',
      paymentStatus: 'paid',
      paymentReference: reference,
      shippingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'customer@example.com',
        phone: '08012345678',
        street: '123 Main Street',
        city: 'Lagos',
        state: 'Lagos',
        postalCode: '100001',
        country: 'Nigeria'
      },
      billingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'customer@example.com',
        phone: '08012345678',
        street: '123 Main Street',
        city: 'Lagos',
        state: 'Lagos',
        postalCode: '100001',
        country: 'Nigeria'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return NextResponse.json({
      success: true,
      order: mockOrder
    });

  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}