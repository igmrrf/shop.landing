import { useCallback, useEffect, useRef } from 'react';
import type { GlobalState } from '../store/types';
import { storageManager } from './storage-manager';

/**
 * Debounce utility for storage operations
 */
function useDebounce<Args extends unknown[]>(
  callback: (...args: Args) => void | Promise<void>,
  delay: number,
): (...args: Args) => void {
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  return useCallback(
    (...args: Args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        void callback(...args);
      }, delay);
    },
    [callback, delay],
  );
}

/**
 * Hook for persisting state changes to storage
 */
export function usePersistState(state: GlobalState) {
  const previousStateRef = useRef<GlobalState>(state);

  // Debounced save function to avoid excessive storage writes
  const debouncedSave = useDebounce(async (stateToSave: GlobalState) => {
    try {
      await storageManager.saveState(stateToSave);
    } catch (error) {
      console.error('Failed to persist state:', error);
    }
  }, 500); // 500ms debounce

  useEffect(() => {
    const previousState = previousStateRef.current;

    // Check if relevant parts of state have changed
    const cartChanged = JSON.stringify(previousState.cart) !== JSON.stringify(state.cart);
    const preferencesChanged =
      JSON.stringify(previousState.userPreferences) !== JSON.stringify(state.userPreferences);

    if (cartChanged || preferencesChanged) {
      debouncedSave(state);
      previousStateRef.current = state;
    }
  }, [state, debouncedSave]);
}

/**
 * Hook for loading persisted state on application startup
 */
export function useHydrateState(): {
  loadPersistedState: () => Promise<Partial<GlobalState>>;
  isStorageAvailable: boolean | null;
  storageType: 'indexeddb' | 'localstorage' | 'memory' | null;
} {
  const isStorageAvailableRef = useRef<boolean | null>(null);
  const storageTypeRef = useRef<'indexeddb' | 'localstorage' | 'memory' | null>(null);

  const loadPersistedState = useCallback(async (): Promise<Partial<GlobalState>> => {
    try {
      // Check storage availability and type
      const [isAvailable, storageType] = await Promise.all([
        storageManager.isStorageAvailable(),
        storageManager.getStorageType(),
      ]);

      isStorageAvailableRef.current = isAvailable;
      storageTypeRef.current = storageType;

      if (!isAvailable) {
        console.log('No persistent storage available');
        return {};
      }

      console.log(`Loading state from ${storageType} storage`);
      const persistedState = await storageManager.loadState();

      // Validate and sanitize loaded state
      const sanitizedState = sanitizeLoadedState(persistedState);

      if (Object.keys(sanitizedState).length > 0) {
        console.log('Successfully loaded persisted state');
      }

      return sanitizedState;
    } catch (error) {
      console.error('Failed to load persisted state:', error);
      return {};
    }
  }, []);

  return {
    loadPersistedState,
    isStorageAvailable: isStorageAvailableRef.current,
    storageType: storageTypeRef.current,
  };
}

/**
 * Hook for managing storage cleanup and maintenance
 */
export function useStorageManagement() {
  const clearStorage = useCallback(async () => {
    try {
      await storageManager.clearState();
      console.log('Storage cleared successfully');
    } catch (error) {
      console.error('Failed to clear storage:', error);
      throw error;
    }
  }, []);

  const getStorageInfo = useCallback(async () => {
    try {
      return await storageManager.getStorageInfo();
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return null;
    }
  }, []);

  const getStorageType = useCallback(async () => {
    try {
      return await storageManager.getStorageType();
    } catch (error) {
      console.error('Failed to get storage type:', error);
      return 'memory';
    }
  }, []);

  return {
    clearStorage,
    getStorageInfo,
    getStorageType,
  };
}

/**
 * Sanitize loaded state to ensure data integrity
 */
function sanitizeLoadedState(state: Partial<GlobalState>): Partial<GlobalState> {
  const sanitized: Partial<GlobalState> = {};

  // Sanitize cart state
  if (state.cart) {
    const cart = state.cart;
    if (Array.isArray(cart.items)) {
      // Filter out invalid cart items
      const validItems = cart.items.filter(
        (item) =>
          item &&
          typeof item.productId === 'string' &&
          item.product &&
          typeof item.product.id === 'string' &&
          typeof item.quantity === 'number' &&
          item.quantity > 0,
      );

      // Recalculate totals to ensure consistency
      const totalItems = validItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = validItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      );

      sanitized.cart = {
        ...cart,
        items: validItems,
        totalItems,
        totalPrice,
        isOpen: false, // Always start with cart closed
      };
    }
  }

  // Sanitize user preferences
  if (state.userPreferences) {
    const prefs = state.userPreferences;

    sanitized.userPreferences = {
      filters: prefs.filters || {
        brands: [],
        categories: [],
        conditions: [],
        priceRange: [0, 10000],
      },
      sortBy: prefs.sortBy || 'newest',
      viewMode: prefs.viewMode || 'grid',
      recentlyViewed: Array.isArray(prefs.recentlyViewed) ? prefs.recentlyViewed.slice(0, 10) : [],
      favoriteCategories: Array.isArray(prefs.favoriteCategories) ? prefs.favoriteCategories : [],
      lastVisited: prefs.lastVisited ? new Date(prefs.lastVisited) : new Date(),
    };
  }

  return sanitized;
}

/**
 * Hook for handling storage errors and recovery
 */
export function useStorageErrorHandling() {
  const handleStorageError = useCallback((error: Error, operation: string) => {
    console.error(`Storage ${operation} failed:`, error);

    // You could dispatch a notification here or trigger error recovery
    // For now, we'll just log the error

    // In a real app, you might want to:
    // 1. Show a user notification
    // 2. Attempt recovery strategies
    // 3. Fall back to memory-only mode
    // 4. Report the error to monitoring services
  }, []);

  return { handleStorageError };
}
