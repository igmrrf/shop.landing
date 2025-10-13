'use client';

import { useGlobalState } from '@/lib/store/context';
import { cn } from '@/lib/utils';

interface CartIconProps {
  className?: string;
  onClick?: () => void;
  showBadge?: boolean;
}

export default function CartIcon({ 
  className = '', 
  onClick,
  showBadge = true 
}: CartIconProps) {
  const { state, toggleCart } = useGlobalState();
  const { cart } = state;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      toggleCart();
    }
  };

  const shouldShowBadge = showBadge && cart.totalItems > 0;

  return (
    <button
      onClick={handleClick}
      className={cn(
        'relative p-2 text-gray-700 hover:text-gray-900 transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg',
        className
      )}
      aria-label={`Shopping cart with ${cart.totalItems} items`}
      title={`Cart (${cart.totalItems} items)`}
    >
      {/* Cart Icon */}
      <svg 
        className="w-6 h-6" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z" 
        />
      </svg>

      {/* Badge */}
      {shouldShowBadge && (
        <span
          className={cn(
            'absolute -top-1 -right-1 min-w-[1.25rem] h-5',
            'bg-red-500 text-white text-xs font-medium',
            'rounded-full flex items-center justify-center',
            'px-1.5 py-0.5',
            'animate-pulse',
            // Ensure badge is visible and properly positioned
            'z-10 border-2 border-white'
          )}
          aria-label={`${cart.totalItems} items in cart`}
        >
          {cart.totalItems > 99 ? '99+' : cart.totalItems}
        </span>
      )}

      {/* Hover effect ring */}
      <div className="absolute inset-0 rounded-lg ring-2 ring-transparent group-hover:ring-gray-200 transition-all duration-200" />
    </button>
  );
}

// Alternative compact version for mobile
export function CartIconCompact({ 
  className = '', 
  onClick,
  showBadge = true 
}: CartIconProps) {
  const { state, toggleCart } = useGlobalState();
  const { cart } = state;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      toggleCart();
    }
  };

  const shouldShowBadge = showBadge && cart.totalItems > 0;

  return (
    <button
      onClick={handleClick}
      className={cn(
        'relative p-1.5 text-gray-700 hover:text-gray-900 transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded-md',
        'min-h-[44px] min-w-[44px] flex items-center justify-center', // Touch-friendly size
        className
      )}
      aria-label={`Shopping cart with ${cart.totalItems} items`}
      title={`Cart (${cart.totalItems} items)`}
    >
      {/* Cart Icon - smaller for mobile */}
      <svg 
        className="w-5 h-5" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z" 
        />
      </svg>

      {/* Badge - adjusted for mobile */}
      {shouldShowBadge && (
        <span
          className={cn(
            'absolute -top-0.5 -right-0.5 min-w-[1.125rem] h-4.5',
            'bg-red-500 text-white text-xs font-medium',
            'rounded-full flex items-center justify-center',
            'px-1 py-0.5',
            'animate-pulse',
            'z-10 border border-white'
          )}
          aria-label={`${cart.totalItems} items in cart`}
        >
          {cart.totalItems > 99 ? '99+' : cart.totalItems}
        </span>
      )}
    </button>
  );
}

// Cart icon with text label (for desktop header)
export function CartIconWithLabel({ 
  className = '', 
  onClick,
  showBadge = true,
  label = 'Cart'
}: CartIconProps & { label?: string }) {
  const { state, toggleCart } = useGlobalState();
  const { cart } = state;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      toggleCart();
    }
  };

  const shouldShowBadge = showBadge && cart.totalItems > 0;

  return (
    <button
      onClick={handleClick}
      className={cn(
        'relative flex items-center space-x-2 p-2 text-gray-700 hover:text-gray-900 transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg',
        className
      )}
      aria-label={`${label} with ${cart.totalItems} items`}
      title={`${label} (${cart.totalItems} items)`}
    >
      {/* Icon container */}
      <div className="relative">
        <svg 
          className="w-6 h-6" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z" 
          />
        </svg>

        {/* Badge */}
        {shouldShowBadge && (
          <span
            className={cn(
              'absolute -top-1 -right-1 min-w-[1.25rem] h-5',
              'bg-red-500 text-white text-xs font-medium',
              'rounded-full flex items-center justify-center',
              'px-1.5 py-0.5',
              'animate-pulse',
              'z-10 border-2 border-white'
            )}
            aria-label={`${cart.totalItems} items in cart`}
          >
            {cart.totalItems > 99 ? '99+' : cart.totalItems}
          </span>
        )}
      </div>

      {/* Label */}
      <span className="text-sm font-medium hidden sm:inline">
        {label}
      </span>
    </button>
  );
}