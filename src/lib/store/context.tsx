'use client';

import { useStore } from '@tanstack/react-store';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { useHydrateState, usePersistState } from '@/lib/storage';
import { globalStore, storeActions } from './tanstack-store';
import type { GlobalState, GlobalStateAction, GlobalStateContextType } from './types';

const GlobalStateContext = createContext<GlobalStateContextType | undefined>(undefined);

export function useGlobalState(): GlobalStateContextType {
  const context = useContext(GlobalStateContext);
  if (!context) {
    throw new Error('useGlobalState must be used within a GlobalStateProvider');
  }
  return context;
}

interface GlobalStateProviderProperties {
  children: ReactNode;
  initialState?: Partial<GlobalState>;
}

export function GlobalStateProvider({ children, initialState }: GlobalStateProviderProperties) {
  const [isHydrated, setIsHydrated] = useState(false);
  const { loadPersistedState } = useHydrateState();
  const state = useStore(globalStore);

  usePersistState(state);

  useEffect(() => {
    if (initialState) {
      storeActions.hydrateState(initialState);
    }

    const hydrateFromStorage = async () => {
      try {
        const persistedState = await loadPersistedState();
        if (Object.keys(persistedState).length > 0) {
          storeActions.hydrateState(persistedState);
        }
      } catch (error) {
        console.error('Failed to hydrate state from storage:', error);
        storeActions.addNotification({
          type: 'warning',
          title: 'Storage Error',
          message: 'Unable to restore your previous session. Starting fresh.',
          duration: 5000,
        });
      } finally {
        setIsHydrated(true);
      }
    };

    hydrateFromStorage();
  }, [loadPersistedState, initialState]);

  const dispatch = (action: GlobalStateAction) => {
    switch (action.type) {
      case 'ADD_TO_CART':
        storeActions.addToCart(action.payload.product, action.payload.quantity);
        break;
      case 'REMOVE_FROM_CART':
        storeActions.removeFromCart(action.payload.productId);
        break;
      case 'UPDATE_CART_ITEM_QUANTITY':
        storeActions.updateCartItemQuantity(action.payload.productId, action.payload.quantity);
        break;
      case 'CLEAR_CART':
        storeActions.clearCart();
        break;
      case 'TOGGLE_CART':
        storeActions.toggleCart();
        break;
      case 'SET_CART_OPEN':
        storeActions.setCartOpen(action.payload.isOpen);
        break;
      case 'TOGGLE_MOBILE_MENU':
        storeActions.toggleMobileMenu();
        break;
      case 'SET_MOBILE_MENU_OPEN':
        storeActions.setMobileMenuOpen(action.payload.isOpen);
        break;
      case 'TOGGLE_FILTER_PANEL':
        storeActions.toggleFilterPanel();
        break;
      case 'SET_FILTER_PANEL_OPEN':
        storeActions.setFilterPanelOpen(action.payload.isOpen);
        break;
      case 'ADD_NOTIFICATION':
        storeActions.addNotification(action.payload.notification);
        break;
      case 'REMOVE_NOTIFICATION':
        storeActions.removeNotification(action.payload.id);
        break;
      case 'SET_LOADING':
        storeActions.setLoading(action.payload.isLoading);
        break;
      case 'SET_CART_LOADING':
        storeActions.setCartLoading(action.payload.isLoading);
        break;
      case 'SET_CART_OPERATION':
        storeActions.setCartOperation(action.payload.productId, action.payload.operation);
        break;
      case 'UPDATE_FILTERS':
        storeActions.updateFilters(action.payload.filters);
        break;
      case 'UPDATE_SORT_BY':
        storeActions.updateSortBy(action.payload.sortBy);
        break;
      case 'UPDATE_VIEW_MODE':
        storeActions.updateViewMode(action.payload.viewMode);
        break;
      case 'ADD_TO_RECENTLY_VIEWED':
        storeActions.addToRecentlyViewed(action.payload.productId);
        break;
      case 'UPDATE_FAVORITE_CATEGORIES':
        storeActions.updateFavoriteCategories(action.payload.categories);
        break;
      case 'SET_CHECKOUT_STEP':
        storeActions.setCheckoutStep(action.payload.step);
        break;
      case 'SET_SHIPPING_ADDRESS':
        storeActions.setShippingAddress(action.payload.address);
        break;
      case 'SET_BILLING_ADDRESS':
        storeActions.setBillingAddress(action.payload.address);
        break;
      case 'SET_USE_SAME_ADDRESS':
        storeActions.setUseSameAddress(action.payload.useSameAddress);
        break;
      case 'SET_PAYMENT_METHOD':
        storeActions.setPaymentMethod(action.payload.method);
        break;
      case 'SET_PAYMENT_REFERENCE':
        storeActions.setPaymentReference(action.payload.reference);
        break;
      case 'SET_ORDER':
        storeActions.setOrder(action.payload.order);
        break;
      case 'SET_CHECKOUT_PROCESSING':
        storeActions.setCheckoutProcessing(action.payload.isProcessing);
        break;
      case 'SET_CHECKOUT_ERROR':
        storeActions.setCheckoutError(action.payload.field, action.payload.error);
        break;
      case 'CLEAR_CHECKOUT_ERRORS':
        storeActions.clearCheckoutErrors();
        break;
      case 'RESET_CHECKOUT':
        storeActions.resetCheckout();
        break;
      case 'HYDRATE_STATE':
        storeActions.hydrateState(action.payload.state);
        break;
      case 'RESET_STATE':
        storeActions.resetCheckout();
        storeActions.clearCart();
        break;
    }
  };

  const contextValue: GlobalStateContextType = {
    state,
    dispatch,
    ...storeActions,
  };

  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return <GlobalStateContext.Provider value={contextValue}>{children}</GlobalStateContext.Provider>;
}

export { GlobalStateContext };
