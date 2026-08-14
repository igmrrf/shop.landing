import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import type { Product } from '@/lib/types';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  cartItems?: Array<{ product: Product; quantity: number }>;
  totalPrice?: number;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorId: string;
}

class CheckoutErrorBoundaryClass extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      errorId: `checkout-error-${Date.now()}`,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorId: `checkout-error-${Date.now()}`,
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('CheckoutErrorBoundary caught an error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);

    // Log to error reporting service
    if (typeof window !== 'undefined') {
      // You can integrate with services like Sentry here
      console.error('Checkout Error Details:', {
        error: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        errorId: this.state.errorId,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
      });
    }
  }

  override render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <CheckoutErrorFallback
          error={this.state.error}
          errorId={this.state.errorId}
          cartItems={this.props.cartItems}
          totalPrice={this.props.totalPrice}
          onRetry={() => this.setState({ hasError: false, error: undefined })}
        />
      );
    }

    return this.props.children;
  }
}

interface CheckoutErrorFallbackProps {
  error?: Error;
  errorId: string;
  cartItems?: Array<{ product: Product; quantity: number }>;
  totalPrice?: number;
  onRetry: () => void;
}

function CheckoutErrorFallback({
  error,
  errorId,
  cartItems,
  totalPrice,
  onRetry,
}: CheckoutErrorFallbackProps) {
  const { contactForCheckoutSupport } = useWhatsApp({});

  const handleWhatsAppSupport = () => {
    if (cartItems && totalPrice) {
      contactForCheckoutSupport(
        cartItems,
        totalPrice,
        cartItems.reduce((sum, item) => sum + item.quantity, 0),
        `I encountered an error during checkout (Error ID: ${errorId}). ${error?.message || 'Unknown error occurred.'}`,
      );
    } else {
      // Fallback to general contact
      const message = `Hi! I encountered an error during checkout (Error ID: ${errorId}). ${error?.message || 'Unknown error occurred.'} Can you help me complete my order?`;
      window.open(`https://wa.me/+1234567890?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-center p-8 text-center bg-red-50 border border-red-200 rounded-lg"
      role="alert"
      aria-live="assertive"
    >
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-red-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      </div>

      <h2 className="text-xl font-semibold text-red-800 mb-2">Checkout Error</h2>

      <p className="text-red-700 mb-4 max-w-md">
        We encountered an unexpected error during your checkout process. Don't worry - your cart is
        safe and we're here to help.
      </p>

      <div className="text-xs text-red-600 mb-6 font-mono bg-red-100 px-3 py-2 rounded border">
        Error ID: {errorId}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
        <button
          onClick={onRetry}
          className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
          aria-label="Retry checkout process"
        >
          Try Again
        </button>

        <button
          onClick={handleWhatsAppSupport}
          className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors flex items-center justify-center space-x-2"
          aria-label="Contact support via WhatsApp"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.700" />
          </svg>
          <span>Get Help</span>
        </button>
      </div>

      <p className="text-xs text-red-600 mt-4 max-w-md">
        If the problem persists, please contact our support team with the Error ID above.
      </p>
    </div>
  );
}

// Wrapper component to provide hooks context
export default function CheckoutErrorBoundary(props: Props) {
  return <CheckoutErrorBoundaryClass {...props} />;
}

// Specific error components for different checkout scenarios
export function PaymentErrorBoundary({
  children,
  onPaymentError,
}: {
  children: ReactNode;
  onPaymentError?: (error: Error) => void;
}) {
  return (
    <CheckoutErrorBoundary
      onError={(error, errorInfo) => {
        console.error('Payment error:', error, errorInfo);
        onPaymentError?.(error);
      }}
      fallback={
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-6 h-6 text-red-600"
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
          <h3 className="text-lg font-semibold text-red-800 mb-2">Payment Processing Error</h3>
          <p className="text-red-700 mb-4">
            There was an issue processing your payment. Please try again or contact support.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry Payment
          </button>
        </div>
      }
    >
      {children}
    </CheckoutErrorBoundary>
  );
}

export function AddressErrorBoundary({
  children,
  onAddressError,
}: {
  children: ReactNode;
  onAddressError?: (error: Error) => void;
}) {
  return (
    <CheckoutErrorBoundary
      onError={(error, errorInfo) => {
        console.error('Address form error:', error, errorInfo);
        onAddressError?.(error);
      }}
      fallback={
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-6 h-6 text-yellow-600"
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
          </div>
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">Address Form Error</h3>
          <p className="text-yellow-700 mb-4">
            There was an issue with the address form. Please refresh and try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
          >
            Refresh Form
          </button>
        </div>
      }
    >
      {children}
    </CheckoutErrorBoundary>
  );
}
