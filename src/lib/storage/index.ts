// Export all storage-related types and functions

export * from './indexeddb-adapter';
export * from './localstorage-adapter';
export * from './persistence-hooks';
export * from './storage-manager';
export { storageManager } from './storage-manager';

// Re-export commonly used types and utilities
export type {
  StorageAdapter,
  StorageConfig,
  StorageError,
  StorageErrorCode,
  StorageInfo,
  StorageKey,
} from './types';
export * from './types';
export { STORAGE_KEYS } from './types';
