'use client';

import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import { EmptyState, ProductGridSkeleton } from '@/components/ui/Skeleton';
import type { Product } from '@/lib/types';
import ProductCardWrapper from './ProductCardWrapper';

interface ProductGridProperties {
  products: Product[];
  loading?: boolean;
  onProductClick?: (product: Product) => void;
}

export default function ProductGrid({
  products,
  loading = false,
  onProductClick,
}: ProductGridProperties) {
  const parentReference = useRef<HTMLDivElement>(null);

  const shouldVirtualize = products.length > 40;
  const itemsPerRow = 4;
  const rowCount = Math.ceil(products.length / itemsPerRow);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentReference.current,
    estimateSize: () => 420,
    overscan: 2,
    enabled: shouldVirtualize,
  });

  if (loading) {
    return <ProductGridSkeleton count={10} />;
  }

  if (!products || products.length === 0) {
    return (
      <div className="min-h-[400px]">
        <EmptyState
          title="No products found"
          description="We couldn't find any products matching your criteria. Try adjusting your filters or search terms."
          action={
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors"
              type="button"
            >
              Refresh
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8" ref={parentReference}>
      <ErrorBoundary
        fallback={
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load products</h3>
            <p className="text-gray-600 mb-4">
              We encountered an error while loading the products. Please try refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
              type="button"
            >
              Refresh Page
            </button>
          </div>
        }
      >
        {shouldVirtualize ? (
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const startIndex = virtualRow.index * itemsPerRow;
              const rowProducts = products.slice(startIndex, startIndex + itemsPerRow);

              return (
                <div
                  key={virtualRow.key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8"
                >
                  {rowProducts.map((product, index) => (
                    <ProductCardWrapper
                      key={product.id}
                      product={product}
                      onClick={onProductClick}
                      index={startIndex + index}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
            {products.map((product, index) => (
              <ProductCardWrapper
                key={product.id}
                product={product}
                onClick={onProductClick}
                index={index}
              />
            ))}
          </div>
        )}
      </ErrorBoundary>
    </div>
  );
}
