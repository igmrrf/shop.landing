import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { useGlobalState } from '@/lib/store/context';
import type { Order } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { fetchOrderByIdServer } from '@/server/orders';

const checkoutSuccessSearchSchema = z.object({
  reference: z.string().optional().catch(''),
});

export const Route = createFileRoute('/checkout/success')({
  validateSearch: (search) => checkoutSuccessSearchSchema.parse(search),
  loaderDeps: ({ search }) => search,
  head: () => ({
    meta: [
      { title: 'Order Confirmed | Premtech' },
      { name: 'description', content: 'Thank you for your purchase at Premtech.' },
    ],
  }),
  loader: async ({ deps, context }) => {
    if (!deps.reference) {
      return { order: null };
    }
    const order = await context.queryClient.ensureQueryData({
      queryKey: ['order', deps.reference],
      queryFn: () => fetchOrderByIdServer({ data: deps.reference as string }),
    });
    return { order };
  },
  component: CheckoutSuccessPage,
});

function CheckoutSuccessPage() {
  const navigate = useNavigate();
  const { reference } = Route.useSearch();
  const loaderData = Route.useLoaderData();
  const { resetCheckout } = useGlobalState();
  const [order, setOrder] = useState<Order | null>(loaderData?.order ?? null);
  const [loading, setLoading] = useState(!loaderData?.order && Boolean(reference));
  const [error, setError] = useState<string>('');

  useEffect(() => {
    resetCheckout();

    if (!reference) {
      navigate({ to: '/' });
      return;
    }

    if (!order) {
      const load = async () => {
        try {
          const res = await fetchOrderByIdServer({ data: reference });
          if (res) {
            setOrder(res as Order);
          } else {
            setError('Order details could not be found');
          }
        } catch {
          setError('Failed to load order details');
        } finally {
          setLoading(false);
        }
      };
      load();
    }
  }, [reference, navigate, resetCheckout, order]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md mx-auto text-center bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Order Not Found</h1>
          <p className="text-gray-600 mb-6">
            {error ||
              'We could not find your order details. Please contact support if you need assistance.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
          <p className="text-gray-600">
            Thank you for your purchase. Your order has been successfully placed.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Order Details</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500 block">Order Number</span>
                <p className="text-sm font-mono text-gray-900">{order.orderNumber}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500 block">Payment Reference</span>
                <p className="text-sm font-mono text-gray-900">{order.paymentReference}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500 block">Order Date</span>
                <p className="text-sm text-gray-900">
                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500 block mb-1">Payment Status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Shipping Information</h2>
            </div>
            <div className="p-6 text-sm text-gray-600 space-y-1">
              <p className="font-medium text-gray-900">
                {order.shippingAddress.firstName} {order.shippingAddress.lastName}
              </p>
              <p>{order.shippingAddress.street}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="pt-2 font-medium text-gray-900">Phone: {order.shippingAddress.phone}</p>
              <p className="font-medium text-gray-900">Email: {order.shippingAddress.email}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Order Items</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.id || item.productId}
                  className="flex items-start space-x-4 pb-4 border-b border-gray-200 last:border-b-0 last:pb-0"
                >
                  <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={
                        item.product.images[0] || 'https://picsum.photos/800/800?random=fallback'
                      }
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900">{item.product.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.product.brand} • {item.product.condition}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatPrice(item.totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
              <span className="text-base font-semibold text-gray-900">Total</span>
              <span className="text-lg font-bold text-gray-900">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium"
          >
            Continue Shopping
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center justify-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
            type="button"
          >
            Print Order
          </button>
        </div>
      </div>
    </div>
  );
}
