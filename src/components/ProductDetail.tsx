'use client';

import { Link } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import AddToCartButton from '@/components/AddToCartButton';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import type { Product } from '@/lib/types';
import {
  calculateDiscountPercentage,
  formatPrice,
  generateProductSlug,
  getCategoryDisplayName,
  getConditionBadgeColor,
} from '@/lib/utils';

interface ProductDetailProps {
  product: Product;
  relatedProducts?: Product[];
}

export default function ProductDetail({ product, relatedProducts = [] }: ProductDetailProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const { contactForProduct } = useWhatsApp();

  // Touch/swipe handling for mobile
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const handleWhatsAppClick = () => {
    contactForProduct(product);
  };

  const discountPercentage = product.originalPrice
    ? calculateDiscountPercentage(product.originalPrice, product.price)
    : 0;

  // Handle swipe gestures for image gallery
  const handleTouchStart = (event: React.TouchEvent) => {
    const touch = event.targetTouches[0];
    if (touch) {
      touchStartX.current = touch.clientX;
    }
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    const touch = event.targetTouches[0];
    if (touch) {
      touchEndX.current = touch.clientX;
    }
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;

    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && selectedImageIndex < product.images.length - 1) {
      setSelectedImageIndex((prev) => prev + 1);
    }
    if (isRightSwipe && selectedImageIndex > 0) {
      setSelectedImageIndex((prev) => prev - 1);
    }
  };

  // Keyboard navigation for accessibility
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' && selectedImageIndex > 0) {
      setSelectedImageIndex((prev) => prev - 1);
    }
    if (e.key === 'ArrowRight' && selectedImageIndex < product.images.length - 1) {
      setSelectedImageIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 xl:gap-16">
        {/* Image Gallery */}
        <div className="space-y-4">
          {/* Main Image */}
          <div
            ref={imageContainerRef}
            className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden touch-pan-y cursor-pointer group shadow-lg"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onKeyDown={handleKeyDown}
            onClick={() => setIsLightboxOpen(true)}
            tabIndex={0}
            role="button"
            aria-label={`${product.name} image ${selectedImageIndex + 1} of ${product.images.length}. Tap to view full size.`}
          >
            <OptimizedImage
              src={
                product.images[selectedImageIndex] ||
                'https://picsum.photos/800/800?random=fallback'
              }
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
              quality={90}
              showLoadingPlaceholder={true}
              onLoad={() => setIsImageLoading(false)}
            />

            {/* Loading Skeleton */}
            {isImageLoading && <div className="absolute inset-0 bg-gray-200 animate-pulse" />}

            {/* Navigation arrows for desktop and large tablets */}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === 0 ? product.images.length - 1 : prev - 1,
                    )
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 active:bg-black/80 text-white rounded-full flex items-center justify-center transition-all duration-200 hidden sm:flex touch-manipulation"
                  aria-label="Previous image"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === product.images.length - 1 ? 0 : prev + 1,
                    )
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 active:bg-black/80 text-white rounded-full flex items-center justify-center transition-all duration-200 hidden sm:flex touch-manipulation"
                  aria-label="Next image"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </>
            )}

            {/* Image counter and info */}
            {product.images.length > 1 && (
              <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded-full text-xs font-medium">
                {selectedImageIndex + 1} / {product.images.length}
              </div>
            )}

            {/* Swipe indicator for mobile */}
            {product.images.length > 1 && (
              <div className="absolute bottom-2 left-2 text-white/70 text-xs sm:hidden">
                Swipe to browse
              </div>
            )}

            {/* Image zoom indicator */}
            <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block">
              Click to zoom
            </div>

            {/* Stock Status Overlay */}
            {!product.inStock && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold text-sm sm:text-base">
                  Out of Stock
                </div>
              </div>
            )}
          </div>

          {/* Thumbnail Images */}
          {product.images.length > 1 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-700">{product.images.length} Photos</h3>
              <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide snap-x snap-mandatory">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-xl overflow-hidden border-3 transition-all duration-300 touch-manipulation snap-center ${
                      selectedImageIndex === index
                        ? 'border-primary ring-4 ring-primary/20 scale-110 shadow-lg'
                        : 'border-gray-200 hover:border-gray-300 hover:scale-105 shadow-sm'
                    }`}
                    style={{ minWidth: '80px' }}
                    aria-label={`View image ${index + 1} of ${product.images.length}`}
                  >
                    <OptimizedImage
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 80px, (max-width: 1024px) 96px, 112px"
                      quality={80}
                      showLoadingPlaceholder={true}
                    />
                    {/* Image number indicator */}
                    <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded-md font-medium">
                      {index + 1}
                    </div>
                    {/* Active indicator */}
                    {selectedImageIndex === index && (
                      <div className="absolute top-1 left-1 w-3 h-3 bg-primary rounded-full border-2 border-white"></div>
                    )}
                  </button>
                ))}
              </div>

              {/* Image navigation dots for mobile */}
              <div className="flex justify-center gap-3 sm:hidden">
                {product.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 touch-manipulation ${
                      selectedImageIndex === index
                        ? 'bg-primary scale-150 shadow-lg'
                        : 'bg-gray-300 hover:bg-gray-400 active:scale-125'
                    }`}
                    style={{ minWidth: '44px', minHeight: '44px', padding: '20px' }}
                    aria-label={`Go to image ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="space-y-6 lg:space-y-8">
          {/* Header */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-sm font-medium text-gray-600">{product.brand}</span>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full border ${getConditionBadgeColor(product.condition)}`}
              >
                {product.condition === 'new' ? 'New' : 'Used'}
              </span>
              <span className="text-sm text-gray-600">
                {getCategoryDisplayName(product.category)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 lg:mb-6">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-center gap-3 mb-4 lg:mb-6">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <div className="flex items-center gap-2 lg:gap-3">
                  <span className="text-lg lg:text-xl text-gray-500 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="bg-red-100 text-red-800 px-2 py-1 lg:px-3 lg:py-2 rounded-full text-sm lg:text-base font-medium">
                    {discountPercentage}% off
                  </span>
                </div>
              )}
            </div>

            {/* Stock Status */}
            <div className="mb-6">
              {product.inStock ? (
                <div className="flex items-center gap-2 text-green-600">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  <span className="font-medium">In Stock</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  <span className="font-medium">Out of Stock</span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-3 lg:mb-4">
              Description
            </h2>
            <p className="text-gray-600 leading-relaxed lg:text-lg lg:leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Specifications */}
          <div>
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-4 lg:mb-6">
              Specifications
            </h2>
            <div className="bg-gray-50 rounded-lg p-4 lg:p-6">
              <dl className="grid grid-cols-1 gap-3 lg:gap-4">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex flex-col sm:flex-row sm:justify-between py-2 lg:py-3 border-b border-gray-200 last:border-b-0"
                  >
                    <dt className="font-medium text-gray-900 mb-1 sm:mb-0 lg:text-lg">{key}</dt>
                    <dd className="text-gray-600 sm:text-right lg:text-lg">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 border-t border-gray-200 space-y-4">
            {/* Add to Cart Button */}
            <div className="w-full">
              <AddToCartButton
                product={product}
                size="lg"
                variant="primary"
                className="w-full"
                showIcon={true}
              />
            </div>

            {/* WhatsApp CTA */}
            <button
              onClick={handleWhatsAppClick}
              disabled={!product.inStock}
              className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-lg font-semibold text-base sm:text-lg transition-all duration-200 touch-manipulation min-h-[48px] ${
                product.inStock
                  ? 'bg-green-600 hover:bg-green-700 active:bg-green-800 text-white shadow-md hover:shadow-lg active:scale-[0.98]'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
              aria-label={
                product.inStock ? 'Contact seller via WhatsApp' : 'Product currently unavailable'
              }
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
              </svg>
              <span className="text-sm sm:text-base">
                {product.inStock ? 'Contact via WhatsApp' : 'Currently Unavailable'}
              </span>
            </button>

            {product.inStock && (
              <p className="text-xs sm:text-sm text-gray-600 text-center">
                Add to cart or get instant response via WhatsApp
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-12 lg:mt-16 xl:mt-20 pt-8 lg:pt-12 border-t border-gray-200">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-6 lg:mb-8">
            Related Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
            {relatedProducts.map((relatedProduct) => {
              const relatedProductSlug = relatedProduct.slug || generateProductSlug(relatedProduct);
              return (
                <Link
                  key={relatedProduct.id}
                  to="/product/$id"
                  params={{ id: relatedProductSlug }}
                  className="group bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] block"
                >
                  <div className="relative aspect-square bg-gray-50 overflow-hidden">
                    <OptimizedImage
                      src={
                        relatedProduct.images[0] || 'https://picsum.photos/800/800?random=fallback'
                      }
                      alt={relatedProduct.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      aspectRatio="square"
                      quality={80}
                      showLoadingPlaceholder={true}
                    />
                    <div className="absolute top-2 left-2">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          relatedProduct.condition === 'new'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {relatedProduct.condition === 'new' ? 'New' : 'Used'}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-sm text-gray-600 font-medium mb-1">
                      {relatedProduct.brand}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {relatedProduct.name}
                    </h3>
                    <div className="text-lg font-bold text-primary">
                      {formatPrice(relatedProduct.price)}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-2 sm:p-4"
          onClick={(e) => e.target === e.currentTarget && setIsLightboxOpen(false)}
        >
          <div className="relative max-w-4xl max-h-full w-full h-full flex items-center justify-center">
            {/* Close button - larger for mobile */}
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 w-12 h-12 sm:w-10 sm:h-10 bg-white/20 hover:bg-white/30 active:bg-white/40 text-white rounded-full flex items-center justify-center transition-colors touch-manipulation"
              aria-label="Close lightbox"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Navigation arrows - larger for mobile */}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === 0 ? product.images.length - 1 : prev - 1,
                    )
                  }
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-14 h-14 sm:w-12 sm:h-12 bg-white/20 hover:bg-white/30 active:bg-white/40 text-white rounded-full flex items-center justify-center transition-colors touch-manipulation"
                  aria-label="Previous image"
                >
                  <svg
                    className="w-6 h-6 sm:w-6 sm:h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === product.images.length - 1 ? 0 : prev + 1,
                    )
                  }
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-14 h-14 sm:w-12 sm:h-12 bg-white/20 hover:bg-white/30 active:bg-white/40 text-white rounded-full flex items-center justify-center transition-colors touch-manipulation"
                  aria-label="Next image"
                >
                  <svg
                    className="w-6 h-6 sm:w-6 sm:h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </>
            )}

            {/* Main lightbox image */}
            <div
              className="relative w-full h-full max-w-3xl max-h-3xl"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <OptimizedImage
                src={product.images[selectedImageIndex] || '/placeholder-product.jpg'}
                alt={`${product.name} - Image ${selectedImageIndex + 1}`}
                fill
                className="object-contain"
                sizes="100vw"
                quality={95}
                priority
              />
            </div>

            {/* Image counter - mobile friendly */}
            {product.images.length > 1 && (
              <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm sm:text-base font-medium">
                {selectedImageIndex + 1} of {product.images.length}
              </div>
            )}

            {/* Thumbnail strip - hidden on mobile, shown on larger screens */}
            {product.images.length > 1 && (
              <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 hidden sm:flex gap-2 max-w-sm overflow-x-auto scrollbar-hide">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all touch-manipulation ${
                      selectedImageIndex === index
                        ? 'border-white scale-110 shadow-lg'
                        : 'border-white/50 hover:border-white/80 active:scale-105'
                    }`}
                  >
                    <OptimizedImage
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 56px, 64px"
                      quality={70}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Mobile swipe indicator */}
            {product.images.length > 1 && (
              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 text-white/70 text-xs sm:hidden">
                Swipe or use arrows to navigate
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
