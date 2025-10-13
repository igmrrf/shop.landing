import { NextRequest, NextResponse } from 'next/server';
import { Order } from '@/lib/types';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// Get order by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Order ID is required' },
        { status: 400 }
      );
    }

    // In a real application, you would fetch the order from your database
    // For now, we'll create a mock order for demonstration
    
    // TODO: Fetch order from database
    // const order = await getOrderById(id);
    
    // Mock order data
    const mockOrder: Order = {
      id,
      orderNumber: id,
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
            specifications: {
              'Storage': '128GB',
              'Color': 'Deep Purple',
              'Display': '6.1-inch Super Retina XDR'
            },
            description: 'Latest iPhone model with advanced camera system',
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
      paymentReference: `PAY_${id}`,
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
      notes: 'Please handle with care',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      updatedAt: new Date()
    };

    // Check if order exists (in a real app, this would be a database check)
    if (!id.startsWith('ORD_') && !id.startsWith('PAY_')) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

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

// Update order (for customer updates like cancellation)
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Order ID is required' },
        { status: 400 }
      );
    }

    // Validate allowed updates for customers
    const allowedUpdates = ['notes'];
    const updates = Object.keys(body);
    const invalidUpdates = updates.filter(update => !allowedUpdates.includes(update));
    
    if (invalidUpdates.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          message: `Invalid updates: ${invalidUpdates.join(', ')}. Customers can only update: ${allowedUpdates.join(', ')}` 
        },
        { status: 400 }
      );
    }

    // In a real application, you would:
    // 1. Verify the order belongs to the authenticated customer
    // 2. Check if the order can be updated (e.g., not shipped yet)
    // 3. Update the order in the database
    
    // TODO: Implement order update
    // const updatedOrder = await updateOrder(id, body);
    
    // Mock response
    const updatedOrder = {
      id,
      orderNumber: id,
      notes: body.notes,
      updatedAt: new Date()
    };

    return NextResponse.json({
      success: true,
      message: 'Order updated successfully',
      order: updatedOrder
    });

  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update order' },
      { status: 500 }
    );
  }
}