import { Link } from '@tanstack/react-router';
import AddToCartButton from '@/components/AddToCartButton';
import OptimizedImage from '@/components/ui/OptimizedImage';
import type { Product } from '@/lib/types';
import { generateProductSlug } from '@/lib/utils';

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

  const productSlug = product.slug || generateProductSlug(product);

  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  return (
    <div className="group bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.02] hover:border-primary/20 active:scale-[0.98] touch-manipulation flex flex-col h-full">
      {/* Product Image - Clickable Link */}
      <Link to="/product/$id" params={{ id: productSlug }} className="block">
        <div
          className="relative aspect-square bg-gray-50 overflow-hidden cursor-pointer"
          onClick={handleClick}
        >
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

          {/* Edit Icon - Development Only */}
          {isLocalhost && (
            <Link
              to="/admin/products/$id/edit"
              params={{ id: product.id }}
              className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-all duration-200 hover:scale-110 z-10"
              onClick={(e) => e.stopPropagation()}
              title="Edit Product"
            >
              <svg
                className="w-4 h-4 text-gray-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </Link>
          )}

          {/* Stock Status */}
          {!product.inStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-red-600 text-white px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium">
                Out of Stock
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-3 sm:p-4 flex flex-col h-full">
        {/* Brand and Category */}
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs sm:text-sm text-gray-600 font-medium">{product.brand}</span>
          <span className="text-xs text-gray-600 capitalize bg-gray-100 px-2 py-1 rounded">
            {product.category}
          </span>
        </div>

        {/* Product Name - Clickable Link */}
        <Link to="/product/$id" params={{ id: productSlug }}>
          <h3 className="font-semibold text-gray-900 text-sm sm:text-lg mb-2 line-clamp-2 hover:text-primary transition-colors leading-tight cursor-pointer">
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg sm:text-xl font-bold text-primary">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs sm:text-sm text-gray-500 line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Add to Cart Button - Push to bottom */}
        <div className="mt-auto">
          <AddToCartButton
            product={product}
            size="sm"
            variant="primary"
            className="w-full"
            showIcon={true}
          >
            {product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </AddToCartButton>
        </div>
      </div>
    </div>
  );
}
