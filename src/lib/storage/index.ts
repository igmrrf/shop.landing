// Export all storage-related types and functions
export * from './types';
export * from './indexeddb-adapter';
export * from './localstorage-adapter';
export * from './storage-manager';
export * from './persistence-hooks';

// Re-export commonly used types and utilities
export type {
  StorageAdapter,
  StorageInfo,
  StorageError,
  StorageErrorCode,
  StorageConfig,
  StorageKey,
} from './types';

export { STORAGE_KEYS } from './types';
export { storageManager } from './storage-manager';