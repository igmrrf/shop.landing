"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  variant?: "default" | "shimmer" | "pulse";
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

export function Skeleton({
  className,
  variant = "default",
  children,
  style,
  ...props
}: SkeletonProps) {
  const baseClasses = "bg-primary/10 rounded";

  const variantClasses = {
    default: "animate-pulse",
    shimmer: "animate-shimmer",
    pulse: "animate-pulse-scale",
  };

  return (
    <div
      className={cn(baseClasses, variantClasses[variant], className)}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
}

// Product Card Skeleton
export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <Skeleton className="aspect-square" variant="shimmer" />
      <div className="p-3 sm:p-4 space-y-3">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-4 w-12" />
      </div>
    </div>
  );
}

// Product Detail Skeleton
export function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 xl:gap-16">
        {/* Image Gallery Skeleton */}
        <div className="space-y-4">
          {/* Main Image */}
          <Skeleton className="aspect-square rounded-xl shadow-lg" variant="shimmer" />
          
          {/* Thumbnail Images */}
          <div className="space-y-3">
            <Skeleton className="h-4 w-20" /> {/* "X Photos" text */}
            <div className="flex gap-3 overflow-x-auto pb-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-xl"
                  style={{ minWidth: '80px' }}
                />
              ))}
            </div>
            
            {/* Mobile dots */}
            <div className="flex justify-center gap-3 sm:hidden">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="w-3 h-3 rounded-full" />
              ))}
            </div>
          </div>
        </div>

        {/* Product Info Skeleton */}
        <div className="space-y-6 lg:space-y-8">
          {/* Header */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Skeleton className="h-4 w-16" /> {/* Brand */}
              <Skeleton className="h-6 w-12 rounded-full" /> {/* Condition badge */}
              <Skeleton className="h-4 w-20" /> {/* Category */}
            </div>
            <Skeleton className="h-8 sm:h-10 lg:h-12 w-full mb-4 lg:mb-6" /> {/* Product name */}
            
            {/* Price */}
            <div className="flex items-center gap-3 mb-4 lg:mb-6">
              <Skeleton className="h-8 sm:h-10 lg:h-12 w-32" /> {/* Price */}
              <Skeleton className="h-6 w-20" /> {/* Original price */}
              <Skeleton className="h-6 w-16 rounded-full" /> {/* Discount badge */}
            </div>
            
            {/* Stock status */}
            <div className="mb-6">
              <Skeleton className="h-5 w-20" />
            </div>
          </div>

          {/* Description Skeleton */}
          <div>
            <Skeleton className="h-6 lg:h-7 w-32 mb-3 lg:mb-4" /> {/* "Description" title */}
            <div className="space-y-2">
              <Skeleton className="h-4 lg:h-5 w-full" />
              <Skeleton className="h-4 lg:h-5 w-full" />
              <Skeleton className="h-4 lg:h-5 w-3/4" />
            </div>
          </div>

          {/* Specifications Skeleton */}
          <div>
            <Skeleton className="h-6 lg:h-7 w-40 mb-4 lg:mb-6" /> {/* "Specifications" title */}
            <div className="bg-gray-50 rounded-lg p-4 lg:p-6">
              <div className="space-y-3 lg:space-y-4">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="flex flex-col sm:flex-row sm:justify-between py-2 lg:py-3 border-b border-gray-200 last:border-b-0">
                    <Skeleton className="h-4 lg:h-5 w-24 mb-1 sm:mb-0" /> {/* Spec key */}
                    <Skeleton className="h-4 lg:h-5 w-32" /> {/* Spec value */}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons Skeleton */}
          <div className="pt-6 border-t border-gray-200 space-y-4">
            {/* Add to Cart Button */}
            <Skeleton className="h-12 w-full rounded-lg" />
            
            {/* WhatsApp Button */}
            <Skeleton className="h-12 w-full rounded-lg" />
            
            {/* Help text */}
            <Skeleton className="h-3 w-48 mx-auto" />
          </div>
        </div>
      </div>

      {/* Related Products Skeleton */}
      <div className="mt-12 lg:mt-16 xl:mt-20 pt-8 lg:pt-12 border-t border-gray-200">
        <Skeleton className="h-8 lg:h-9 w-48 mb-6 lg:mb-8" /> {/* "Related Products" title */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <Skeleton className="aspect-square" variant="shimmer" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-3 w-16" /> {/* Brand */}
                <Skeleton className="h-4 w-full" /> {/* Product name */}
                <Skeleton className="h-5 w-20" /> {/* Price */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Grid Skeleton
export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
        {Array.from({ length: count }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

// Search/Filter Skeleton
export function FilterSkeleton() {
  return (
    <div className="bg-white border-b border-gray-200 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
          <Skeleton className="h-10 flex-1" />
          <div className="flex gap-2 flex-wrap">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-20" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Cart Item Skeleton
export function CartItemSkeleton() {
  return (
    <div className="flex items-start space-x-4 py-4 border-b border-gray-200">
      <Skeleton className="w-16 h-16 rounded-lg" variant="shimmer" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-8" />
          </div>
          <div className="flex items-center space-x-2">
            <Skeleton className="w-6 h-6 rounded-full" />
            <Skeleton className="h-4 w-6" />
            <Skeleton className="w-6 h-6 rounded-full" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}

// Cart Sidebar Loading State
export function CartSidebarSkeleton() {
  return (
    <div className="p-4">
      <div className="space-y-0">
        {Array.from({ length: 3 }).map((_, index) => (
          <CartItemSkeleton key={index} />
        ))}
      </div>
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-6 w-24" />
        </div>
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}

// Loading Button Component
interface LoadingButtonProps {
  isLoading?: boolean;
  loadingText?: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function LoadingButton({
  isLoading = false,
  loadingText = "Loading...",
  children,
  className = "",
  disabled = false,
  onClick,
  ...props
}: LoadingButtonProps) {
  return (
    <button
      className={cn(
        "disabled:opacity-50 disabled:cursor-not-allowed",
        className,
      )}
      disabled={disabled || isLoading}
      onClick={onClick}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center justify-center gap-2">
          <svg
            className="animate-spin h-4 w-4 text-current"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span className="whitespace-nowrap">{loadingText}</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
}

// Empty State Component
interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
      <div className="mb-6">
        {icon || (
          <svg
            className="w-16 h-16 text-gray-400 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
        )}
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-6 max-w-md">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}

