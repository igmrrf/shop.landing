'use client';

import Link from 'next/link';
import { Product } from '@/lib/types';
import { generateProductSlug } from '@/lib/utils';
import OptimizedImage from '@/components/ui/OptimizedImage';

interface ProductCardProps {
  product: Product;
  onClick?: (product: Product) => void;
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const handleClick = () => {
    onClick?.(product);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const productSlug = generateProductSlug(product);

  return (
    <Link href={`/product/${productSlug}`} className="block">
      <div
        className="group bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] hover:border-primary/20 active:scale-[0.98] touch-manipulation"
        onClick={handleClick}
      >
      {/* Product Image */}
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        <OptimizedImage
          src={product.images[0] || 'https://picsum.photos/800/800?random=fallback'}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          aspectRatio="square"
          priority={false}
          quality={85}
          showLoadingPlaceholder={true}
        />
        
        {/* Condition Badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${
              product.condition === 'new'
                ? 'bg-green-100 text-green-800'
                : 'bg-blue-100 text-blue-800'
            }`}
          >
            {product.condition === 'new' ? 'New' : 'Used'}
          </span>
        </div>

        {/* Stock Status */}
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-600 text-white px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-3 sm:p-4">
        {/* Brand */}
        <div className="text-xs sm:text-sm text-gray-600 font-medium mb-1">
          {product.brand}
        </div>

        {/* Product Name */}
        <h3 className="font-semibold text-gray-900 text-sm sm:text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors leading-tight">
          {product.name}
        </h3>

        {/* Price */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg sm:text-xl font-bold text-primary">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs sm:text-sm text-gray-500 line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Category */}
        <div>
          <span className="text-xs text-gray-600 capitalize bg-gray-100 px-2 py-1 rounded">
            {product.category}
          </span>
        </div>
      </div>
    </div>
    </Link>
  );
}