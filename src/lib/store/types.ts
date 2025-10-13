import { Product, FilterOptions } from '@/lib/types';

// Cart-related types
export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  addedAt: Date;
}

export interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
}

// User preferences types
export type SortOption = 'price-asc' | 'price-desc' | 'name' | 'newest';
export type ViewMode = 'grid' | 'list';

export interface UserPreferencesState {
  filters: FilterOptions;
  sortBy: SortOption;
  viewMode: ViewMode;
  recentlyViewed: string[]; // Product IDs
  favoriteCategories: string[];
  lastVisited: Date;
}

// UI state types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
  timestamp: Date;
}

export interface UIState {
  isMobileMenuOpen: boolean;
  isFilterPanelOpen: boolean;
  isCartOpen: boolean;
  notifications: Notification[];
  isLoading: boolean;
  cartLoading: boolean;
  cartOperations: {
    [productId: string]: 'adding' | 'removing' | 'updating';
  };
}

// Global state structure
export interface GlobalState {
  cart: CartState;
  userPreferences: UserPreferencesState;
  ui: UIState;
}

// Action types for state management
export type GlobalStateAction =
  // Cart actions
  | { type: 'ADD_TO_CART'; payload: { product: Product; quantity?: number } }
  | { type: 'REMOVE_FROM_CART'; payload: { productId: string } }
  | { type: 'UPDATE_CART_ITEM_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'TOGGLE_CART' }
  | { type: 'SET_CART_OPEN'; payload: { isOpen: boolean } }
  
  // User preferences actions
  | { type: 'UPDATE_FILTERS'; payload: { filters: FilterOptions } }
  | { type: 'UPDATE_SORT_BY'; payload: { sortBy: SortOption } }
  | { type: 'UPDATE_VIEW_MODE'; payload: { viewMode: ViewMode } }
  | { type: 'ADD_TO_RECENTLY_VIEWED'; payload: { productId: string } }
  | { type: 'UPDATE_FAVORITE_CATEGORIES'; payload: { categories: string[] } }
  
  // UI actions
  | { type: 'TOGGLE_MOBILE_MENU' }
  | { type: 'SET_MOBILE_MENU_OPEN'; payload: { isOpen: boolean } }
  | { type: 'TOGGLE_FILTER_PANEL' }
  | { type: 'SET_FILTER_PANEL_OPEN'; payload: { isOpen: boolean } }
  | { type: 'ADD_NOTIFICATION'; payload: { notification: Omit<Notification, 'id' | 'timestamp'> } }
  | { type: 'REMOVE_NOTIFICATION'; payload: { id: string } }
  | { type: 'SET_LOADING'; payload: { isLoading: boolean } }
  | { type: 'SET_CART_LOADING'; payload: { isLoading: boolean } }
  | { type: 'SET_CART_OPERATION'; payload: { productId: string; operation: 'adding' | 'removing' | 'updating' | null } }
  
  // State hydration
  | { type: 'HYDRATE_STATE'; payload: { state: Partial<GlobalState> } }
  | { type: 'RESET_STATE' };

// Context type
export interface GlobalStateContextType {
  state: GlobalState;
  dispatch: React.Dispatch<GlobalStateAction>;
  
  // Cart actions
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartItemQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (isOpen: boolean) => void;
  
  // UI actions
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (isOpen: boolean) => void;
  toggleFilterPanel: () => void;
  setFilterPanelOpen: (isOpen: boolean) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  setLoading: (isLoading: boolean) => void;
  setCartLoading: (isLoading: boolean) => void;
  setCartOperation: (productId: string, operation: 'adding' | 'removing' | 'updating' | null) => void;
  
  // Preferences actions
  updateFilters: (filters: FilterOptions) => void;
  updateSortBy: (sortBy: SortOption) => void;
  updateViewMode: (viewMode: ViewMode) => void;
  addToRecentlyViewed: (productId: string) => void;
  updateFavoriteCategories: (categories: string[]) => void;
}