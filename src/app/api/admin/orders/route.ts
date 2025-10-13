import { NextRequest, NextResponse } from 'next/server';
import { Order } from '@/lib/types';

// Admin orders list with pagination, search, and filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const paymentStatus = searchParams.get('paymentStatus') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');

    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      return NextResponse.json(
        { success: false, message: 'Invalid pagination parameters' },
        { status: 400 }
      );
    }

    // Validate sort parameters
    const allowedSortFields = ['createdAt', 'updatedAt', 'total', 'orderNumber', 'customerEmail'];
    if (!allowedSortFields.includes(sortBy)) {
      return NextResponse.json(
        { success: false, message: `Invalid sort field. Allowed: ${allowedSortFields.join(', ')}` },
        { status: 400 }
      );
    }

    if (!['asc', 'desc'].includes(sortOrder)) {
      return NextResponse.json(
        { success: false, message: 'Sort order must be "asc" or "desc"' },
        { status: 400 }
      );
    }

    // In a real application, you would query the database with these parameters
    // For now, we'll create mock data
    
    // Generate mock orders
    const mockOrders: Order[] = Array.from({ length: 25 }, (_, index) => {
      const orderNumber = `ORD_${Date.now() - index * 3600000}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const statuses: Order['status'][] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      const paymentStatuses: Order['paymentStatus'][] = ['pending', 'paid', 'failed', 'refunded'];
      
      return {
        id: orderNumber,
        orderNumber,
        customerId: `CUST_${index + 1}`,
        customerEmail: `customer${index + 1}@example.com`,
        items: [
          {
            id: `item_${index + 1}`,
            productId: `product_${index + 1}`,
            product: {
              id: `product_${index + 1}`,
              name: `Product ${index + 1}`,
              brand: ['Apple', 'Samsung', 'Google', 'LG'][index % 4] as 'Apple' | 'Samsung' | 'Google' | 'LG',
              category: ['mobile', 'desktop', 'monitor'][index % 3] as 'mobile' | 'desktop' | 'monitor',
              condition: index % 2 === 0 ? 'new' : 'used',
              price: 100000 + (index * 50000),
              images: ['/placeholder-product.jpg'],
              specifications: {},
              description: `Description for product ${index + 1}`,
              inStock: true
            },
            quantity: 1,
            unitPrice: 100000 + (index * 50000),
            totalPrice: 100000 + (index * 50000)
          }
        ],
        subtotal: 100000 + (index * 50000),
        tax: 0,
        shipping: 0,
        total: 100000 + (index * 50000),
        currency: 'NGN',
        status: statuses[index % statuses.length],
        paymentStatus: paymentStatuses[index % paymentStatuses.length],
        paymentReference: `PAY_${orderNumber}`,
        shippingAddress: {
          firstName: `Customer${index + 1}`,
          lastName: 'Doe',
          email: `customer${index + 1}@example.com`,
          phone: `0801234567${index % 10}`,
          street: `${index + 1} Main Street`,
          city: 'Lagos',
          state: 'Lagos',
          postalCode: '100001',
          country: 'Nigeria'
        },
        billingAddress: {
          firstName: `Customer${index + 1}`,
          lastName: 'Doe',
          email: `customer${index + 1}@example.com`,
          phone: `0801234567${index % 10}`,
          street: `${index + 1} Main Street`,
          city: 'Lagos',
          state: 'Lagos',
          postalCode: '100001',
          country: 'Nigeria'
        },
        createdAt: new Date(Date.now() - index * 3600000), // Spread orders over time
        updatedAt: new Date(Date.now() - index * 1800000)
      };
    });

    // Apply filters
    let filteredOrders = mockOrders;

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filteredOrders = filteredOrders.filter(order =>
        order.orderNumber.toLowerCase().includes(searchLower) ||
        order.customerEmail.toLowerCase().includes(searchLower) ||
        order.shippingAddress.firstName.toLowerCase().includes(searchLower) ||
        order.shippingAddress.lastName.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (status) {
      filteredOrders = filteredOrders.filter(order => order.status === status);
    }

    // Payment status filter
    if (paymentStatus) {
      filteredOrders = filteredOrders.filter(order => order.paymentStatus === paymentStatus);
    }

    // Date range filter
    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      filteredOrders = filteredOrders.filter(order => order.createdAt >= fromDate);
    }

    if (dateTo) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999); // End of day
      filteredOrders = filteredOrders.filter(order => order.createdAt <= toDate);
    }

    // Sort orders
    filteredOrders.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Order];
      let bValue: any = b[sortBy as keyof Order];

      // Handle date sorting
      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      // Handle string sorting
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1;
      } else {
        return aValue > bValue ? 1 : -1;
      }
    });

    // Calculate pagination
    const totalOrders = filteredOrders.length;
    const totalPages = Math.ceil(totalOrders / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

    // Calculate summary statistics
    const summary = {
      totalOrders,
      totalRevenue: filteredOrders.reduce((sum, order) => sum + order.total, 0),
      statusCounts: {
        pending: filteredOrders.filter(o => o.status === 'pending').length,
        processing: filteredOrders.filter(o => o.status === 'processing').length,
        shipped: filteredOrders.filter(o => o.status === 'shipped').length,
        delivered: filteredOrders.filter(o => o.status === 'delivered').length,
        cancelled: filteredOrders.filter(o => o.status === 'cancelled').length
      },
      paymentStatusCounts: {
        pending: filteredOrders.filter(o => o.paymentStatus === 'pending').length,
        paid: filteredOrders.filter(o => o.paymentStatus === 'paid').length,
        failed: filteredOrders.filter(o => o.paymentStatus === 'failed').length,
        refunded: filteredOrders.filter(o => o.paymentStatus === 'refunded').length
      }
    };

    return NextResponse.json({
      success: true,
      orders: paginatedOrders,
      pagination: {
        currentPage: page,
        totalPages,
        totalOrders,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      summary,
      filters: {
        search,
        status,
        paymentStatus,
        dateFrom,
        dateTo,
        sortBy,
        sortOrder
      }
    });

  } catch (error) {
    console.error('Error fetching admin orders:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}