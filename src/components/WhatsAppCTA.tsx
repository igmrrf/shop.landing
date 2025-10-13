'use client';

import { useState } from 'react';
import { WhatsAppMessage, Product } from '@/lib/types';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { useGlobalState } from '@/lib/store/context';

interface WhatsAppCTAProps {
  message?: WhatsAppMessage;
  phoneNumber?: string;
  className?: string;
  onFallback?: (phoneNumber: string) => void;
  useCartData?: boolean; // New prop to enable cart-aware behavior
  showCartBadge?: boolean; // Show cart item count badge
}

export default function WhatsAppCTA({ 
  message, 
  phoneNumber,
  className = '',
  onFallback,
  useCartData = false,
  showCartBadge = false
}: WhatsAppCTAProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { state } = useGlobalState();
  const { contactWithCustomMessage, contactGeneral, contactWithCart } = useWhatsApp({ 
    phoneNumber, 
    onFallback 
  });

  const handleClick = () => {
    if (useCartData && state.cart.items.length > 0) {
      // Use cart data for WhatsApp message
      const cartItems = state.cart.items.map(item => ({
        product: item.product,
        quantity: item.quantity
      }));
      contactWithCart(cartItems, state.cart.totalPrice, state.cart.totalItems);
    } else if (message) {
      contactWithCustomMessage(message);
    } else {
      contactGeneral();
    }
  };

  // Dynamic title and aria-label based on cart state
  const getButtonText = () => {
    if (useCartData && state.cart.items.length > 0) {
      return `Contact us about ${state.cart.totalItems} item${state.cart.totalItems > 1 ? 's' : ''} in your cart`;
    }
    return 'Chat with us on WhatsApp';
  };

  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        fixed bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 xl:bottom-10 xl:right-10 z-50
        w-14 h-14 sm:w-16 sm:h-16 lg:w-18 lg:h-18 xl:w-20 xl:h-20
        bg-green-500 hover:bg-green-600 active:bg-green-700
        rounded-full shadow-lg hover:shadow-xl lg:shadow-2xl
        flex items-center justify-center
        transition-all duration-300 ease-in-out
        transform hover:scale-110 active:scale-95 lg:hover:scale-105
        focus:outline-none focus:ring-4 focus:ring-green-300
        touch-manipulation
        ${className}
      `}
      aria-label={getButtonText()}
      title={getButtonText()}
    >
      {/* WhatsApp Icon SVG */}
      <svg
        className={`
          w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 xl:w-9 xl:h-9 text-white
          transition-transform duration-200
          ${isHovered ? 'scale-110' : 'scale-100'}
        `}
        fill="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
      </svg>

      {/* Cart badge */}
      {showCartBadge && useCartData && state.cart.totalItems > 0 && (
        <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow-lg">
          {state.cart.totalItems > 99 ? '99+' : state.cart.totalItems}
        </div>
      )}

      {/* Pulse animation ring */}
      <div
        className={`
          absolute inset-0 rounded-full border-2 border-green-400
          animate-ping opacity-75
          ${isHovered ? 'animate-pulse' : ''}
        `}
      />
    </button>
  );
}