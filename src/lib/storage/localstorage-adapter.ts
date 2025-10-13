import { StorageAdapter, StorageInfo, StorageError } from './types';

/**
 * localStorage storage adapter implementation
 * Provides fallback storage using localStorage with quota management and cleanup strategies
 */
export class LocalStorageAdapter implements StorageAdapter {
  private keyPrefix: string;
  private maxQuotaPercentage: number;

  constructor(keyPrefix: string = 'hikari-', maxQuotaPercentage: number = 80) {
    this.keyPrefix = keyPrefix;
    this.maxQuotaPercentage = maxQuotaPercentage;
  }

  /**
   * Check if localStorage is supported and available
   */
  private isLocalStorageSupported(): boolean {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return false;
      }

      // Test localStorage functionality
      const testKey = '__hikari_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get the full key with prefix
   */
  private getFullKey(key: string): string {
    return `${this.keyPrefix}${key}`;
  }

  /**
   * Serialize data for storage
   */
  private serialize<T>(value: T): string {
    try {
      const dataToStore = {
        value,
        timestamp: Date.now(),
        version: 1,
      };
      return JSON.stringify(dataToStore);
    } catch (error) {
      throw new StorageError(
        'Failed to serialize data',
        'UNKNOWN',
        error as Error
      );
    }
  }

  /**
   * Deserialize data from storage
   */
  private deserialize<T>(serializedValue: string): T {
    try {
      const parsed = JSON.parse(serializedValue);
      
      // Handle both new format (with metadata) and legacy format
      if (typeof parsed === 'object' && parsed !== null && 'value' in parsed) {
        return parsed.value;
      }
      
      // Legacy format - return as is
      return parsed;
    } catch (error) {
      throw new StorageError(
        'Failed to deserialize data',
        'CORRUPTED',
        error as Error
      );
    }
  }

  /**
   * Estimate localStorage usage
   */
  private getStorageUsage(): { used: number; total: number } {
    let used = 0;
    
    try {
      // Calculate used space by iterating through all localStorage items
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          const value = localStorage.getItem(key);
          if (value) {
            // Rough estimation: key length + value length * 2 (for UTF-16)
            used += (key.length + value.length) * 2;
          }
        }
      }
    } catch {
      // If we can't calculate, return 0
      used = 0;
    }

    // Most browsers have a 5-10MB limit for localStorage
    // We'll use 5MB as a conservative estimate
    const estimatedTotal = 5 * 1024 * 1024; // 5MB in bytes
    
    return { used, total: estimatedTotal };
  }

  /**
   * Clean up old or least recently used items to free space
   */
  private async cleanupStorage(): Promise<void> {
    try {
      const itemsToCleanup: Array<{ key: string; timestamp: number }> = [];
      
      // Collect all items with our prefix and their timestamps
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.keyPrefix)) {
          try {
            const value = localStorage.getItem(key);
            if (value) {
              const parsed = JSON.parse(value);
              const timestamp = parsed.timestamp || 0;
              itemsToCleanup.push({ key, timestamp });
            }
          } catch {
            // If we can't parse, add with timestamp 0 (will be cleaned first)
            itemsToCleanup.push({ key, timestamp: 0 });
          }
        }
      }

      // Sort by timestamp (oldest first)
      itemsToCleanup.sort((a, b) => a.timestamp - b.timestamp);

      // Remove oldest 25% of items
      const itemsToRemove = Math.ceil(itemsToCleanup.length * 0.25);
      for (let i = 0; i < itemsToRemove && i < itemsToCleanup.length; i++) {
        localStorage.removeItem(itemsToCleanup[i].key);
      }
    } catch (error) {
      console.warn('Failed to cleanup localStorage:', error);
    }
  }

  /**
   * Check if we're approaching quota limits
   */
  private async checkQuotaAndCleanup(): Promise<void> {
    const { used, total } = this.getStorageUsage();
    const usagePercentage = (used / total) * 100;

    if (usagePercentage > this.maxQuotaPercentage) {
      await this.cleanupStorage();
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      if (!this.isLocalStorageSupported()) {
        throw new StorageError('localStorage is not available', 'UNAVAILABLE');
      }

      const fullKey = this.getFullKey(key);
      const serializedValue = localStorage.getItem(fullKey);

      if (serializedValue === null) {
        return null;
      }

      return this.deserialize<T>(serializedValue);
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Get operation failed', 'UNKNOWN', error as Error);
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      if (!this.isLocalStorageSupported()) {
        throw new StorageError('localStorage is not available', 'UNAVAILABLE');
      }

      const fullKey = this.getFullKey(key);
      const serializedValue = this.serialize(value);

      try {
        localStorage.setItem(fullKey, serializedValue);
      } catch (error) {
        // Check if it's a quota exceeded error
        if (error instanceof DOMException && (
          error.code === 22 || // QUOTA_EXCEEDED_ERR
          error.code === 1014 || // NS_ERROR_DOM_QUOTA_REACHED (Firefox)
          error.name === 'QuotaExceededError'
        )) {
          // Try to cleanup and retry once
          await this.cleanupStorage();
          
          try {
            localStorage.setItem(fullKey, serializedValue);
          } catch (retryError) {
            throw new StorageError(
              'Storage quota exceeded even after cleanup',
              'QUOTA_EXCEEDED',
              retryError as Error
            );
          }
        } else {
          throw new StorageError(
            'Failed to store data',
            'UNKNOWN',
            error as Error
          );
        }
      }

      // Check quota after successful write
      await this.checkQuotaAndCleanup();
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Set operation failed', 'UNKNOWN', error as Error);
    }
  }

  async remove(key: string): Promise<void> {
    try {
      if (!this.isLocalStorageSupported()) {
        throw new StorageError('localStorage is not available', 'UNAVAILABLE');
      }

      const fullKey = this.getFullKey(key);
      localStorage.removeItem(fullKey);
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Remove operation failed', 'UNKNOWN', error as Error);
    }
  }

  async clear(): Promise<void> {
    try {
      if (!this.isLocalStorageSupported()) {
        throw new StorageError('localStorage is not available', 'UNAVAILABLE');
      }

      // Remove all items with our prefix
      const keysToRemove: string[] = [];
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.keyPrefix)) {
          keysToRemove.push(key);
        }
      }

      keysToRemove.forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Clear operation failed', 'UNKNOWN', error as Error);
    }
  }

  async isAvailable(): Promise<boolean> {
    return this.isLocalStorageSupported();
  }

  async getStorageInfo(): Promise<StorageInfo> {
    try {
      const { used, total } = this.getStorageUsage();
      const available = total - used;
      const percentage = total > 0 ? (used / total) * 100 : 0;

      return {
        used,
        available,
        quota: total,
        percentage,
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
   * Get all keys with the current prefix
   */
  async getAllKeys(): Promise<string[]> {
    try {
      if (!this.isLocalStorageSupported()) {
        throw new StorageError('localStorage is not available', 'UNAVAILABLE');
      }

      const keys: string[] = [];
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.keyPrefix)) {
          // Remove prefix to return the original key
          keys.push(key.substring(this.keyPrefix.length));
        }
      }

      return keys;
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Failed to get keys', 'UNKNOWN', error as Error);
    }
  }

  /**
   * Get storage statistics for items with our prefix
   */
  async getStorageStats(): Promise<{
    itemCount: number;
    totalSize: number;
    averageSize: number;
    oldestItem: Date | null;
    newestItem: Date | null;
  }> {
    try {
      if (!this.isLocalStorageSupported()) {
        throw new StorageError('localStorage is not available', 'UNAVAILABLE');
      }

      let itemCount = 0;
      let totalSize = 0;
      let oldestTimestamp = Infinity;
      let newestTimestamp = 0;

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.keyPrefix)) {
          const value = localStorage.getItem(key);
          if (value) {
            itemCount++;
            totalSize += (key.length + value.length) * 2; // UTF-16 estimation

            try {
              const parsed = JSON.parse(value);
              const timestamp = parsed.timestamp || 0;
              if (timestamp > 0) {
                oldestTimestamp = Math.min(oldestTimestamp, timestamp);
                newestTimestamp = Math.max(newestTimestamp, timestamp);
              }
            } catch {
              // Ignore parsing errors for timestamp extraction
            }
          }
        }
      }

      const averageSize = itemCount > 0 ? totalSize / itemCount : 0;
      const oldestItem = oldestTimestamp !== Infinity ? new Date(oldestTimestamp) : null;
      const newestItem = newestTimestamp > 0 ? new Date(newestTimestamp) : null;

      return {
        itemCount,
        totalSize,
        averageSize,
        oldestItem,
        newestItem,
      };
    } catch (error) {
      if (error instanceof StorageError) {
        throw error;
      }
      throw new StorageError('Failed to get storage stats', 'UNKNOWN', error as Error);
    }
  }
}