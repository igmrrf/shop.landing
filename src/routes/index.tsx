import { createFileRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import FilterBar from '@/components/FilterBar';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import ProductGrid from '@/components/ProductGrid';
import SearchBar from '@/components/SearchBar';
import SortDropdown from '@/components/SortDropdown';
import ErrorBoundary, { NetworkError } from '@/components/ui/ErrorBoundary';
import { FilterSkeleton } from '@/components/ui/Skeleton';
import WhatsAppCTA from '@/components/WhatsAppCTA';
import { useProductFilters } from '@/hooks/useProductFilters';
import { useProducts } from '@/hooks/useProducts';
import type { Product } from '@/lib/types';
import { fetchProductsServer } from '@/server/products';

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    return await context.queryClient.ensureQueryData({
      queryKey: ['products', { includeMetadata: true, inStockOnly: false }],
      queryFn: () => fetchProductsServer({ data: { includeMetadata: true } }),
    });
  },
  component: HomePage,
});

function HomePage() {
  const {
    products,
    metadata,
    loading: productsLoading,
    error: productsError,
    refetch,
  } = useProducts({ includeMetadata: true });

  const {
    query,
    filters,
    sortBy,
    filteredProducts,
    totalResults,
    hasActiveFilters,
    setQuery,
    setFilters,
    setSortBy,
    clearFilters,
    clearAll,
  } = useProductFilters({
    products,
    priceRange: metadata?.priceRange,
    enableUrlState: true,
  });

  const isLoading = productsLoading;
  const hasError = Boolean(productsError);

  useEffect(() => {
    if (productsError) {
      console.error('Products loading error:', productsError);
    }
  }, [productsError]);

  const handleProductClick = (_product: Product) => {
    // Handled by TanStack Link
  };

  const handleRetry = () => {
    refetch();
  };

  if (hasError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header currentFilters={filters} onFiltersChange={setFilters} />
        <NetworkError onRetry={handleRetry} />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 animate-fade-in">
        <Header currentFilters={filters} onFiltersChange={setFilters} />

        <main>
          {/* Search and Controls Bar */}
          <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 lg:py-6">
              {isLoading ? (
                <FilterSkeleton />
              ) : (
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4 lg:gap-6">
                  {/* Search Bar */}
                  <div className="flex-1 max-w-md lg:max-w-lg xl:max-w-xl">
                    <SearchBar
                      query={query}
                      onQueryChange={setQuery}
                      products={products}
                      placeholder="Search products, brands, or categories..."
                    />
                  </div>

                  {/* Results Count and Sort */}
                  <div className="flex items-center justify-between lg:justify-end gap-3 sm:gap-4 lg:gap-6">
                    <div className="text-xs sm:text-sm lg:text-base text-gray-600 flex-1 lg:flex-none">
                      <span className="block sm:inline">
                        {totalResults} {totalResults === 1 ? 'product' : 'products'} found
                      </span>
                      {hasActiveFilters && (
                        <button
                          onClick={clearAll}
                          className="ml-2 text-primary hover:text-primary-dark underline touch-manipulation lg:text-base"
                          type="button"
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    <div className="flex-shrink-0">
                      <SortDropdown sortBy={sortBy} onSortChange={setSortBy} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Filter Bar */}
          {!isLoading && metadata && (
            <FilterBar
              filters={filters}
              onFiltersChange={setFilters}
              onClearFilters={clearFilters}
              metadata={metadata}
            />
          )}

          {/* Product Grid */}
          <ProductGrid
            products={filteredProducts}
            loading={isLoading}
            onProductClick={handleProductClick}
          />
        </main>

        {/* Floating WhatsApp CTA with cart awareness */}
        {!isLoading && <WhatsAppCTA useCartData={true} showCartBadge={true} />}

        {/* Footer */}
        <Footer />
      </div>
    </ErrorBoundary>
  );
}
