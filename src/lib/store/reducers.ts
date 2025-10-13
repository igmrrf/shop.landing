import { GlobalState, GlobalStateAction, CartItem, Notification } from './types';
import { CheckoutState } from '@/lib/types';
import { generateId, validateCartItem, checkProductAvailability, validateCartLimits } from '@/lib/utils';

// Helper function to calculate cart totals
const calculateCartTotals = (items: CartItem[]) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  return { totalItems, totalPrice };
};

// Cart reducer
export const cartReducer = (state: GlobalState['cart'], action: GlobalStateAction): GlobalState['cart'] => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const { product, quantity = 1 } = action.payload;
      
      // Validate the item before adding
      const validation = validateCartItem(product, quantity);
      if (!validation.isValid) {
        console.warn('Failed to add item to cart:', validation.error);
        return state; // Return unchanged state if validation fails
      }

      // Check product availability
      const availability = checkProductAvailability(product);
      if (!availability.isAvailable) {
        console.warn('Product not available:', availability.message);
        return state; // Return unchanged state if product is not available
      }

      const existingItemIndex = state.items.findIndex(item => item.productId === product.id);
      
      let newItems: CartItem[];
      if (existingItemIndex >= 0) {
        // Update existing item quantity with validation
        const existingItem = state.items[existingItemIndex];
        const newQuantity = existingItem.quantity + quantity;
        
        // Validate the new total quantity
        const quantityValidation = validateCartItem(product, newQuantity);
        if (!quantityValidation.isValid) {
          console.warn('Failed to update cart item quantity:', quantityValidation.error);
          return state;
        }

        newItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: newQuantity }
            : item
        );
      } else {
        // Add new item
        const newItem: CartItem = {
          productId: product.id,
          product,
          quantity,
          addedAt: new Date(),
        };
        newItems = [...state.items, newItem];
      }
      
      const { totalItems, totalPrice } = calculateCartTotals(newItems);
      
      // Validate cart limits
      const limitsValidation = validateCartLimits(totalItems, totalPrice);
      if (!limitsValidation.isValid) {
        console.warn('Cart limits exceeded:', limitsValidation.warnings);
        // Still allow the operation but log warnings
      }

      return {
        ...state,
        items: newItems,
        totalItems,
        totalPrice,
      };
    }
    
    case 'REMOVE_FROM_CART': {
      const { productId } = action.payload;
      const newItems = state.items.filter(item => item.productId !== productId);
      const { totalItems, totalPrice } = calculateCartTotals(newItems);
      
      return {
        ...state,
        items: newItems,
        totalItems,
        totalPrice,
      };
    }
    
    case 'UPDATE_CART_ITEM_QUANTITY': {
      const { productId, quantity } = action.payload;
      
      if (quantity <= 0) {
        // Remove item if quantity is 0 or negative
        const newItems = state.items.filter(item => item.productId !== productId);
        const { totalItems, totalPrice } = calculateCartTotals(newItems);
        return {
          ...state,
          items: newItems,
          totalItems,
          totalPrice,
        };
      }

      // Find the item to validate
      const existingItem = state.items.find(item => item.productId === productId);
      if (!existingItem) {
        console.warn('Item not found in cart:', productId);
        return state;
      }

      // Validate the new quantity
      const validation = validateCartItem(existingItem.product, quantity);
      if (!validation.isValid) {
        console.warn('Failed to update cart item quantity:', validation.error);
        return state;
      }

      // Check product availability
      const availability = checkProductAvailability(existingItem.product);
      if (!availability.isAvailable) {
        console.warn('Product no longer available:', availability.message);
        // Remove the item from cart if it's no longer available
        const newItems = state.items.filter(item => item.productId !== productId);
        const { totalItems, totalPrice } = calculateCartTotals(newItems);
        return {
          ...state,
          items: newItems,
          totalItems,
          totalPrice,
        };
      }
      
      const newItems = state.items.map(item =>
        item.productId === productId
          ? { ...item, quantity }
          : item
      );
      
      const { totalItems, totalPrice } = calculateCartTotals(newItems);
      
      // Validate cart limits
      const limitsValidation = validateCartLimits(totalItems, totalPrice);
      if (!limitsValidation.isValid) {
        console.warn('Cart limits exceeded:', limitsValidation.warnings);
      }

      return {
        ...state,
        items: newItems,
        totalItems,
        totalPrice,
      };
    }
    
    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      };
    
    case 'TOGGLE_CART':
      return {
        ...state,
        isOpen: !state.isOpen,
      };
    
    case 'SET_CART_OPEN':
      return {
        ...state,
        isOpen: action.payload.isOpen,
      };
    
    default:
      return state;
  }
};

// User preferences reducer
export const userPreferencesReducer = (
  state: GlobalState['userPreferences'], 
  action: GlobalStateAction
): GlobalState['userPreferences'] => {
  switch (action.type) {
    case 'UPDATE_FILTERS':
      return {
        ...state,
        filters: action.payload.filters,
      };
    
    case 'UPDATE_SORT_BY':
      return {
        ...state,
        sortBy: action.payload.sortBy,
      };
    
    case 'UPDATE_VIEW_MODE':
      return {
        ...state,
        viewMode: action.payload.viewMode,
      };
    
    case 'ADD_TO_RECENTLY_VIEWED': {
      const { productId } = action.payload;
      const newRecentlyViewed = [
        productId,
        ...state.recentlyViewed.filter(id => id !== productId)
      ].slice(0, 10); // Keep only last 10 items
      
      return {
        ...state,
        recentlyViewed: newRecentlyViewed,
      };
    }
    
    case 'UPDATE_FAVORITE_CATEGORIES':
      return {
        ...state,
        favoriteCategories: action.payload.categories,
      };
    
    default:
      return state;
  }
};

// UI reducer
export const uiReducer = (state: GlobalState['ui'], action: GlobalStateAction): GlobalState['ui'] => {
  switch (action.type) {
    case 'TOGGLE_MOBILE_MENU':
      return {
        ...state,
        isMobileMenuOpen: !state.isMobileMenuOpen,
      };
    
    case 'SET_MOBILE_MENU_OPEN':
      return {
        ...state,
        isMobileMenuOpen: action.payload.isOpen,
      };
    
    case 'TOGGLE_FILTER_PANEL':
      return {
        ...state,
        isFilterPanelOpen: !state.isFilterPanelOpen,
      };
    
    case 'SET_FILTER_PANEL_OPEN':
      return {
        ...state,
        isFilterPanelOpen: action.payload.isOpen,
      };
    
    case 'ADD_NOTIFICATION': {
      const notification: Notification = {
        ...action.payload.notification,
        id: generateId(),
        timestamp: new Date(),
      };
      
      return {
        ...state,
        notifications: [...state.notifications, notification],
      };
    }
    
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload.id),
      };
    
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload.isLoading,
      };
    
    case 'SET_CART_LOADING':
      return {
        ...state,
        cartLoading: action.payload.isLoading,
      };
    
    case 'SET_CART_OPERATION': {
      const { productId, operation } = action.payload;
      const newOperations = { ...state.cartOperations };
      
      if (operation === null) {
        delete newOperations[productId];
      } else {
        newOperations[productId] = operation;
      }
      
      return {
        ...state,
        cartOperations: newOperations,
      };
    }
    
    default:
      return state;
  }
};

// Checkout reducer
export const checkoutReducer = (state: GlobalState['checkout'], action: GlobalStateAction): GlobalState['checkout'] => {
  switch (action.type) {
    case 'SET_CHECKOUT_STEP':
      return {
        ...state,
        step: action.payload.step,
      };
    
    case 'SET_SHIPPING_ADDRESS':
      return {
        ...state,
        shippingAddress: action.payload.address,
      };
    
    case 'SET_BILLING_ADDRESS':
      return {
        ...state,
        billingAddress: action.payload.address,
      };
    
    case 'SET_USE_SAME_ADDRESS':
      return {
        ...state,
        useSameAddress: action.payload.useSameAddress,
        billingAddress: action.payload.useSameAddress ? state.shippingAddress : state.billingAddress,
      };
    
    case 'SET_PAYMENT_METHOD':
      return {
        ...state,
        paymentMethod: action.payload.method,
      };
    
    case 'SET_PAYMENT_REFERENCE':
      return {
        ...state,
        paymentReference: action.payload.reference,
      };
    
    case 'SET_ORDER':
      return {
        ...state,
        order: action.payload.order,
      };
    
    case 'SET_CHECKOUT_PROCESSING':
      return {
        ...state,
        isProcessing: action.payload.isProcessing,
      };
    
    case 'SET_CHECKOUT_ERROR':
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.payload.field]: action.payload.error,
        },
      };
    
    case 'CLEAR_CHECKOUT_ERRORS':
      return {
        ...state,
        errors: {},
      };
    
    case 'RESET_CHECKOUT':
      return getInitialCheckoutState();
    
    default:
      return state;
  }
};

// Initial checkout state factory
export const getInitialCheckoutState = (): CheckoutState => ({
  step: 'shipping',
  shippingAddress: null,
  billingAddress: null,
  useSameAddress: true,
  paymentMethod: null,
  paymentReference: null,
  order: null,
  isProcessing: false,
  errors: {},
});

// Main global state reducer
export const globalStateReducer = (state: GlobalState, action: GlobalStateAction): GlobalState => {
  switch (action.type) {
    case 'HYDRATE_STATE':
      return {
        ...state,
        ...action.payload.state,
      };
    
    case 'RESET_STATE':
      return getInitialState();
    
    default:
      return {
        cart: cartReducer(state.cart, action),
        userPreferences: userPreferencesReducer(state.userPreferences, action),
        ui: uiReducer(state.ui, action),
        checkout: checkoutReducer(state.checkout, action),
      };
  }
};

// Initial state factory
export const getInitialState = (): GlobalState => ({
  cart: {
    items: [],
    totalItems: 0,
    totalPrice: 0,
    isOpen: false,
  },
  userPreferences: {
    filters: {
      brands: [],
      categories: [],
      conditions: [],
      priceRange: [0, 10000],
    },
    sortBy: 'newest',
    viewMode: 'grid',
    recentlyViewed: [],
    favoriteCategories: [],
    lastVisited: new Date(),
  },
  ui: {
    isMobileMenuOpen: false,
    isFilterPanelOpen: false,
    isCartOpen: false,
    notifications: [],
    isLoading: false,
    cartLoading: false,
    cartOperations: {},
  },
  checkout: getInitialCheckoutState(),
});