'use client';

import { Suspense, useState, useEffect } from 'react';
import Header from '@/components/Header';
import FilterBar from '@/components/FilterBar';
import SearchBar from '@/components/SearchBar';
import SortDropdown from '@/components/SortDropdown';
import ProductGrid from '@/components/ProductGrid';
import WhatsAppCTA from '@/components/WhatsAppCTA';
import Footer from '@/components/Footer';
import ErrorBoundary, { NetworkError } from '@/components/ui/ErrorBoundary';
import { ProductGridSkeleton, FilterSkeleton } from '@/components/ui/Skeleton';
import { Product, FilterOptions } from '@/lib/types';
import { products } from '@/lib/data/products';
import { useProductFilters } from '@/hooks/useProductFilters';
import { useGlobalState } from '@/lib/store';

function ProductShowcase() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  
  const { state } = useGlobalState();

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
    clearAll
  } = useProductFilters({ 
    products, 
    enableUrlState: true
  });

  // Only show loading state on initial app load, not on navigation
  useEffect(() => {
    // Check if this is a fresh page load vs navigation
    const isInitialLoad = !window.performance.getEntriesByType('navigation')[0] || 
                         (window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).type === 'reload';
    
    if (isInitialLoad) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500); // Reduced from 800ms to 500ms for better UX
      
      return () => clearTimeout(timer);
    } else {
      // For navigation, show content immediately
      setIsLoading(false);
    }
  }, []);

  const handleProductClick = (product: Product) => {
    // Navigation is handled by the ProductCard component's Link
    console.log('Product clicked:', product);
  };

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
    setRetryCount(prev => prev + 1);
    
    // Simulate retry
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  // Show error state if there's an error
  if (hasError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header 
          currentFilters={filters}
          onFiltersChange={setFilters}
        />
        <NetworkError onRetry={handleRetry} />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 animate-fade-in">
        <Header 
          currentFilters={filters}
          onFiltersChange={setFilters}
        />
        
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
                        >
                          Clear all
                        </button>
                      )}
                    </div>
                    
                    <div className="flex-shrink-0">
                      <SortDropdown
                        sortBy={sortBy}
                        onSortChange={setSortBy}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Filter Bar */}
          {!isLoading && (
            <FilterBar
              filters={filters}
              onFiltersChange={setFilters}
              onClearFilters={clearFilters}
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

// Loading component for Suspense fallback
function PageLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary/20 rounded-lg animate-pulse"></div>
            <div className="w-32 h-6 bg-primary/10 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
      <FilterSkeleton />
      <ProductGridSkeleton count={12} />
    </div>
  );
}

export default function Home() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoadingSkeleton />}>
        <ProductShowcase />
      </Suspense>
    </ErrorBoundary>
  );
}
