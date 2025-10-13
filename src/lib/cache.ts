/**
 * Cache invalidation utilities for ensuring fresh data in production
 */

/**
 * Invalidate browser cache by adding timestamp to requests
 */
export function getCacheBustingHeaders(): HeadersInit {
  return {
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
    'Surrogate-Control': 'no-store',
    'X-Timestamp': Date.now().toString(),
  };
}

/**
 * Create a cache-busting URL by adding a timestamp parameter
 */
export function getCacheBustingUrl(url: string): string {
  const urlObj = new URL(url, window.location.origin);
  urlObj.searchParams.set('_t', Date.now().toString());
  return urlObj.toString();
}

/**
 * Fetch with cache busting
 */
export async function fetchWithCacheBusting(url: string, options: RequestInit = {}): Promise<Response> {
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
  if ('caches' in window) {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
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
 * Invalidate server-side cache via API
 */
export async function invalidateServerCache(paths?: string[], tags?: string[]): Promise<void> {
  try {
    const response = await fetch('/api/cache/invalidate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getCacheBustingHeaders(),
      },
      body: JSON.stringify({ paths, tags }),
    });

    if (!response.ok) {
      throw new Error(`Failed to invalidate cache: ${response.statusText}`);
    }

    console.log('Server cache invalidated successfully');
  } catch (error) {
    console.warn('Failed to invalidate server cache:', error);
  }
}