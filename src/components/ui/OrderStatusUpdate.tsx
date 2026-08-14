import { useState } from 'react';
import type { Order } from '@/lib/types';

interface OrderStatusUpdateProps {
  orderId: string;
  currentStatus: Order['status'];
  currentPaymentStatus: Order['paymentStatus'];
  onStatusUpdate: (
    orderId: string,
    updates: {
      status?: Order['status'];
      paymentStatus?: Order['paymentStatus'];
      adminNotes?: string;
      fulfillmentDetails?: {
        trackingNumber?: string;
        carrier?: string;
        estimatedDelivery?: string;
      };
    },
  ) => Promise<void>;
  disabled?: boolean;
}

const statusOptions: { value: Order['status']; label: string; description: string }[] = [
  { value: 'pending', label: 'Pending', description: 'Order received, awaiting processing' },
  { value: 'processing', label: 'Processing', description: 'Order is being prepared' },
  { value: 'shipped', label: 'Shipped', description: 'Order has been shipped' },
  { value: 'delivered', label: 'Delivered', description: 'Order has been delivered' },
  { value: 'cancelled', label: 'Cancelled', description: 'Order has been cancelled' },
];

const paymentStatusOptions: {
  value: Order['paymentStatus'];
  label: string;
  description: string;
}[] = [
  { value: 'pending', label: 'Pending', description: 'Payment not yet received' },
  { value: 'paid', label: 'Paid', description: 'Payment confirmed' },
  { value: 'failed', label: 'Failed', description: 'Payment failed' },
  { value: 'refunded', label: 'Refunded', description: 'Payment refunded' },
];

export default function OrderStatusUpdate({
  orderId,
  currentStatus,
  currentPaymentStatus,
  onStatusUpdate,
  disabled = false,
}: OrderStatusUpdateProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    status: currentStatus,
    paymentStatus: currentPaymentStatus,
    adminNotes: '',
    trackingNumber: '',
    carrier: '',
    estimatedDelivery: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const updates: Record<string, unknown> = {};

      if (formData.status !== currentStatus) {
        updates.status = formData.status;
      }

      if (formData.paymentStatus !== currentPaymentStatus) {
        updates.paymentStatus = formData.paymentStatus;
      }

      if (formData.adminNotes.trim()) {
        updates.adminNotes = formData.adminNotes.trim();
      }

      if (formData.trackingNumber || formData.carrier || formData.estimatedDelivery) {
        updates.fulfillmentDetails = {
          ...(formData.trackingNumber && { trackingNumber: formData.trackingNumber }),
          ...(formData.carrier && { carrier: formData.carrier }),
          ...(formData.estimatedDelivery && { estimatedDelivery: formData.estimatedDelivery }),
        };
      }

      await onStatusUpdate(orderId, updates);
      setShowForm(false);
      setFormData({
        status: formData.status,
        paymentStatus: formData.paymentStatus,
        adminNotes: '',
        trackingNumber: '',
        carrier: '',
        estimatedDelivery: '',
      });
    } catch (error) {
      console.error('Failed to update order:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setFormData({
      status: currentStatus,
      paymentStatus: currentPaymentStatus,
      adminNotes: '',
      trackingNumber: '',
      carrier: '',
      estimatedDelivery: '',
    });
  };

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        disabled={disabled}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
        Update Status
      </button>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Update Order Status</h3>
        <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
              Order Status
            </label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value as Order['status'] })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} - {option.description}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="paymentStatus" className="block text-sm font-medium text-gray-700 mb-2">
              Payment Status
            </label>
            <select
              id="paymentStatus"
              value={formData.paymentStatus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  paymentStatus: e.target.value as Order['paymentStatus'],
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {paymentStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} - {option.description}
                </option>
              ))}
            </select>
          </div>
        </div>

        {formData.status === 'shipped' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-blue-50 rounded-lg">
            <div>
              <label
                htmlFor="trackingNumber"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Tracking Number
              </label>
              <input
                type="text"
                id="trackingNumber"
                value={formData.trackingNumber}
                onChange={(e) => setFormData({ ...formData, trackingNumber: e.target.value })}
                placeholder="Enter tracking number"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="carrier" className="block text-sm font-medium text-gray-700 mb-2">
                Carrier
              </label>
              <select
                id="carrier"
                value={formData.carrier}
                onChange={(e) => setFormData({ ...formData, carrier: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select carrier</option>
                <option value="DHL Express">DHL Express</option>
                <option value="FedEx">FedEx</option>
                <option value="UPS">UPS</option>
                <option value="GIG Logistics">GIG Logistics</option>
                <option value="Jumia Logistics">Jumia Logistics</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="estimatedDelivery"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Estimated Delivery
              </label>
              <input
                type="date"
                id="estimatedDelivery"
                value={formData.estimatedDelivery}
                onChange={(e) => setFormData({ ...formData, estimatedDelivery: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="adminNotes" className="block text-sm font-medium text-gray-700 mb-2">
            Admin Notes
          </label>
          <textarea
            id="adminNotes"
            value={formData.adminNotes}
            onChange={(e) => setFormData({ ...formData, adminNotes: e.target.value })}
            rows={3}
            placeholder="Add internal notes about this status update..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-3 pt-4">
          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isUpdating ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Updating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Update Order
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCancel}
            disabled={isUpdating}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
