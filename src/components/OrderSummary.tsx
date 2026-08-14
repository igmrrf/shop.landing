'use client';

import { useGlobalState } from '@/lib/store/context';
import { formatPrice } from '@/lib/utils';

export default function OrderSummary() {
  const { state } = useGlobalState();
  const { cart } = state;

  const subtotal = cart.totalPrice;
  const shipping = 0; // Free shipping for now
  const tax = 0; // No tax for now
  const total = subtotal + shipping + tax;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
      </div>

      <div className="p-6">
        {/* Cart Items */}
        <div className="space-y-4 mb-6">
          {cart.items.map((item) => (
            <div key={item.productId} className="flex items-start space-x-4">
              {/* Product Image */}
              <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={item.product.images[0] || '/placeholder-product.jpg'}
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Product Details */}
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 truncate">{item.product.name}</h4>
                <p className="text-xs text-gray-500 mt-1">
                  {item.product.brand} • {item.product.condition}
                </p>

                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Breakdown */}
        <div className="space-y-3 border-t border-gray-200 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              Subtotal ({cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'})
            </span>
            <span className="text-sm text-gray-900">{formatPrice(subtotal)}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Shipping</span>
            <span className="text-sm text-gray-900">
              {shipping === 0 ? 'Free' : formatPrice(shipping)}
            </span>
          </div>

          {tax > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Tax</span>
              <span className="text-sm text-gray-900">{formatPrice(tax)}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
            <span className="text-base font-semibold text-gray-900">Total</span>
            <span className="text-lg font-bold text-gray-900">{formatPrice(total)}</span>
          </div>
        </div>

        {/* Shipping Info */}
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <svg
              className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0"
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
            <div className="flex-1">
              <h4 className="text-sm font-medium text-green-800">Free Shipping</h4>
              <p className="text-sm text-green-700 mt-1">
                Your order qualifies for free shipping within Nigeria.
              </p>
            </div>
          </div>
        </div>

        {/* Estimated Delivery */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <svg
              className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-blue-800">Estimated Delivery</h4>
              <p className="text-sm text-blue-700 mt-1">
                3-5 business days after payment confirmation
              </p>
            </div>
          </div>
        </div>

        {/* Return Policy */}
        <div className="mt-4 text-xs text-gray-500">
          <p>
            <span className="font-medium">Return Policy:</span> Items can be returned within 7 days
            of delivery in original condition.
          </p>
        </div>
      </div>
    </div>
  );
}
