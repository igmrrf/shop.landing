import { createServerFn } from '@tanstack/start-client-core';
import type { Order } from '@/lib/types';

// In-memory or database order mock storage
const mockOrders: Order[] = Array.from({ length: 25 }, (_, index) => {
  const orderNumber = `ORD_${Date.now() - index * 3600000}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  const statuses: Order['status'][] = [
    'pending',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ];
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
          brand: (['Apple', 'Samsung', 'Google', 'LG'][index % 4] ?? 'Apple') as
            | 'Apple'
            | 'Samsung'
            | 'Google'
            | 'LG',
          category: (['mobile', 'desktop', 'monitor'][index % 3] ?? 'mobile') as
            | 'mobile'
            | 'desktop'
            | 'monitor',
          condition: index % 2 === 0 ? 'new' : 'used',
          price: 100000 + index * 50000,
          images: ['/placeholder-product.jpg'],
          specifications: {},
          description: `Description for product ${index + 1}`,
          inStock: true,
        },
        quantity: 1,
        unitPrice: 100000 + index * 50000,
        totalPrice: 100000 + index * 50000,
      },
    ],
    subtotal: 100000 + index * 50000,
    tax: 0,
    shipping: 0,
    total: 100000 + index * 50000,
    currency: 'NGN',
    status: statuses[index % statuses.length] as Order['status'],
    paymentStatus: paymentStatuses[index % paymentStatuses.length] as Order['paymentStatus'],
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
      country: 'Nigeria',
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
      country: 'Nigeria',
    },
    createdAt: new Date(Date.now() - index * 3600000),
    updatedAt: new Date(Date.now() - index * 1800000),
  };
});

export interface FetchOrdersFilter {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  paymentStatus?: string;
  sortBy?: string;
  sortOrder?: string;
  dateFrom?: string | null;
  dateTo?: string | null;
}

export const fetchOrdersServer = createServerFn({ method: 'GET' })
  .validator((filters?: FetchOrdersFilter) => filters)
  .handler(async ({ data: filters = {} }) => {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const search = filters.search ?? '';
    const status = filters.status ?? '';
    const paymentStatus = filters.paymentStatus ?? '';
    const sortBy = filters.sortBy ?? 'createdAt';
    const sortOrder = filters.sortOrder ?? 'desc';
    const dateFrom = filters.dateFrom;
    const dateTo = filters.dateTo;

    let filteredOrders = [...mockOrders];

    if (search) {
      const searchLower = search.toLowerCase();
      filteredOrders = filteredOrders.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(searchLower) ||
          order.customerEmail.toLowerCase().includes(searchLower) ||
          order.shippingAddress.firstName.toLowerCase().includes(searchLower) ||
          order.shippingAddress.lastName.toLowerCase().includes(searchLower),
      );
    }

    if (status) {
      filteredOrders = filteredOrders.filter((order) => order.status === status);
    }

    if (paymentStatus) {
      filteredOrders = filteredOrders.filter((order) => order.paymentStatus === paymentStatus);
    }

    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      filteredOrders = filteredOrders.filter((order) => new Date(order.createdAt) >= fromDate);
    }

    if (dateTo) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);
      filteredOrders = filteredOrders.filter((order) => new Date(order.createdAt) <= toDate);
    }

    filteredOrders.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Order];
      let bValue: any = b[sortBy as keyof Order];

      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1;
      }
      return aValue > bValue ? 1 : -1;
    });

    const totalOrders = filteredOrders.length;
    const totalPages = Math.ceil(totalOrders / limit);
    const startIndex = (page - 1) * limit;
    const paginatedOrders = filteredOrders.slice(startIndex, startIndex + limit);

    const summary = {
      totalOrders,
      totalRevenue: filteredOrders.reduce((sum, order) => sum + order.total, 0),
      statusCounts: {
        pending: filteredOrders.filter((o) => o.status === 'pending').length,
        processing: filteredOrders.filter((o) => o.status === 'processing').length,
        shipped: filteredOrders.filter((o) => o.status === 'shipped').length,
        delivered: filteredOrders.filter((o) => o.status === 'delivered').length,
        cancelled: filteredOrders.filter((o) => o.status === 'cancelled').length,
      },
      paymentStatusCounts: {
        pending: filteredOrders.filter((o) => o.paymentStatus === 'pending').length,
        paid: filteredOrders.filter((o) => o.paymentStatus === 'paid').length,
        failed: filteredOrders.filter((o) => o.paymentStatus === 'failed').length,
        refunded: filteredOrders.filter((o) => o.paymentStatus === 'refunded').length,
      },
    };

    return {
      success: true,
      orders: paginatedOrders,
      pagination: {
        currentPage: page,
        totalPages,
        totalOrders,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      summary,
      filters: {
        search,
        status,
        paymentStatus,
        dateFrom: dateFrom ?? null,
        dateTo: dateTo ?? null,
        sortBy,
        sortOrder,
      },
    };
  });

export const fetchOrderByIdServer = createServerFn({ method: 'GET' })
  .validator((orderIdOrNumber: string) => orderIdOrNumber)
  .handler(async ({ data: orderIdOrNumber }) => {
    const order = mockOrders.find(
      (o) =>
        o.id === orderIdOrNumber ||
        o.orderNumber === orderIdOrNumber ||
        o.paymentReference === orderIdOrNumber,
    );

    if (!order) {
      return null;
    }

    return {
      ...order,
      fulfillmentDetails: {
        carrier: 'GIG Logistics',
        trackingNumber: `GIG-${order.orderNumber}`,
        estimatedDelivery: new Date(Date.now() + 3 * 86400000).toISOString(),
      },
      paymentDetails: {
        transactionId: `TXN_${order.orderNumber}`,
        processingFee: 100,
        netAmount: order.total - 100,
      },
    };
  });

export const updateOrderServer = createServerFn({ method: 'POST' })
  .validator((payload: { id: string; updates: Record<string, unknown> }) => payload)
  .handler(async ({ data }) => {
    const orderIndex = mockOrders.findIndex((o) => o.id === data.id || o.orderNumber === data.id);

    if (orderIndex === -1) {
      throw new Error('Order not found');
    }

    const existing = mockOrders[orderIndex];
    if (!existing) {
      throw new Error('Order not found');
    }

    const updated = {
      ...existing,
      ...data.updates,
      updatedAt: new Date(),
    };

    mockOrders[orderIndex] = updated as Order;
    return { success: true, order: updated };
  });
