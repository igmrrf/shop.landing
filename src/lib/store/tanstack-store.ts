import { useStore } from '@tanstack/react-store';
import { Store } from '@tanstack/store';
import type { Address, CheckoutState, FilterOptions, Order, Product } from '@/lib/types';
import { getInitialState } from './reducers';
import type {
  CartItem,
  CartState,
  GlobalState,
  Notification,
  SortOption,
  UIState,
  UserPreferencesState,
  ViewMode,
} from './types';

export const globalStore = new Store<GlobalState>(getInitialState());

export function useGlobalStore(): GlobalState;
export function useGlobalStore<T>(selector: (state: GlobalState) => T): T;
export function useGlobalStore<T>(selector?: (state: GlobalState) => T): T | GlobalState {
  return useStore(globalStore, (state) => (selector ? selector(state) : state));
}

export function useCartState(): CartState {
  return useStore(globalStore, (state) => state.cart);
}

export function useCheckoutState(): CheckoutState {
  return useStore(globalStore, (state) => state.checkout);
}

export function useUIState(): UIState {
  return useStore(globalStore, (state) => state.ui);
}

export function useUserPreferences(): UserPreferencesState {
  return useStore(globalStore, (state) => state.userPreferences);
}

function calculateCartTotals(items: CartItem[]): { totalItems: number; totalPrice: number } {
  let totalItems = 0;
  let totalPrice = 0;

  for (const item of items) {
    totalItems += item.quantity;
    totalPrice += item.product.price * item.quantity;
  }

  return { totalItems, totalPrice };
}

export const storeActions = {
  addToCart: (product: Product, quantity = 1) => {
    globalStore.setState((state) => {
      const existingItemIndex = state.cart.items.findIndex((item) => item.productId === product.id);

      let updatedItems: CartItem[];

      if (existingItemIndex > -1) {
        updatedItems = state.cart.items.map((item, index) => {
          if (index === existingItemIndex) {
            return {
              ...item,
              quantity: item.quantity + quantity,
            };
          }
          return item;
        });
      } else {
        const newItem: CartItem = {
          productId: product.id,
          product,
          quantity,
          addedAt: new Date(),
        };
        updatedItems = [...state.cart.items, newItem];
      }

      const { totalItems, totalPrice } = calculateCartTotals(updatedItems);

      return {
        ...state,
        cart: {
          ...state.cart,
          items: updatedItems,
          totalItems,
          totalPrice,
        },
      };
    });
  },

  removeFromCart: (productId: string) => {
    globalStore.setState((state) => {
      const updatedItems = state.cart.items.filter((item) => item.productId !== productId);
      const { totalItems, totalPrice } = calculateCartTotals(updatedItems);

      return {
        ...state,
        cart: {
          ...state.cart,
          items: updatedItems,
          totalItems,
          totalPrice,
        },
      };
    });
  },

  updateCartItemQuantity: (productId: string, quantity: number) => {
    globalStore.setState((state) => {
      let updatedItems: CartItem[];

      if (quantity <= 0) {
        updatedItems = state.cart.items.filter((item) => item.productId !== productId);
      } else {
        updatedItems = state.cart.items.map((item) => {
          if (item.productId === productId) {
            return { ...item, quantity };
          }
          return item;
        });
      }

      const { totalItems, totalPrice } = calculateCartTotals(updatedItems);

      return {
        ...state,
        cart: {
          ...state.cart,
          items: updatedItems,
          totalItems,
          totalPrice,
        },
      };
    });
  },

  clearCart: () => {
    globalStore.setState((state) => ({
      ...state,
      cart: {
        ...state.cart,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      },
    }));
  },

  toggleCart: () => {
    globalStore.setState((state) => ({
      ...state,
      cart: {
        ...state.cart,
        isOpen: !state.cart.isOpen,
      },
      ui: {
        ...state.ui,
        isCartOpen: !state.ui.isCartOpen,
      },
    }));
  },

  setCartOpen: (isOpen: boolean) => {
    globalStore.setState((state) => ({
      ...state,
      cart: {
        ...state.cart,
        isOpen,
      },
      ui: {
        ...state.ui,
        isCartOpen: isOpen,
      },
    }));
  },

  toggleMobileMenu: () => {
    globalStore.setState((state) => ({
      ...state,
      ui: {
        ...state.ui,
        isMobileMenuOpen: !state.ui.isMobileMenuOpen,
      },
    }));
  },

  setMobileMenuOpen: (isOpen: boolean) => {
    globalStore.setState((state) => ({
      ...state,
      ui: {
        ...state.ui,
        isMobileMenuOpen: isOpen,
      },
    }));
  },

  toggleFilterPanel: () => {
    globalStore.setState((state) => ({
      ...state,
      ui: {
        ...state.ui,
        isFilterPanelOpen: !state.ui.isFilterPanelOpen,
      },
    }));
  },

  setFilterPanelOpen: (isOpen: boolean) => {
    globalStore.setState((state) => ({
      ...state,
      ui: {
        ...state.ui,
        isFilterPanelOpen: isOpen,
      },
    }));
  },

  addNotification: (notificationData: Omit<Notification, 'id' | 'timestamp'>) => {
    const notification: Notification = {
      ...notificationData,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };

    globalStore.setState((state) => ({
      ...state,
      ui: {
        ...state.ui,
        notifications: [...state.ui.notifications, notification],
      },
    }));
  },

  removeNotification: (notificationId: string) => {
    globalStore.setState((state) => ({
      ...state,
      ui: {
        ...state.ui,
        notifications: state.ui.notifications.filter(
          (notification) => notification.id !== notificationId,
        ),
      },
    }));
  },

  setLoading: (isLoading: boolean) => {
    globalStore.setState((state) => ({
      ...state,
      ui: {
        ...state.ui,
        isLoading,
      },
    }));
  },

  setCartLoading: (isLoading: boolean) => {
    globalStore.setState((state) => ({
      ...state,
      ui: {
        ...state.ui,
        cartLoading: isLoading,
      },
    }));
  },

  setCartOperation: (productId: string, operation: 'adding' | 'removing' | 'updating' | null) => {
    globalStore.setState((state) => {
      const updatedOperations = { ...state.ui.cartOperations };

      if (operation === null) {
        delete updatedOperations[productId];
      } else {
        updatedOperations[productId] = operation;
      }

      return {
        ...state,
        ui: {
          ...state.ui,
          cartOperations: updatedOperations,
        },
      };
    });
  },

  updateFilters: (filters: FilterOptions) => {
    globalStore.setState((state) => ({
      ...state,
      userPreferences: {
        ...state.userPreferences,
        filters,
      },
    }));
  },

  updateSortBy: (sortBy: SortOption) => {
    globalStore.setState((state) => ({
      ...state,
      userPreferences: {
        ...state.userPreferences,
        sortBy,
      },
    }));
  },

  updateViewMode: (viewMode: ViewMode) => {
    globalStore.setState((state) => ({
      ...state,
      userPreferences: {
        ...state.userPreferences,
        viewMode,
      },
    }));
  },

  addToRecentlyViewed: (productId: string) => {
    globalStore.setState((state) => {
      const filtered = state.userPreferences.recentlyViewed.filter((id) => id !== productId);
      const updatedRecentlyViewed = [productId, ...filtered].slice(0, 10);

      return {
        ...state,
        userPreferences: {
          ...state.userPreferences,
          recentlyViewed: updatedRecentlyViewed,
          lastVisited: new Date(),
        },
      };
    });
  },

  updateFavoriteCategories: (categories: string[]) => {
    globalStore.setState((state) => ({
      ...state,
      userPreferences: {
        ...state.userPreferences,
        favoriteCategories: categories,
      },
    }));
  },

  setCheckoutStep: (step: CheckoutState['step']) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        step,
      },
    }));
  },

  setShippingAddress: (shippingAddress: Address) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        shippingAddress,
      },
    }));
  },

  setBillingAddress: (billingAddress: Address) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        billingAddress,
      },
    }));
  },

  setUseSameAddress: (useSameAddress: boolean) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        useSameAddress,
      },
    }));
  },

  setPaymentMethod: (paymentMethod: CheckoutState['paymentMethod']) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        paymentMethod,
      },
    }));
  },

  setPaymentReference: (paymentReference: string) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        paymentReference,
      },
    }));
  },

  setOrder: (order: Order) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        order,
      },
    }));
  },

  setCheckoutProcessing: (isProcessing: boolean) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        isProcessing,
      },
    }));
  },

  setCheckoutError: (field: keyof CheckoutState['errors'], error: string | undefined) => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        errors: {
          ...state.checkout.errors,
          [field]: error,
        },
      },
    }));
  },

  clearCheckoutErrors: () => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        ...state.checkout,
        errors: {},
      },
    }));
  },

  resetCheckout: () => {
    globalStore.setState((state) => ({
      ...state,
      checkout: {
        step: 'shipping',
        shippingAddress: null,
        billingAddress: null,
        useSameAddress: true,
        paymentMethod: null,
        paymentReference: null,
        order: null,
        isProcessing: false,
        errors: {},
      },
    }));
  },

  hydrateState: (persistedState: Partial<GlobalState>) => {
    globalStore.setState((state) => ({
      ...state,
      ...persistedState,
      isHydrated: true,
      cart: {
        ...state.cart,
        ...(persistedState.cart || {}),
      },
      userPreferences: {
        ...state.userPreferences,
        ...(persistedState.userPreferences || {}),
      },
      ui: {
        ...state.ui,
        ...(persistedState.ui || {}),
        notifications: [],
      },
      checkout: {
        ...state.checkout,
        ...(persistedState.checkout || {}),
      },
    }));
  },
};
