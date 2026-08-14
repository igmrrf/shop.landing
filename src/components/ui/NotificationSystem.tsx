'use client';

import { useCallback, useEffect, useState } from 'react';
import { useGlobalState } from '@/lib/store/context';

interface NotificationProps {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
  onClose: (id: string) => void;
}

function NotificationItem({
  id,
  type,
  title,
  message,
  duration = 5000,
  onClose,
}: NotificationProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const handleClose = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      onClose(id);
    }, 300);
  }, [id, onClose]);

  useEffect(() => {
    // Animate in
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (duration <= 0) {
      return undefined;
    }

    const timer = setTimeout(() => {
      handleClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, handleClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <svg
            className="w-5 h-5 text-green-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'error':
        return (
          <svg
            className="w-5 h-5 text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        );
      case 'warning':
        return (
          <svg
            className="w-5 h-5 text-yellow-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case 'info':
        return (
          <svg
            className="w-5 h-5 text-blue-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
    }
  };

  const getColorClasses = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  return (
    <div
      className={`
        transform transition-all duration-300 ease-in-out
        ${isVisible && !isExiting ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        w-full border rounded-lg shadow-lg pointer-events-auto
        ${getColorClasses()}
      `}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
          <div className="flex-1 min-w-0">
            {title && <p className="text-sm font-semibold mb-1">{title}</p>}
            <p className="text-sm leading-relaxed">{message}</p>
          </div>
          <div className="flex-shrink-0 ml-4">
            <button
              onClick={handleClose}
              className="inline-flex rounded-md p-1.5 hover:bg-black hover:bg-opacity-10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent focus:ring-current transition-colors"
              aria-label="Close notification"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NotificationSystem() {
  const { state, removeNotification } = useGlobalState();
  const { notifications } = state.ui;

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div
      className="fixed top-4 right-4 z-50 space-y-4 w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl"
      aria-label="Notifications"
      role="region"
    >
      {notifications.map((notification) => (
        <NotificationItem key={notification.id} {...notification} onClose={removeNotification} />
      ))}
    </div>
  );
}

// Hook for easy notification usage
export function useNotifications() {
  const { addNotification } = useGlobalState();

  const showSuccess = (message: string, title?: string, duration?: number) => {
    addNotification({ type: 'success', message, title, duration });
  };

  const showError = (message: string, title?: string, duration?: number) => {
    addNotification({ type: 'error', message, title, duration });
  };

  const showWarning = (message: string, title?: string, duration?: number) => {
    addNotification({ type: 'warning', message, title, duration });
  };

  const showInfo = (message: string, title?: string, duration?: number) => {
    addNotification({ type: 'info', message, title, duration });
  };

  return {
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
}

// Checkout-specific notification messages
export const CheckoutNotifications = {
  addressSaved: () => ({
    type: 'success' as const,
    title: 'Address Saved',
    message: 'Your shipping address has been saved successfully.',
    duration: 3000,
  }),

  paymentInitialized: () => ({
    type: 'info' as const,
    title: 'Payment Initialized',
    message: 'Redirecting to secure payment gateway...',
    duration: 2000,
  }),

  paymentSuccess: () => ({
    type: 'success' as const,
    title: 'Payment Successful',
    message: 'Your payment has been processed successfully!',
    duration: 5000,
  }),

  paymentFailed: (error?: string) => ({
    type: 'error' as const,
    title: 'Payment Failed',
    message: error || 'There was an issue processing your payment. Please try again.',
    duration: 7000,
  }),

  orderCreated: (orderNumber: string) => ({
    type: 'success' as const,
    title: 'Order Created',
    message: `Your order #${orderNumber} has been created successfully!`,
    duration: 5000,
  }),

  whatsappHelp: () => ({
    type: 'info' as const,
    title: 'WhatsApp Support',
    message: 'Opening WhatsApp to connect you with our support team.',
    duration: 3000,
  }),

  addressValidationError: () => ({
    type: 'warning' as const,
    title: 'Address Incomplete',
    message: 'Please complete all required address fields before continuing.',
    duration: 4000,
  }),

  networkError: () => ({
    type: 'error' as const,
    title: 'Connection Error',
    message: 'Please check your internet connection and try again.',
    duration: 5000,
  }),

  sessionExpired: () => ({
    type: 'warning' as const,
    title: 'Session Expired',
    message: 'Your session has expired. Please refresh the page and try again.',
    duration: 6000,
  }),
};
