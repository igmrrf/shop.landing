// Storage adapter interface and related types

export interface StorageAdapter {
  /**
   * Get a value from storage by key
   * @param key - The storage key
   * @returns Promise resolving to the stored value or null if not found
   */
  get<T>(key: string): Promise<T | null>;

  /**
   * Set a value in storage
   * @param key - The storage key
   * @param value - The value to store
   * @returns Promise resolving when the operation completes
   */
  set<T>(key: string, value: T): Promise<void>;

  /**
   * Remove a value from storage
   * @param key - The storage key
   * @returns Promise resolving when the operation completes
   */
  remove(key: string): Promise<void>;

  /**
   * Clear all values from storage
   * @returns Promise resolving when the operation completes
   */
  clear(): Promise<void>;

  /**
   * Check if the storage adapter is available
   * @returns Promise resolving to true if available, false otherwise
   */
  isAvailable(): Promise<boolean>;

  /**
   * Get storage usage information
   * @returns Promise resolving to storage usage stats
   */
  getStorageInfo(): Promise<StorageInfo>;
}

export interface StorageInfo {
  used: number; // Bytes used
  available: number; // Bytes available
  quota: number; // Total quota in bytes
  percentage: number; // Percentage used (0-100)
}

export class StorageError extends Error {
  constructor(
    message: string,
    public code: StorageErrorCode,
    public originalError?: Error,
  ) {
    super(message);
    this.name = 'StorageError';
  }
}

export type StorageErrorCode =
  | 'QUOTA_EXCEEDED'
  | 'UNAVAILABLE'
  | 'CORRUPTED'
  | 'UNKNOWN'
  | 'PERMISSION_DENIED'
  | 'VERSION_MISMATCH';

// Storage configuration
export interface StorageConfig {
  dbName: string;
  version: number;
  storeName: string;
  keyPath?: string;
}

// Default storage keys
export const STORAGE_KEYS = {
  CART: 'premtech-cart',
  USER_PREFERENCES: 'premtech-preferences',
  UI_STATE: 'premtech-ui-state',
  GLOBAL_STATE: 'premtech-global-state',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
