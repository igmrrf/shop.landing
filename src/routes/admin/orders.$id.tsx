import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import OrderStatusBadge from '@/components/ui/OrderStatusBadge';
import OrderStatusUpdate from '@/components/ui/OrderStatusUpdate';
import { Skeleton } from '@/components/ui/Skeleton';
import { fetchOrderByIdServer, updateOrderServer } from '@/server/orders';

export const Route = createFileRoute('/admin/orders/$id')({
  loader: async ({ params, context }) => {
    const order = await context.queryClient.ensureQueryData({
      queryKey: ['admin-order', params.id],
      queryFn: () => fetchOrderByIdServer({ data: params.id }),
    });

    if (!order) {
      throw notFound();
    }

    return { order };
  },
  component: AdminOrderDetailPage,
});

function AdminOrderDetailPage() {
  const { id: orderId } = Route.useParams();
  const loaderData = Route.useLoaderData();
  const queryClient = useQueryClient();

  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin-order', orderId],
    queryFn: () => fetchOrderByIdServer({ data: orderId }),
    initialData: loaderData?.order,
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Record<string, unknown> }) => {
      return await updateOrderServer({ data: { id, updates } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
  });

  const handleStatusUpdate = async (targetOrderId: string, updates: Record<string, unknown>) => {
    await updateOrderMutation.mutateAsync({ id: targetOrderId, updates });
  };

  const handleOrderAction = async (action: 'ship' | 'cancel' | 'refund') => {
    if (!order) return;

    const confirmationMessages = {
      ship: 'Are you sure you want to mark this order as shipped?',
      cancel: 'Are you sure you want to cancel this order?',
      refund: 'Are you sure you want to process a refund for this order?',
    };

    if (!confirm(confirmationMessages[action])) return;

    const updates: Record<string, unknown> = {};
    if (action === 'ship') {
      updates.status = 'shipped';
    } else if (action === 'cancel') {
      updates.status = 'cancelled';
    } else if (action === 'refund') {
      updates.paymentStatus = 'refunded';
    }

    await handleStatusUpdate(order.orderNumber, updates);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(amount);
  };

  const formatDate = (dateValue: Date | string) => {
    return new Date(dateValue).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading && !order) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-48" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-32" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <h3 className="text-lg font-medium">Error Loading Order</h3>
          <p className="text-sm text-gray-600 mt-2">
            {error instanceof Error ? error.message : 'Failed to load order'}
          </p>
        </div>
        <div className="space-x-4">
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            type="button"
          >
            Try Again
          </button>
          <Link
            to="/admin/orders"
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Order {order.orderNumber}</h1>
            <OrderStatusBadge
              status={order.status}
              paymentStatus={order.paymentStatus}
              showPaymentStatus={true}
              size="lg"
            />
          </div>
          <p className="text-gray-600 mt-1">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/orders"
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
            Back to Orders
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.id || item.productId}
                  className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex-shrink-0">
                    <img
                      src={
                        item.product.images[0] || 'https://picsum.photos/800/800?random=fallback'
                      }
                      alt={item.product.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.product.name}</h3>
                    <p className="text-sm text-gray-600">
                      {item.product.brand} • {item.product.condition}
                    </p>
                    <p className="text-sm text-gray-600">
                      Quantity: {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(item.totalPrice)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900">{formatCurrency(order.subtotal)}</span>
                </div>
                {order.tax > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="text-gray-900">{formatCurrency(order.tax)}</span>
                  </div>
                )}
                {order.shipping > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="text-gray-900">{formatCurrency(order.shipping)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-medium pt-2 border-t border-gray-200">
                  <span className="text-gray-900">Total</span>
                  <span className="text-gray-900">{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Customer Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Shipping Address</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p className="font-medium text-gray-900">
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                  </p>
                  <p>{order.shippingAddress.street}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  <p className="pt-2">
                    <span className="font-medium">Email:</span> {order.shippingAddress.email}
                  </p>
                  <p>
                    <span className="font-medium">Phone:</span> {order.shippingAddress.phone}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-3">Billing Address</h3>
                {order.billingAddress ? (
                  <div className="text-sm text-gray-600 space-y-1">
                    <p className="font-medium text-gray-900">
                      {order.billingAddress.firstName} {order.billingAddress.lastName}
                    </p>
                    <p>{order.billingAddress.street}</p>
                    <p>
                      {order.billingAddress.city}, {order.billingAddress.state}{' '}
                      {order.billingAddress.postalCode}
                    </p>
                    <p>{order.billingAddress.country}</p>
                    <p className="pt-2">
                      <span className="font-medium">Email:</span> {order.billingAddress.email}
                    </p>
                    <p>
                      <span className="font-medium">Phone:</span> {order.billingAddress.phone}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">Same as shipping address</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              {order.status === 'processing' && order.paymentStatus === 'paid' && (
                <button
                  onClick={() => handleOrderAction('ship')}
                  disabled={updateOrderMutation.isPending}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                  type="button"
                >
                  Mark as Shipped
                </button>
              )}

              {order.status !== 'cancelled' && order.status !== 'delivered' && (
                <button
                  onClick={() => handleOrderAction('cancel')}
                  disabled={updateOrderMutation.isPending}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                  type="button"
                >
                  Cancel Order
                </button>
              )}

              {order.paymentStatus === 'paid' && (
                <button
                  onClick={() => handleOrderAction('refund')}
                  disabled={updateOrderMutation.isPending}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                  type="button"
                >
                  Process Refund
                </button>
              )}
            </div>
          </div>

          <OrderStatusUpdate
            orderId={order.orderNumber}
            currentStatus={order.status}
            currentPaymentStatus={order.paymentStatus}
            onStatusUpdate={handleStatusUpdate}
            disabled={updateOrderMutation.isPending}
          />
        </div>
      </div>
    </div>
  );
}
