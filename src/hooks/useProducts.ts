import { useState, useEffect } from 'react';
import { Product } from '@/lib/types';
import { fetchWithCacheBusting } from '@/lib/cache';

interface ProductsResponse {
  products: Product[];
  metadata?: {
    brands: string[];
    categories: string[];
    conditions: string[];
    priceRange: [number, number];
    totalCount: number;
  };
}

interface UseProductsOptions {
  includeMetadata?: boolean;
}

interface UseProductsReturn {
  products: Product[];
  metadata?: ProductsResponse['metadata'];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProducts(options: UseProductsOptions = {}): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [metadata, setMetadata] = useState<ProductsResponse['metadata']>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      const url = new URL('/api/products', window.location.origin);
      if (options.includeMetadata) {
        url.searchParams.set('metadata', 'true');
      }

      const response = await fetchWithCacheBusting(url.toString());
      
      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.statusText}`);
      }

      const data: ProductsResponse = await response.json();
      
      setProducts(data.products);
      if (data.metadata) {
        setMetadata(data.metadata);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch products';
      setError(errorMessage);
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [options.includeMetadata]);

  const refetch = () => {
    fetchProducts();
  };

  return {
    products,
    metadata,
    loading,
    error,
    refetch,
  };
}

interface UseProductOptions {
  id: string;
}

interface UseProductReturn {
  product: Product | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProduct({ id }: UseProductOptions): UseProductReturn {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetchWithCacheBusting(`/api/products/${encodeURIComponent(id)}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Product not found');
        }
        throw new Error(`Failed to fetch product: ${response.statusText}`);
      }

      const data = await response.json();
      setProduct(data.product);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch product';
      setError(errorMessage);
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const refetch = () => {
    if (id) {
      fetchProduct();
    }
  };

  return {
    product,
    loading,
    error,
    refetch,
  };
}