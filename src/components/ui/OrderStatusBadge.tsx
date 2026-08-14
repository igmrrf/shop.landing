'use client';

import type { Order } from '@/lib/types';

interface OrderStatusBadgeProps {
  status: Order['status'];
  paymentStatus?: Order['paymentStatus'];
  size?: 'sm' | 'md' | 'lg';
  showPaymentStatus?: boolean;
}

const statusConfig = {
  pending: {
    label: 'Pending',
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: '⏳',
  },
  processing: {
    label: 'Processing',
    className: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: '⚙️',
  },
  shipped: {
    label: 'Shipped',
    className: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: '🚚',
  },
  delivered: {
    label: 'Delivered',
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: '✅',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-red-100 text-red-800 border-red-200',
    icon: '❌',
  },
};

const paymentStatusConfig = {
  pending: {
    label: 'Payment Pending',
    className: 'bg-orange-100 text-orange-800 border-orange-200',
    icon: '💳',
  },
  paid: {
    label: 'Paid',
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: '✅',
  },
  failed: {
    label: 'Payment Failed',
    className: 'bg-red-100 text-red-800 border-red-200',
    icon: '❌',
  },
  refunded: {
    label: 'Refunded',
    className: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: '↩️',
  },
};

export default function OrderStatusBadge({
  status,
  paymentStatus,
  size = 'md',
  showPaymentStatus = false,
}: OrderStatusBadgeProps) {
  const config = statusConfig[status];
  const paymentConfig = paymentStatus ? paymentStatusConfig[paymentStatus] : null;

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <div className="flex flex-wrap gap-2">
      <span
        className={`
          inline-flex items-center gap-1 rounded-full border font-medium
          ${config.className}
          ${sizeClasses[size]}
        `}
      >
        <span className="text-xs">{config.icon}</span>
        {config.label}
      </span>

      {showPaymentStatus && paymentConfig && (
        <span
          className={`
            inline-flex items-center gap-1 rounded-full border font-medium
            ${paymentConfig.className}
            ${sizeClasses[size]}
          `}
        >
          <span className="text-xs">{paymentConfig.icon}</span>
          {paymentConfig.label}
        </span>
      )}
    </div>
  );
}
