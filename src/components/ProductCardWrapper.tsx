'use client';

import { useState } from 'react';
import type { Product } from '@/lib/types';
import ProductCard from './ProductCard';

interface ProductCardWrapperProps {
  product: Product;
  onClick?: (product: Product) => void;
  index?: number;
}

export default function ProductCardWrapper({
  product,
  onClick,
  index = 0,
}: ProductCardWrapperProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg
            className="w-6 h-6 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01"
            />
          </svg>
        </div>
        <p className="text-gray-600 text-sm mb-3">Failed to load product</p>
        <button
          onClick={() => setHasError(false)}
          className="text-xs text-primary hover:text-primary-dark transition-colors"
        >
          Try again
        </button>
      </div>
    );
  }

  try {
    return (
      <div
        className="opacity-0 animate-fade-in"
        style={{
          animationDelay: `${Math.min(index * 30, 300)}ms`, // Cap delay at 300ms and reduce to 30ms intervals
          animationFillMode: 'forwards',
        }}
      >
        <ProductCard product={product} onClick={onClick} />
      </div>
    );
  } catch (error) {
    console.error('Error rendering ProductCard:', error);
    setHasError(true);
    return null;
  }
}
