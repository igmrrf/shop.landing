/**
 * Cache invalidation utilities for ensuring fresh data in production
 */

/**
 * Invalidate browser cache by adding timestamp to requests
 */
export function getCacheBustingHeaders(): HeadersInit {
  return {
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
    'Surrogate-Control': 'no-store',
    'X-Timestamp': Date.now().toString(),
  };
}

/**
 * Create a cache-busting URL by adding a timestamp parameter
 */
export function getCacheBustingUrl(url: string): string {
  const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const urlObj = new URL(url, base);
  urlObj.searchParams.set('_t', Date.now().toString());
  return urlObj.toString();
}

/**
 * Fetch with cache busting
 */
export async function fetchWithCacheBusting(
  url: string,
  options: RequestInit = {},
): Promise<Response> {
  const cacheBustingUrl = getCacheBustingUrl(url);

  return fetch(cacheBustingUrl, {
    ...options,
    cache: 'no-store',
    headers: {
      ...getCacheBustingHeaders(),
      ...options.headers,
    },
  });
}

/**
 * Clear browser cache programmatically (for service workers)
 */
export async function clearBrowserCache(): Promise<void> {
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cacheNames = await caches.keys();
      for (const cacheName of cacheNames) {
        await caches.delete(cacheName);
      }
      console.log('Browser cache cleared');
    } catch (error) {
      console.warn('Failed to clear browser cache:', error);
    }
  }
}

/**
 * Force page reload to bypass cache
 */
export function forceReload(): void {
  if (typeof window !== 'undefined') {
    window.location.reload();
  }
}

/**
 * Invalidate server-side cache
 */
export async function invalidateServerCache(_paths?: string[], _tags?: string[]): Promise<void> {
  // TanStack Start handles server function freshness via TanStack Query invalidation
}
