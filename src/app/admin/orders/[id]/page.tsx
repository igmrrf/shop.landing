'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Order } from '@/lib/types';
import OrderStatusBadge from '@/components/ui/OrderStatusBadge';
import OrderStatusUpdate from '@/components/ui/OrderStatusUpdate';
import { Skeleton } from '@/components/ui/Skeleton';

interface OrderResponse {
  success: boolean;
  order: Order & {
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
  };
  message?: string;
}

export default function AdminOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.id as string;
  
  const [order, setOrder] = useState<OrderResponse['order'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  // Check if running on localhost
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isLocalhost = window.location.hostname === 'localhost' || 
                         window.location.hostname === '127.0.0.1';
      
      if (!isLocalhost) {
        router.push('/');
        return;
      }
    }
  }, [router]);

  // Fetch order details
  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/admin/orders/${orderId}`);
      const data: OrderResponse = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch order');
      }

      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  // Handle status update
  const handleStatusUpdate = async (orderId: string, updates: any) => {
    try {
      setUpdating(true);

      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to update order');
      }

      // Refresh order data
      await fetchOrder();
      
      // Show success message (you could use a toast notification here)
      console.log('Order updated successfully:', data.notifications);
    } catch (err) {
      console.error('Failed to update order:', err);
      throw err; // Re-throw to let the component handle it
    } finally {
      setUpdating(false);
    }
  };

  // Handle order actions
  const handleOrderAction = async (action: 'ship' | 'cancel' | 'refund') => {
    if (!order) return;

    const confirmMessage = {
      ship: 'Are you sure you want to mark this order as shipped?',
      cancel: 'Are you sure you want to cancel this order?',
      refund: 'Are you sure you want to process a refund for this order?'
    };

    if (!confirm(confirmMessage[action])) return;

    try {
      const updates: any = {};
      
      switch (action) {
        case 'ship':
          updates.status = 'shipped';
          break;
        case 'cancel':
          updates.status = 'cancelled';
          break;
        case 'refund':
          updates.paymentStatus = 'refunded';
          break;
      }

      await handleStatusUpdate(order.orderNumber, updates);
    } catch (err) {
      console.error(`Failed to ${action} order:`, err);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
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

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-medium">Error Loading Order</h3>
          <p className="text-sm text-gray-600 mt-2">{error}</p>
        </div>
        <div className="space-x-4">
          <button
            onClick={fetchOrder}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/admin/orders"
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Order Not Found</h3>
        <p className="text-gray-600 mt-2">The requested order could not be found.</p>
        <Link
          href="/admin/orders"
          className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Order {order.orderNumber}
            </h1>
            <OrderStatusBadge 
              status={order.status} 
              paymentStatus={order.paymentStatus}
              showPaymentStatus={true}
              size="lg"
            />
          </div>
          <p className="text-gray-600 mt-1">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Orders
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                  <div className="flex-shrink-0">
                    <img
                      src={item.product.images[0] || '/placeholder-product.jpg'}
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
                    <p className="font-medium text-gray-900">
                      {formatCurrency(item.totalPrice)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Total */}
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

          {/* Customer Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Customer Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Shipping Address */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Shipping Address</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p className="font-medium text-gray-900">
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                  </p>
                  <p>{order.shippingAddress.street}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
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

              {/* Billing Address */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Billing Address</h3>
                {order.billingAddress ? (
                  <div className="text-sm text-gray-600 space-y-1">
                    <p className="font-medium text-gray-900">
                      {order.billingAddress.firstName} {order.billingAddress.lastName}
                    </p>
                    <p>{order.billingAddress.street}</p>
                    <p>
                      {order.billingAddress.city}, {order.billingAddress.state} {order.billingAddress.postalCode}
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

          {/* Fulfillment Details */}
          {order.fulfillmentDetails && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Fulfillment Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {order.fulfillmentDetails.trackingNumber && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Tracking Number</p>
                    <p className="text-sm text-gray-900 font-mono">
                      {order.fulfillmentDetails.trackingNumber}
                    </p>
                  </div>
                )}
                {order.fulfillmentDetails.carrier && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Carrier</p>
                    <p className="text-sm text-gray-900">{order.fulfillmentDetails.carrier}</p>
                  </div>
                )}
                {order.fulfillmentDetails.estimatedDelivery && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Estimated Delivery</p>
                    <p className="text-sm text-gray-900">
                      {new Date(order.fulfillmentDetails.estimatedDelivery).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {(order.notes || order.adminNotes) && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Notes</h2>
              {order.notes && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Customer Notes</p>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">{order.notes}</p>
                </div>
              )}
              {order.adminNotes && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Admin Notes</p>
                  <p className="text-sm text-gray-600 bg-yellow-50 p-3 rounded-lg">{order.adminNotes}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              {order.status === 'processing' && order.paymentStatus === 'paid' && (
                <button
                  onClick={() => handleOrderAction('ship')}
                  disabled={updating}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Mark as Shipped
                </button>
              )}
              
              {order.status !== 'cancelled' && order.status !== 'delivered' && (
                <button
                  onClick={() => handleOrderAction('cancel')}
                  disabled={updating}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel Order
                </button>
              )}
              
              {order.paymentStatus === 'paid' && (
                <button
                  onClick={() => handleOrderAction('refund')}
                  disabled={updating}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                  Process Refund
                </button>
              )}
            </div>
          </div>

          {/* Payment Details */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Payment Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Payment Method</span>
                <span className="text-gray-900 capitalize">Paystack</span>
              </div>
              {order.paymentReference && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Reference</span>
                  <span className="text-gray-900 font-mono text-xs">{order.paymentReference}</span>
                </div>
              )}
              {order.paymentDetails?.transactionId && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Transaction ID</span>
                  <span className="text-gray-900 font-mono text-xs">{order.paymentDetails.transactionId}</span>
                </div>
              )}
              {order.paymentDetails?.processingFee && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Processing Fee</span>
                  <span className="text-gray-900">{formatCurrency(order.paymentDetails.processingFee)}</span>
                </div>
              )}
              {order.paymentDetails?.netAmount && (
                <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200">
                  <span className="text-gray-900">Net Amount</span>
                  <span className="text-gray-900">{formatCurrency(order.paymentDetails.netAmount)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Status Update */}
          <OrderStatusUpdate
            orderId={order.orderNumber}
            currentStatus={order.status}
            currentPaymentStatus={order.paymentStatus}
            onStatusUpdate={handleStatusUpdate}
            disabled={updating}
          />
        </div>
      </div>
    </div>
  );
}