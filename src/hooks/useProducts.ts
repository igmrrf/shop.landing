import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import type { Product } from '@/lib/types';
import {
  fetchProductByIdServer,
  fetchProductsServer,
  updateProductServer,
} from '@/server/products';

interface ProductsResponse {
  products: Product[];
  metadata?: {
    brands: string[];
    categories: string[];
    conditions: string[];
    priceRange: [number, number];
    totalCount: number;
    inStockCount?: number;
    outOfStockCount?: number;
  };
}

interface UseProductsOptions {
  includeMetadata?: boolean;
  inStockOnly?: boolean;
}

interface UseProductsReturn {
  products: Product[];
  metadata?: ProductsResponse['metadata'];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  isFetching: boolean;
}

export function useProducts(options: UseProductsOptions = {}): UseProductsReturn {
  const includeMetadata = options.includeMetadata ?? false;
  const inStockOnly = options.inStockOnly ?? false;

  const { data, refetch, isFetching } = useSuspenseQuery({
    queryKey: ['products', { includeMetadata, inStockOnly }],
    queryFn: () =>
      fetchProductsServer({
        data: {
          includeMetadata,
          inStockOnly,
        },
      }),
  });

  return {
    products: data?.products ?? [],
    metadata: data?.metadata,
    loading: false, // Suspense handles loading
    error: null, // ErrorBoundary handles errors
    refetch,
    isFetching,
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
  isFetching: boolean;
}

export function useProduct({ id }: UseProductOptions): UseProductReturn {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProductByIdServer({ data: id }),
    enabled: Boolean(id),
  });

  return {
    product: data ?? null,
    loading: isLoading,
    error: error instanceof Error ? error.message : null,
    refetch,
    isFetching,
  };
}

export function useUpdateProductMutation(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updatedFields: Partial<Product>) => {
      return await updateProductServer({
        data: {
          id: productId,
          data: updatedFields,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
