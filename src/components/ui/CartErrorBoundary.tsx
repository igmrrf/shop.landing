'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { useGlobalState } from '@/lib/store/context';

interface Props {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorId?: string;
}

class CartErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    const errorId = `cart-error-${Date.now()}`;
    return { 
      hasError: true, 
      error,
      errorId
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('CartErrorBoundary caught an error:', error, errorInfo);
    
    // Log cart-specific error details
    console.error('Cart error details:', {
      errorId: this.state.errorId,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });

    this.props.onError?.(error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorId: undefined });
  };

  private handleClearCart = () => {
    try {
      // Clear cart data from localStorage as a recovery mechanism
      localStorage.removeItem('hikari-cart');
      localStorage.removeItem('hikari-user-preferences');
      
      // Reload the page to reset state
      window.location.reload();
    } catch (error) {
      console.error('Failed to clear cart data:', error);
      // Fallback to just reloading
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[80] flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-4">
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
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z"
                />
              </svg>
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900 text-center mb-2">
              Cart Error
            </h2>
            
            <p className="text-gray-600 text-center mb-6">
              We encountered an issue with your shopping cart. This might be due to corrupted data or a temporary problem.
            </p>

            <div className="space-y-3">
              <button
                onClick={this.handleRetry}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
              
              <button
                onClick={this.handleClearCart}
                className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Clear Cart & Restart
              </button>
              
              <button
                onClick={() => window.location.href = '/'}
                className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Go to Homepage
              </button>
            </div>

            {this.state.errorId && (
              <p className="text-xs text-gray-500 text-center mt-4">
                Error ID: {this.state.errorId}
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook-based cart error handler
export function useCartErrorHandler() {
  const { addNotification, clearCart } = useGlobalState();

  return {
    handleCartError: (error: Error, context?: string) => {
      console.error(`Cart error${context ? ` in ${context}` : ''}:`, error);
      
      addNotification({
        type: 'error',
        title: 'Cart Error',
        message: 'There was an issue with your cart. Please try again.',
        duration: 5000,
      });
    },

    handleStorageError: (error: Error) => {
      console.error('Storage error:', error);
      
      if (error.message.includes('quota') || error.message.includes('storage')) {
        addNotification({
          type: 'warning',
          title: 'Storage Full',
          message: 'Your browser storage is full. Some cart data may not be saved.',
          duration: 8000,
        });
      } else {
        addNotification({
          type: 'error',
          title: 'Storage Error',
          message: 'Unable to save cart data. Your cart may not persist between sessions.',
          duration: 6000,
        });
      }
    },

    recoverFromError: async () => {
      try {
        // Clear cart and reset to a known good state
        clearCart();
        
        addNotification({
          type: 'info',
          title: 'Cart Reset',
          message: 'Your cart has been cleared to resolve the error.',
          duration: 4000,
        });
      } catch (error) {
        console.error('Failed to recover from cart error:', error);
      }
    },
  };
}

export default CartErrorBoundary;