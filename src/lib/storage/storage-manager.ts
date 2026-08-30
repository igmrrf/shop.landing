import type { GlobalState } from '../store/types';
import { IndexedDBAdapter } from './indexeddb-adapter';
import { LocalStorageAdapter } from './localstorage-adapter';
import { STORAGE_KEYS, type StorageAdapter, StorageError } from './types';

/**
 * Storage manager that handles persistence with fallback strategy
 * Uses IndexedDB as primary storage with localStorage as fallback
 */
export class StorageManager {
  private primaryAdapter: IndexedDBAdapter;
  private fallbackAdapter: LocalStorageAdapter;
  private currentAdapter: StorageAdapter | null = null;
  private initPromise: Promise<void> | null = null;

  constructor() {
    // Initialize IndexedDB adapter
    this.primaryAdapter = new IndexedDBAdapter({
      dbName: 'premtech-store',
      version: 1,
      storeName: 'app-data',
    });

    // Initialize localStorage fallback
    this.fallbackAdapter = new LocalStorageAdapter('premtech-', 80);
  }

  /**
   * Initialize storage by determining which adapter to use
   */
  private async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      try {
        // Try IndexedDB first
        if (await this.primaryAdapter.isAvailable()) {
          this.currentAdapter = this.primaryAdapter;
          console.log('Using IndexedDB for storage');
          return;
        }
      } catch (error) {
        console.warn('IndexedDB initialization failed:', error);
      }

      try {
        // Fallback to localStorage
        if (await this.fallbackAdapter.isAvailable()) {
          this.currentAdapter = this.fallbackAdapter;
          console.log('Using localStorage for storage');
          return;
        }
      } catch (error) {
        console.warn('localStorage initialization failed:', error);
      }

      // If both fail, we'll operate in memory-only mode
      console.warn('No persistent storage available, using memory-only mode');
      this.currentAdapter = null;
    })();

    return this.initPromise;
  }

  /**
   * Get the current storage adapter
   */
  private async getAdapter(): Promise<StorageAdapter | null> {
    await this.init();
    return this.currentAdapter;
  }

  /**
   * Save global state to storage
   */
  async saveState(state: GlobalState): Promise<void> {
    const adapter = await this.getAdapter();
    if (!adapter) {
      // No persistent storage available
      return;
    }

    try {
      // Save different parts of state separately for better performance
      await Promise.all([
        adapter.set(STORAGE_KEYS.CART, state.cart),
        adapter.set(STORAGE_KEYS.USER_PREFERENCES, state.userPreferences),
        // Don't persist UI state as it should reset on page load
      ]);
    } catch (error) {
      console.error('Failed to save state:', error);

      // If it's a quota error, try to handle it
      if (error instanceof StorageError && error.code === 'QUOTA_EXCEEDED') {
        await this.handleQuotaExceeded();
        // Retry once after cleanup
        try {
          await Promise.all([
            adapter.set(STORAGE_KEYS.CART, state.cart),
            adapter.set(STORAGE_KEYS.USER_PREFERENCES, state.userPreferences),
          ]);
        } catch (retryError) {
          console.error('Failed to save state after cleanup:', retryError);
          throw retryError;
        }
      } else {
        throw error;
      }
    }
  }

  /**
   * Load global state from storage
   */
  async loadState(): Promise<Partial<GlobalState>> {
    const adapter = await this.getAdapter();
    if (!adapter) {
      // No persistent storage available, return empty state
      return {};
    }

    try {
      const [cart, userPreferences] = await Promise.all([
        adapter.get(STORAGE_KEYS.CART),
        adapter.get(STORAGE_KEYS.USER_PREFERENCES),
      ]);

      const loadedState: Partial<GlobalState> = {};

      if (cart) {
        // Validate cart data structure
        if (this.isValidCartState(cart)) {
          loadedState.cart = cart;
        } else {
          console.warn('Invalid cart data found in storage, ignoring');
        }
      }

      if (userPreferences) {
        // Validate user preferences data structure
        if (this.isValidUserPreferencesState(userPreferences)) {
          loadedState.userPreferences = userPreferences;
        } else {
          console.warn('Invalid user preferences data found in storage, ignoring');
        }
      }

      return loadedState;
    } catch (error) {
      console.error('Failed to load state:', error);

      if (error instanceof StorageError && error.code === 'CORRUPTED') {
        // Clear corrupted data
        await this.clearState();
      }

      // Return empty state on error
      return {};
    }
  }

  /**
   * Clear all stored state
   */
  async clearState(): Promise<void> {
    const adapter = await this.getAdapter();
    if (!adapter) {
      return;
    }

    try {
      await Promise.all([
        adapter.remove(STORAGE_KEYS.CART),
        adapter.remove(STORAGE_KEYS.USER_PREFERENCES),
      ]);
    } catch (error) {
      console.error('Failed to clear state:', error);
      throw error;
    }
  }

  /**
   * Handle quota exceeded errors
   */
  private async handleQuotaExceeded(): Promise<void> {
    const adapter = await this.getAdapter();
    if (!adapter) {
      return;
    }

    try {
      // Try to get storage info and clean up if possible
      const storageInfo = await adapter.getStorageInfo();
      console.warn('Storage quota exceeded:', storageInfo);

      // If using localStorage adapter, it has built-in cleanup
      if (adapter instanceof LocalStorageAdapter) {
        // The localStorage adapter will handle cleanup automatically
        return;
      }

      // For IndexedDB, we might need to implement cleanup logic
      // For now, we'll just log the issue
      console.warn('Consider implementing cleanup strategy for IndexedDB');
    } catch (error) {
      console.error('Failed to handle quota exceeded:', error);
    }
  }

  /**
   * Validate cart state structure
   */
  private isValidCartState(data: unknown): data is GlobalState['cart'] {
    if (!data || typeof data !== 'object') {
      return false;
    }
    const candidate = data as Record<string, unknown>;
    return (
      Array.isArray(candidate.items) &&
      typeof candidate.totalItems === 'number' &&
      typeof candidate.totalPrice === 'number' &&
      typeof candidate.isOpen === 'boolean'
    );
  }

  /**
   * Validate user preferences state structure
   */
  private isValidUserPreferencesState(data: unknown): data is GlobalState['userPreferences'] {
    if (!data || typeof data !== 'object') {
      return false;
    }
    const candidate = data as Record<string, unknown>;
    return (
      candidate.filters !== null &&
      typeof candidate.filters === 'object' &&
      typeof candidate.sortBy === 'string' &&
      typeof candidate.viewMode === 'string' &&
      Array.isArray(candidate.recentlyViewed) &&
      Array.isArray(candidate.favoriteCategories)
    );
  }

  /**
   * Get storage information
   */
  async getStorageInfo() {
    const adapter = await this.getAdapter();
    if (!adapter) {
      return null;
    }

    try {
      return await adapter.getStorageInfo();
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return null;
    }
  }

  /**
   * Check if storage is available
   */
  async isStorageAvailable(): Promise<boolean> {
    const adapter = await this.getAdapter();
    return adapter !== null;
  }

  /**
   * Get the type of storage being used
   */
  async getStorageType(): Promise<'indexeddb' | 'localstorage' | 'memory'> {
    const adapter = await this.getAdapter();

    if (!adapter) {
      return 'memory';
    }

    if (adapter instanceof IndexedDBAdapter) {
      return 'indexeddb';
    }

    if (adapter instanceof LocalStorageAdapter) {
      return 'localstorage';
    }

    return 'memory';
  }
}

// Create singleton instance
export const storageManager = new StorageManager();
