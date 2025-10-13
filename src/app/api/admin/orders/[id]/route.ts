import { NextRequest, NextResponse } from 'next/server';
import { Order } from '@/lib/types';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// Get order by ID (admin view with full details)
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
    
    // TODO: Fetch order from database with admin-level details
    // const order = await getOrderByIdAdmin(id);
    
    // Mock order data with additional admin fields
    const mockOrder: Order & { 
      adminNotes?: string;
      fulfillmentDetails?: {
        trackingNumber?: string;
        carrier?: string;
        estimatedDelivery?: string;
        actualDelivery?: string;
      };
      paymentDetails?: {
        transactionId?: string;
        processingFee?: number;
        netAmount?: number;
      };
    } = {
      id,
      orderNumber: id,
      customerId: 'CUST_123',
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
              'Display': '6.1-inch Super Retina XDR',
              'Processor': 'A16 Bionic chip',
              'Camera': '48MP Main camera'
            },
            description: 'Latest iPhone model with advanced camera system and Dynamic Island',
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
        street: '123 Main Street, Apartment 4B',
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
        street: '123 Main Street, Apartment 4B',
        city: 'Lagos',
        state: 'Lagos',
        postalCode: '100001',
        country: 'Nigeria'
      },
      notes: 'Customer requested expedited shipping',
      adminNotes: 'VIP customer - priority handling',
      fulfillmentDetails: {
        trackingNumber: 'TRK123456789',
        carrier: 'DHL Express',
        estimatedDelivery: '2024-01-15',
      },
      paymentDetails: {
        transactionId: 'TXN_789012345',
        processingFee: 13500, // 3% processing fee
        netAmount: 436500
      },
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
    console.error('Error fetching admin order:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

// Update order status and details (admin only)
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

    // Validate allowed updates for admin
    const allowedUpdates = [
      'status', 
      'paymentStatus', 
      'notes', 
      'adminNotes',
      'fulfillmentDetails',
      'shippingAddress',
      'billingAddress'
    ];
    
    const updates = Object.keys(body);
    const invalidUpdates = updates.filter(update => !allowedUpdates.includes(update));
    
    if (invalidUpdates.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          message: `Invalid updates: ${invalidUpdates.join(', ')}. Allowed: ${allowedUpdates.join(', ')}` 
        },
        { status: 400 }
      );
    }

    // Validate status values
    if (body.status) {
      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { 
            success: false, 
            message: `Invalid status. Valid statuses: ${validStatuses.join(', ')}` 
          },
          { status: 400 }
        );
      }
    }

    if (body.paymentStatus) {
      const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];
      if (!validPaymentStatuses.includes(body.paymentStatus)) {
        return NextResponse.json(
          { 
            success: false, 
            message: `Invalid payment status. Valid statuses: ${validPaymentStatuses.join(', ')}` 
          },
          { status: 400 }
        );
      }
    }

    // Validate fulfillment details if provided
    if (body.fulfillmentDetails) {
      const fulfillment = body.fulfillmentDetails;
      if (fulfillment.trackingNumber && typeof fulfillment.trackingNumber !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Tracking number must be a string' },
          { status: 400 }
        );
      }
      if (fulfillment.carrier && typeof fulfillment.carrier !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Carrier must be a string' },
          { status: 400 }
        );
      }
    }

    // In a real application, you would:
    // 1. Verify admin authentication and permissions
    // 2. Fetch the current order from database
    // 3. Validate business rules (e.g., can't ship cancelled orders)
    // 4. Update the order in the database
    // 5. Send notifications if status changed
    // 6. Log the admin action for audit trail
    
    // TODO: Implement order update with business logic
    // const currentOrder = await getOrderById(id);
    // const updatedOrder = await updateOrderAdmin(id, body, adminUserId);
    
    // Mock response with updated fields
    const updatedOrder = {
      id,
      orderNumber: id,
      ...body,
      updatedAt: new Date(),
      updatedBy: 'admin@example.com' // In real app, get from auth context
    };

    // Mock notification logic
    const notifications = [];
    if (body.status === 'shipped' && body.fulfillmentDetails?.trackingNumber) {
      notifications.push('Shipping notification sent to customer');
    }
    if (body.status === 'delivered') {
      notifications.push('Delivery confirmation sent to customer');
    }
    if (body.paymentStatus === 'refunded') {
      notifications.push('Refund notification sent to customer');
    }

    return NextResponse.json({
      success: true,
      message: 'Order updated successfully',
      order: updatedOrder,
      notifications
    });

  } catch (error) {
    console.error('Error updating admin order:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update order' },
      { status: 500 }
    );
  }
}

// Delete/Cancel order (admin only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Order ID is required' },
        { status: 400 }
      );
    }

    // In a real application, you would:
    // 1. Verify admin authentication and permissions
    // 2. Check if order can be cancelled (not shipped/delivered)
    // 3. Process refund if payment was made
    // 4. Update inventory
    // 5. Send cancellation notification
    // 6. Log the admin action
    
    // TODO: Implement order cancellation logic
    // const order = await getOrderById(id);
    // await cancelOrderAdmin(id, adminUserId, reason);
    
    return NextResponse.json({
      success: true,
      message: 'Order cancelled successfully',
      orderId: id,
      cancelledAt: new Date()
    });

  } catch (error) {
    console.error('Error cancelling order:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to cancel order' },
      { status: 500 }
    );
  }
}