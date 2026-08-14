import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getOrderByIdFromDb, getOrdersFromDb, updateOrderInDb } from '@/lib/data';

export const fetchOrdersFilterSchema = z.object({
  page: z.number().int().positive().optional().default(1),
  limit: z.number().int().positive().optional().default(10),
  search: z.string().optional().default(''),
  status: z.string().optional().default(''),
  paymentStatus: z.string().optional().default(''),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  dateFrom: z.string().nullable().optional(),
  dateTo: z.string().nullable().optional(),
});

export type FetchOrdersFilter = z.infer<typeof fetchOrdersFilterSchema>;

export const fetchOrdersServer = createServerFn({ method: 'GET' })
  .validator((filters?: z.input<typeof fetchOrdersFilterSchema>) =>
    fetchOrdersFilterSchema.parse(filters ?? {}),
  )
  .handler(async ({ data: filters }) => {
    try {
      return await getOrdersFromDb(filters);
    } catch (error) {
      console.error('Error in fetchOrdersServer:', error);
      return {
        success: false,
        orders: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalOrders: 0,
          limit: filters.limit ?? 10,
          hasNextPage: false,
          hasPrevPage: false,
        },
        summary: {
          totalOrders: 0,
          totalRevenue: 0,
          statusCounts: {
            pending: 0,
            processing: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0,
          },
          paymentStatusCounts: {
            pending: 0,
            paid: 0,
            failed: 0,
            refunded: 0,
          },
        },
        filters,
      };
    }
  });

const orderIdSchema = z.string().min(1, 'Order identifier is required');

export const fetchOrderByIdServer = createServerFn({ method: 'GET' })
  .validator((orderIdOrNumber: string) => orderIdSchema.parse(orderIdOrNumber))
  .handler(async ({ data: orderIdOrNumber }) => {
    const order = await getOrderByIdFromDb(orderIdOrNumber);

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

const updateOrderSchema = z.object({
  id: z.string().min(1),
  updates: z.record(z.string(), z.unknown()),
});

export const updateOrderServer = createServerFn({ method: 'POST' })
  .validator((payload: { id: string; updates: Record<string, unknown> }) =>
    updateOrderSchema.parse(payload),
  )
  .handler(async ({ data }) => {
    const updated = await updateOrderInDb(data.id, data.updates);

    if (!updated) {
      throw new Error('Order not found or update failed');
    }

    return { success: true, order: updated };
  });
