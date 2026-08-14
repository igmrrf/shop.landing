import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { createTableHook } from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { z } from 'zod';
import OrderStatusBadge from '@/components/ui/OrderStatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Order } from '@/lib/types';
import { fetchOrdersServer } from '@/server/orders';

const ordersSearchSchema = z.object({
  page: z.number().optional().catch(1),
  limit: z.number().optional().catch(10),
  search: z.string().optional().catch(''),
  status: z.string().optional().catch(''),
  paymentStatus: z.string().optional().catch(''),
  sortBy: z.string().optional().catch('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().catch('desc'),
  dateFrom: z.string().optional().catch(''),
  dateTo: z.string().optional().catch(''),
});

export const Route = createFileRoute('/admin/orders/')({
  validateSearch: (search) => ordersSearchSchema.parse(search),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps, context }) => {
    return await context.queryClient.ensureQueryData({
      queryKey: ['admin-orders', deps],
      queryFn: () => fetchOrdersServer({ data: deps }),
    });
  },
  component: AdminOrdersPage,
});

const { useAppTable, createAppColumnHelper } = createTableHook({
  features: {},
});
const columnHelper = createAppColumnHelper<Order>();

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
  }).format(amount);
}

function formatDate(dateValue: Date | string) {
  return new Date(dateValue).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function AdminOrdersPage() {
  const searchParams = Route.useSearch();
  const [filters, setFilters] = useState<{
    search: string;
    status: string;
    paymentStatus: string;
    dateFrom: string;
    dateTo: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    page: number;
    limit: number;
  }>({
    search: searchParams.search ?? '',
    status: searchParams.status ?? '',
    paymentStatus: searchParams.paymentStatus ?? '',
    dateFrom: searchParams.dateFrom ?? '',
    dateTo: searchParams.dateTo ?? '',
    sortBy: searchParams.sortBy ?? 'createdAt',
    sortOrder: (searchParams.sortOrder === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc',
    page: searchParams.page ?? 1,
    limit: searchParams.limit ?? 10,
  });

  const {
    data: ordersData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin-orders', filters],
    queryFn: () => fetchOrdersServer({ data: filters }),
  });

  const orders = useMemo(() => ordersData?.orders ?? [], [ordersData?.orders]);

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('orderNumber', {
          header: 'Order',
          cell: (info) => {
            const order = info.row.original;
            return (
              <div>
                <div className="text-sm font-medium text-gray-900">{order.orderNumber}</div>
                <div className="text-sm text-gray-500">
                  {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                </div>
              </div>
            );
          },
        }),
        columnHelper.accessor('customerEmail', {
          header: 'Customer',
          cell: (info) => {
            const order = info.row.original;
            return (
              <div>
                <div className="text-sm font-medium text-gray-900">
                  {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                </div>
                <div className="text-sm text-gray-500">{order.customerEmail}</div>
              </div>
            );
          },
        }),
        columnHelper.accessor('status', {
          header: 'Status',
          cell: (info) => {
            const order = info.row.original;
            return (
              <OrderStatusBadge
                status={order.status}
                paymentStatus={order.paymentStatus}
                showPaymentStatus={true}
              />
            );
          },
        }),
        columnHelper.accessor('total', {
          header: 'Total',
          cell: (info) => (
            <span className="text-sm font-medium text-gray-900">
              {formatCurrency(info.getValue())}
            </span>
          ),
        }),
        columnHelper.accessor('createdAt', {
          header: 'Date',
          cell: (info) => (
            <span className="text-sm text-gray-500">{formatDate(info.getValue())}</span>
          ),
        }),
        columnHelper.display({
          id: 'actions',
          header: 'Actions',
          cell: (info) => (
            <div className="text-right text-sm font-medium">
              <Link
                to="/admin/orders/$id"
                params={{ id: info.row.original.orderNumber }}
                className="text-primary hover:text-primary-dark transition-colors font-medium"
              >
                View Details
              </Link>
            </div>
          ),
        }),
      ]),
    [],
  );

  const table = useAppTable({
    data: orders,
    columns,
  });

  const handleFilterChange = (key: string, value: string | number) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page:
        key !== 'page'
          ? 1
          : typeof value === 'number'
            ? value
            : Number.parseInt(value.toString(), 10),
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      paymentStatus: '',
      dateFrom: '',
      dateTo: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
      limit: 10,
    });
  };

  if (isLoading && !ordersData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <h3 className="text-lg font-medium">Error Loading Orders</h3>
          <p className="text-sm text-gray-600 mt-2">
            {error instanceof Error ? error.message : 'Failed to fetch orders'}
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          type="button"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
          <p className="text-gray-600 mt-1">Manage and track customer orders</p>
        </div>
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to Admin
        </Link>
      </div>

      {ordersData?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Total Orders</p>
            <p className="text-2xl font-bold text-gray-900">{ordersData.summary.totalOrders}</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Total Revenue</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(ordersData.summary.totalRevenue)}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Pending Orders</p>
            <p className="text-2xl font-bold text-gray-900">
              {ordersData.summary.statusCounts.pending}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Shipped Orders</p>
            <p className="text-2xl font-bold text-gray-900">
              {ordersData.summary.statusCounts.shipped}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
              Search Orders
            </label>
            <input
              type="text"
              id="search"
              value={filters.search}
              onChange={(event) => handleFilterChange('search', event.target.value)}
              placeholder="Order number, email, name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
              Order Status
            </label>
            <select
              id="status"
              value={filters.status}
              onChange={(event) => handleFilterChange('status', event.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label htmlFor="paymentStatus" className="block text-sm font-medium text-gray-700 mb-2">
              Payment Status
            </label>
            <select
              id="paymentStatus"
              value={filters.paymentStatus}
              onChange={(event) => handleFilterChange('paymentStatus', event.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">All Payment Statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div>
            <label htmlFor="sortBy" className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              id="sortBy"
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(event) => {
                const [sortByField, sortOrderField] = event.target.value.split('-');
                if (sortByField && sortOrderField) {
                  handleFilterChange('sortBy', sortByField);
                  handleFilterChange('sortOrder', sortOrderField);
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="total-desc">Highest Value</option>
              <option value="total-asc">Lowest Value</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="dateFrom" className="text-sm font-medium text-gray-700">
              From:
            </label>
            <input
              type="date"
              id="dateFrom"
              value={filters.dateFrom}
              onChange={(event) => handleFilterChange('dateFrom', event.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="dateTo" className="text-sm font-medium text-gray-700">
              To:
            </label>
            <input
              type="date"
              id="dateTo"
              value={filters.dateTo}
              onChange={(event) => handleFilterChange('dateTo', event.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <button
            onClick={clearFilters}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors"
            type="button"
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Orders Found</h3>
            <p className="text-gray-600">No orders match your current filters.</p>
          </div>
        ) : (
          <table.AppTable>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <th
                          key={header.id}
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          <table.FlexRender header={header} />
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      {row.getAllCells().map((cell) => (
                        <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                          <table.FlexRender cell={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {ordersData?.pagination && ordersData.pagination.totalPages > 1 && (
              <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6 flex items-center justify-between">
                <p className="text-sm text-gray-700">
                  Showing page{' '}
                  <span className="font-medium">{ordersData.pagination.currentPage}</span> of{' '}
                  <span className="font-medium">{ordersData.pagination.totalPages}</span>
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleFilterChange('page', Math.max(1, filters.page - 1))}
                    disabled={!ordersData.pagination.hasPrevPage}
                    className="px-4 py-2 border rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    type="button"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() =>
                      handleFilterChange(
                        'page',
                        Math.min(ordersData.pagination.totalPages, filters.page + 1),
                      )
                    }
                    disabled={!ordersData.pagination.hasNextPage}
                    className="px-4 py-2 border rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    type="button"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </table.AppTable>
        )}
      </div>
    </div>
  );
}
