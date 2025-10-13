'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect, useState } from 'react';
import { GlobalState, GlobalStateAction, GlobalStateContextType, SortOption, ViewMode, Notification } from './types';
import { globalStateReducer, getInitialState } from './reducers';
import { Product, FilterOptions, Address, Order, CheckoutState } from '@/lib/types';
import { usePersistState, useHydrateState } from '@/lib/storage';

// Create the context
const GlobalStateContext = createContext<GlobalStateContextType | undefined>(undefined);

// Custom hook to use the global state context
export const useGlobalState = (): GlobalStateContextType => {
  const context = useContext(GlobalStateContext);
  if (!context) {
    throw new Error('useGlobalState must be used within a GlobalStateProvider');
  }
  return context;
};

// Provider component props
interface GlobalStateProviderProps {
  children: React.ReactNode;
  initialState?: Partial<GlobalState>;
}

// Global State Provider component
export const GlobalStateProvider: React.FC<GlobalStateProviderProps> = ({ 
  children, 
  initialState 
}) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const { loadPersistedState } = useHydrateState();
  
  // Initialize state with provided initial state or default
  const [state, dispatch] = useReducer(
    globalStateReducer,
    initialState ? { ...getInitialState(), ...initialState } : getInitialState()
  );

  // Use persistence hook to automatically save state changes
  usePersistState(state);

  // Hydrate state from storage on mount
  useEffect(() => {
    const hydrateFromStorage = async () => {
      try {
        const persistedState = await loadPersistedState();
        
        if (Object.keys(persistedState).length > 0) {
          dispatch({ type: 'HYDRATE_STATE', payload: { state: persistedState } });
        }
      } catch (error) {
        console.error('Failed to hydrate state from storage:', error);
        
        // Add notification for storage error
        dispatch({ 
          type: 'ADD_NOTIFICATION', 
          payload: { 
            notification: {
              type: 'warning',
              title: 'Storage Error',
              message: 'Unable to restore your previous session. Starting fresh.',
              duration: 5000,
            }
          }
        });
      } finally {
        setIsHydrated(true);
      }
    };

    hydrateFromStorage();
  }, [loadPersistedState]);

  // Cart action creators with optimistic updates
  const addToCart = useCallback(async (product: Product, quantity: number = 1) => {
    try {
      // Set loading state for this specific product
      dispatch({ type: 'SET_CART_OPERATION', payload: { productId: product.id, operation: 'adding' } });
      
      // Optimistic update - add to cart immediately
      dispatch({ type: 'ADD_TO_CART', payload: { product, quantity } });
      
      // Simulate async operation (in a real app, this would be an API call)
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Add success notification
      dispatch({ 
        type: 'ADD_NOTIFICATION', 
        payload: { 
          notification: {
            type: 'success',
            title: 'Added to Cart',
            message: `${product.name} has been added to your cart.`,
            duration: 3000,
          }
        }
      });
    } catch (error) {
      console.error('Failed to add item to cart:', error);
      
      // Revert optimistic update on error
      dispatch({ type: 'REMOVE_FROM_CART', payload: { productId: product.id } });
      
      dispatch({ 
        type: 'ADD_NOTIFICATION', 
        payload: { 
          notification: {
            type: 'error',
            title: 'Cart Error',
            message: 'Failed to add item to cart. Please try again.',
            duration: 5000,
          }
        }
      });
    } finally {
      // Clear loading state
      dispatch({ type: 'SET_CART_OPERATION', payload: { productId: product.id, operation: null } });
    }
  }, []);

  const removeFromCart = useCallback(async (productId: string) => {
    try {
      // Set loading state
      dispatch({ type: 'SET_CART_OPERATION', payload: { productId, operation: 'removing' } });
      
      // Store the item for potential rollback
      const itemToRemove = state.cart.items.find(item => item.productId === productId);
      
      // Optimistic update - remove immediately
      dispatch({ type: 'REMOVE_FROM_CART', payload: { productId } });
      
      // Simulate async operation
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Add success notification
      if (itemToRemove) {
        dispatch({ 
          type: 'ADD_NOTIFICATION', 
          payload: { 
            notification: {
              type: 'info',
              title: 'Item Removed',
              message: `${itemToRemove.product.name} has been removed from your cart.`,
              duration: 3000,
            }
          }
        });
      }
    } catch (error) {
      console.error('Failed to remove item from cart:', error);
      
      dispatch({ 
        type: 'ADD_NOTIFICATION', 
        payload: { 
          notification: {
            type: 'error',
            title: 'Cart Error',
            message: 'Failed to remove item from cart. Please try again.',
            duration: 5000,
          }
        }
      });
    } finally {
      // Clear loading state
      dispatch({ type: 'SET_CART_OPERATION', payload: { productId, operation: null } });
    }
  }, [state.cart.items]);

  const updateCartItemQuantity = useCallback(async (productId: string, quantity: number) => {
    // Store the original quantity for potential rollback (outside try block)
    const originalItem = state.cart.items.find(item => item.productId === productId);
    const originalQuantity = originalItem?.quantity || 0;
    
    try {
      // Set loading state
      dispatch({ type: 'SET_CART_OPERATION', payload: { productId, operation: 'updating' } });
      
      // Optimistic update - update quantity immediately
      dispatch({ type: 'UPDATE_CART_ITEM_QUANTITY', payload: { productId, quantity } });
      
      // Simulate async operation
      await new Promise(resolve => setTimeout(resolve, 200));
      
    } catch (error) {
      console.error('Failed to update cart item quantity:', error);
      
      // Revert to original quantity on error
      if (originalItem) {
        dispatch({ type: 'UPDATE_CART_ITEM_QUANTITY', payload: { productId, quantity: originalQuantity } });
      }
      
      dispatch({ 
        type: 'ADD_NOTIFICATION', 
        payload: { 
          notification: {
            type: 'error',
            title: 'Cart Error',
            message: 'Failed to update item quantity. Please try again.',
            duration: 5000,
          }
        }
      });
    } finally {
      // Clear loading state
      dispatch({ type: 'SET_CART_OPERATION', payload: { productId, operation: null } });
    }
  }, [state.cart.items]);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const toggleCart = useCallback(() => {
    dispatch({ type: 'TOGGLE_CART' });
  }, []);

  const setCartOpen = useCallback((isOpen: boolean) => {
    dispatch({ type: 'SET_CART_OPEN', payload: { isOpen } });
  }, []);

  // UI action creators
  const toggleMobileMenu = useCallback(() => {
    dispatch({ type: 'TOGGLE_MOBILE_MENU' });
  }, []);

  const setMobileMenuOpen = useCallback((isOpen: boolean) => {
    dispatch({ type: 'SET_MOBILE_MENU_OPEN', payload: { isOpen } });
  }, []);

  const toggleFilterPanel = useCallback(() => {
    dispatch({ type: 'TOGGLE_FILTER_PANEL' });
  }, []);

  const setFilterPanelOpen = useCallback((isOpen: boolean) => {
    dispatch({ type: 'SET_FILTER_PANEL_OPEN', payload: { isOpen } });
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    dispatch({ type: 'ADD_NOTIFICATION', payload: { notification } });
    
    // Auto-remove notification after duration (default 5 seconds)
    const duration = notification.duration || 5000;
    if (duration > 0) {
      setTimeout(() => {
        // We need to get the notification ID that was generated in the reducer
        // For now, we'll implement a cleanup mechanism in useEffect
      }, duration);
    }
  }, []);

  const removeNotification = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: { id } });
  }, []);

  const setLoading = useCallback((isLoading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: { isLoading } });
  }, []);

  const setCartLoading = useCallback((isLoading: boolean) => {
    dispatch({ type: 'SET_CART_LOADING', payload: { isLoading } });
  }, []);

  const setCartOperation = useCallback((productId: string, operation: 'adding' | 'removing' | 'updating' | null) => {
    dispatch({ type: 'SET_CART_OPERATION', payload: { productId, operation } });
  }, []);

  // User preferences action creators
  const updateFilters = useCallback((filters: FilterOptions) => {
    dispatch({ type: 'UPDATE_FILTERS', payload: { filters } });
  }, []);

  const updateSortBy = useCallback((sortBy: SortOption) => {
    dispatch({ type: 'UPDATE_SORT_BY', payload: { sortBy } });
  }, []);

  const updateViewMode = useCallback((viewMode: ViewMode) => {
    dispatch({ type: 'UPDATE_VIEW_MODE', payload: { viewMode } });
  }, []);

  const addToRecentlyViewed = useCallback((productId: string) => {
    dispatch({ type: 'ADD_TO_RECENTLY_VIEWED', payload: { productId } });
  }, []);

  const updateFavoriteCategories = useCallback((categories: string[]) => {
    dispatch({ type: 'UPDATE_FAVORITE_CATEGORIES', payload: { categories } });
  }, []);

  // Checkout action creators
  const setCheckoutStep = useCallback((step: CheckoutState['step']) => {
    dispatch({ type: 'SET_CHECKOUT_STEP', payload: { step } });
  }, []);

  const setShippingAddress = useCallback((address: Address) => {
    dispatch({ type: 'SET_SHIPPING_ADDRESS', payload: { address } });
  }, []);

  const setBillingAddress = useCallback((address: Address) => {
    dispatch({ type: 'SET_BILLING_ADDRESS', payload: { address } });
  }, []);

  const setUseSameAddress = useCallback((useSameAddress: boolean) => {
    dispatch({ type: 'SET_USE_SAME_ADDRESS', payload: { useSameAddress } });
  }, []);

  const setPaymentMethod = useCallback((method: CheckoutState['paymentMethod']) => {
    dispatch({ type: 'SET_PAYMENT_METHOD', payload: { method } });
  }, []);

  const setPaymentReference = useCallback((reference: string) => {
    dispatch({ type: 'SET_PAYMENT_REFERENCE', payload: { reference } });
  }, []);

  const setOrder = useCallback((order: Order) => {
    dispatch({ type: 'SET_ORDER', payload: { order } });
  }, []);

  const setCheckoutProcessing = useCallback((isProcessing: boolean) => {
    dispatch({ type: 'SET_CHECKOUT_PROCESSING', payload: { isProcessing } });
  }, []);

  const setCheckoutError = useCallback((field: keyof CheckoutState['errors'], error: string | undefined) => {
    dispatch({ type: 'SET_CHECKOUT_ERROR', payload: { field, error } });
  }, []);

  const clearCheckoutErrors = useCallback(() => {
    dispatch({ type: 'CLEAR_CHECKOUT_ERRORS' });
  }, []);

  const resetCheckout = useCallback(() => {
    dispatch({ type: 'RESET_CHECKOUT' });
  }, []);

  // Auto-cleanup notifications
  useEffect(() => {
    const activeNotifications = state.ui.notifications.filter(n => {
      const duration = n.duration || 5000;
      const elapsed = Date.now() - n.timestamp.getTime();
      return elapsed < duration;
    });

    if (activeNotifications.length !== state.ui.notifications.length) {
      // Remove expired notifications
      state.ui.notifications.forEach(notification => {
        const duration = notification.duration || 5000;
        const elapsed = Date.now() - notification.timestamp.getTime();
        if (elapsed >= duration) {
          removeNotification(notification.id);
        }
      });
    }
  }, [state.ui.notifications, removeNotification]);

  // Context value
  const contextValue: GlobalStateContextType = {
    state,
    dispatch,
    
    // Cart actions
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    toggleCart,
    setCartOpen,
    
    // UI actions
    toggleMobileMenu,
    setMobileMenuOpen,
    toggleFilterPanel,
    setFilterPanelOpen,
    addNotification,
    removeNotification,
    setLoading,
    setCartLoading,
    setCartOperation,
    
    // Preferences actions
    updateFilters,
    updateSortBy,
    updateViewMode,
    addToRecentlyViewed,
    updateFavoriteCategories,
    
    // Checkout actions
    setCheckoutStep,
    setShippingAddress,
    setBillingAddress,
    setUseSameAddress,
    setPaymentMethod,
    setPaymentReference,
    setOrder,
    setCheckoutProcessing,
    setCheckoutError,
    clearCheckoutErrors,
    resetCheckout,
  };

  // Show loading state while hydrating from storage
  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <GlobalStateContext.Provider value={contextValue}>
      {children}
    </GlobalStateContext.Provider>
  );
};

// Export context for advanced usage
export { GlobalStateContext };