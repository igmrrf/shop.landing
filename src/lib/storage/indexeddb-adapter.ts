import { StorageAdapter, StorageInfo, StorageError, StorageConfig } from './types';

/**
 * IndexedDB storage adapter implementation
 * Provides persistent storage using IndexedDB with error handling and quota management
 */
export class IndexedDBAdapter implements StorageAdapter {
  private dbName: string;
  private version: number;
  private storeName: string;
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  constructor(config: StorageConfig) {
    this.dbName = config.dbName;
    this.version = config.version;
    this.storeName = config.storeName;
  }

  /**
   * Initialize the IndexedDB database
   */
  private async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = new Promise((resolve, reject) => {
      if (!this.isIndexedDBSupported()) {
        reject(new StorageError('IndexedDB is not supported', 'UNAVAILABLE'));
        return;
      }

      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        reject(new StorageError(
          'Failed to open IndexedDB',
          'UNAVAILABLE',
          request.error || undefined
        ));
      };

      request.onsuccess = () => {
        this.db = request.result;
        
        // Handle database errors after opening
        this.db.onerror = (event) => {
          console.error('IndexedDB error:', event);
        };

        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object store if it doesn't exist
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };

      request.onblocked = () => {
        console.warn('IndexedDB upgrade blocked. Please close other tabs.');
      };
    });

    return this.initPromise;
  }

  /**
   * Check if IndexedDB is supported in the current environment
   */
  private isIndexedDBSupported(): boolean {
    return typeof window !== 'undefined' && 'indexedDB' in window && indexedDB !== null;
  }

  /**
   * Get a transaction for the object store
   */
  private getTransaction(mode: IDBTransactionMode = 'readonly'): IDBTransaction {
    if (!this.db) {
      throw new StorageError('Database not initialized', 'UNAVAILABLE');
    }

    try {
      return this.db.transaction([this.storeName], mode);
    } catch (error) {
      throw new StorageError(
        'Failed to create transaction',
        'UNAVAILABLE',
        error as Error
      );
    }
  }

  /**
   * Get the object store
   */
  private getStore(mode: IDBTransactionMode = 'readonly'): IDBObjectStore {
    const transaction = this.getTransaction(mode);
    return transaction.objectStore(this.storeName);
  }

  /**
   * Handle IndexedDB request errors
   */
  private handleRequestError(request: IDBRequest, operation: string): StorageError {
    const error = request.error;
    
    if (error?.name === 'QuotaExceededError') {
      return new StorageError(
        'Storage quota exceeded',
        'QUOTA_EXCEEDED',
        error
      );
    }

    if (error?.name === 'NotAllowedError') {
      return new StorageError(
        'Storage access denied',
        'PERMISSION_DENIED',
        error
      );
    }

    return new StorageError(
      `IndexedDB ${operation} failed`,
      'UNKNOWN',
      error || undefined
    );
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      await this.init();
      
      return new Promise((resolve, reject) => {
        const store = this.getStore('readonly');
        const request = store.get(key);

        request.onsuccess = () => {
          const result = request.result;
          
          if (result === undefined) {
            resolve(null);
            return;
          }

          try {
            // Handle both direct values and wrapped values
            const value = typeof result === 'object' && result.value !== undefined 
              ? result.value 
              : result;
            resolve(value);
          } catch (error) {
            reject(new StorageError(
              'Failed to deserialize stored data',
              'CORRUPTED',
              error as Error
            ));
          }
        };

        request.onerror = () => {
          reject(this.handleRequestError(request, 'get'));
        };
      });
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Get operation failed', 'UNKNOWN', error as Error);
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await this.init();

      return new Promise((resolve, reject) => {
        const store = this.getStore('readwrite');
        
        // Store the value with metadata
        const dataToStore = {
          value,
          timestamp: Date.now(),
          version: this.version,
        };

        const request = store.put(dataToStore, key);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(this.handleRequestError(request, 'set'));
        };
      });
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Set operation failed', 'UNKNOWN', error as Error);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      await this.init();

      return new Promise((resolve, reject) => {
        const store = this.getStore('readwrite');
        const request = store.delete(key);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(this.handleRequestError(request, 'remove'));
        };
      });
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Remove operation failed', 'UNKNOWN', error as Error);
    }
  }

  async clear(): Promise<void> {
    try {
      await this.init();

      return new Promise((resolve, reject) => {
        const store = this.getStore('readwrite');
        const request = store.clear();

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = () => {
          reject(this.handleRequestError(request, 'clear'));
        };
      });
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Clear operation failed', 'UNKNOWN', error as Error);
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      if (!this.isIndexedDBSupported()) {
        return false;
      }

      await this.init();
      return this.db !== null;
    } catch {
      return false;
    }
  }

  async getStorageInfo(): Promise<StorageInfo> {
    try {
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        const quota = estimate.quota || 0;
        const usage = estimate.usage || 0;
        const available = quota - usage;
        const percentage = quota > 0 ? (usage / quota) * 100 : 0;

        return {
          used: usage,
          available,
          quota,
          percentage,
        };
      }

      // Fallback for browsers without storage estimation
      return {
        used: 0,
        available: Infinity,
        quota: Infinity,
        percentage: 0,
      };
    } catch (error) {
      throw new StorageError(
        'Failed to get storage info',
        'UNKNOWN',
        error as Error
      );
    }
  }

  /**
   * Close the database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.initPromise = null;
    }
  }

  /**
   * Delete the entire database
   */
  async deleteDatabase(): Promise<void> {
    this.close();

    return new Promise((resolve, reject) => {
      const deleteRequest = indexedDB.deleteDatabase(this.dbName);

      deleteRequest.onsuccess = () => {
        resolve();
      };

      deleteRequest.onerror = () => {
        reject(new StorageError(
          'Failed to delete database',
          'UNKNOWN',
          deleteRequest.error || undefined
        ));
      };

      deleteRequest.onblocked = () => {
        console.warn('Database deletion blocked. Please close other tabs.');
      };
    });
  }
}