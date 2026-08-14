import { useEffect, useState } from 'react';
import { useGlobalState } from '@/lib/store/context';
import { formatPrice } from '@/lib/utils';

interface MobileCheckoutLayoutProps {
  children: React.ReactNode;
}

export default function MobileCheckoutLayout({ children }: MobileCheckoutLayoutProps) {
  const { state } = useGlobalState();
  const { cart, checkout } = state;
  const [isOrderSummaryOpen, setIsOrderSummaryOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isMobile) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Order Summary Toggle */}
      <div className="lg:hidden bg-white border-b border-gray-200 sticky top-0 z-40">
        <button
          onClick={() => setIsOrderSummaryOpen(!isOrderSummaryOpen)}
          className="w-full px-4 py-3 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
          aria-expanded={isOrderSummaryOpen}
          aria-controls="mobile-order-summary"
        >
          <div className="flex items-center space-x-2">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <span className="text-sm font-medium text-gray-900">
              {isOrderSummaryOpen ? 'Hide' : 'Show'} order summary
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-lg font-semibold text-gray-900">
              {formatPrice(cart.totalPrice)}
            </span>
            <svg
              className={`w-4 h-4 text-gray-400 transform transition-transform ${
                isOrderSummaryOpen ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </button>

        {/* Mobile Order Summary Dropdown */}
        {isOrderSummaryOpen && (
          <div
            id="mobile-order-summary"
            className="border-t border-gray-200 bg-gray-50 px-4 py-4 space-y-4"
          >
            {/* Cart Items */}
            <div className="space-y-3">
              {cart.items.map((item) => (
                <div key={item.productId} className="flex items-center space-x-3">
                  <div className="relative">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                    />
                    <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.product.brand} • {item.product.condition}
                    </p>
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {formatPrice(item.product.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="border-t border-gray-200 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-900">{formatPrice(cart.totalPrice)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="text-gray-900">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax</span>
                <span className="text-gray-900">Calculated at checkout</span>
              </div>
              <div className="flex justify-between text-base font-semibold border-t border-gray-200 pt-2">
                <span className="text-gray-900">Total</span>
                <span className="text-gray-900">{formatPrice(cart.totalPrice)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="px-4 py-6">{children}</div>

      {/* Mobile Checkout Progress Footer */}
      {checkout.step !== 'confirmation' && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-30">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Step {checkout.step === 'shipping' ? '1' : '2'} of 2
            </div>
            <div className="text-lg font-semibold text-gray-900">
              {formatPrice(cart.totalPrice)}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
            <div
              className="bg-primary h-1 rounded-full transition-all duration-300"
              style={{
                width: checkout.step === 'shipping' ? '50%' : '100%',
              }}
              role="progressbar"
              aria-valuenow={checkout.step === 'shipping' ? 50 : 100}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Checkout progress: ${checkout.step === 'shipping' ? '50' : '100'}%`}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Mobile-specific checkout components
export function MobileCheckoutHeader({ title, step }: { title: string; step?: string }) {
  return (
    <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-4 mb-6">
      <div className="flex items-center space-x-3">
        <button
          onClick={() => window.history.back()}
          className="p-2 -ml-2 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary rounded-lg"
          aria-label="Go back"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <div>
          <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
          {step && <p className="text-sm text-gray-500">{step}</p>}
        </div>
      </div>
    </div>
  );
}

export function MobileFormSection({
  title,
  children,
  isLast = false,
}: {
  title: string;
  children: React.ReactNode;
  isLast?: boolean;
}) {
  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-200 ${!isLast ? 'mb-4' : ''}`}
    >
      <div className="px-4 py-3 border-b border-gray-200">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

interface MobileButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  fullWidth?: boolean;
  loading?: boolean;
}

export function MobileButton({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
  fullWidth = true,
  loading = false,
  className = '',
  ...props
}: MobileButtonProps) {
  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-primary text-white hover:bg-primary-dark focus:ring-primary';
      case 'secondary':
        return 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500';
      case 'success':
        return 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500';
      case 'danger':
        return 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500';
      default:
        return 'bg-primary text-white hover:bg-primary-dark focus:ring-primary';
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        ${fullWidth ? 'w-full' : ''}
        ${getVariantClasses()}
        py-4 px-6 rounded-lg font-medium text-base
        focus:outline-none focus:ring-2 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        transition-colors touch-manipulation
        flex items-center justify-center space-x-2
        min-h-[48px]
      `}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
