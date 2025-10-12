import { ProductGridSkeleton, FilterSkeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Skeleton */}
      <div className="bg-white border-b border-gray-200 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gray-200 rounded-lg animate-pulse"></div>
            <div className="w-32 h-6 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="w-24 h-8 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </div>

      {/* Filter and Search Skeleton */}
      <FilterSkeleton />

      {/* Product Grid Skeleton */}
      <ProductGridSkeleton count={12} />

      {/* Loading indicator */}
      <div className="fixed bottom-4 right-4 bg-white rounded-full p-3 shadow-lg border">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    </div>
  );
}