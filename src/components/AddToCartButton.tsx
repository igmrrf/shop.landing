"use client";

import { useGlobalState } from "@/lib/store/context";
import { Product } from "@/lib/types";
import { LoadingButton } from "./ui/Skeleton";

interface AddToCartButtonProps {
  product: Product;
  quantity?: number;
  variant?: "primary" | "secondary" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  showIcon?: boolean;
  children?: React.ReactNode;
}

export default function AddToCartButton({
  product,
  quantity = 1,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  showIcon = true,
  children,
}: AddToCartButtonProps) {
  const { state, addToCart } = useGlobalState();

  const isLoading = state.ui.cartOperations[product.id] === "adding";
  const isInCart = state.cart.items.some(
    (item) => item.productId === product.id,
  );

  const handleAddToCart = () => {
    if (!product.inStock || disabled || isLoading) return;
    addToCart(product, quantity);
  };

  const getVariantClasses = () => {
    switch (variant) {
      case "primary":
        return "bg-primary text-white hover:bg-primary-dark active:bg-primary-dark";
      case "secondary":
        return "bg-gray-600 text-white hover:bg-gray-700 active:bg-gray-800";
      case "outline":
        return "border-2 border-primary text-primary hover:bg-primary hover:text-white active:bg-primary-dark";
      default:
        return "bg-primary text-white hover:bg-primary-dark active:bg-primary-dark";
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "sm":
        return "px-3 py-1.5 text-sm min-h-[36px]";
      case "md":
        return "px-4 py-2 text-base min-h-[44px]";
      case "lg":
        return "px-6 py-3 text-lg min-h-[48px]";
      default:
        return "px-4 py-2 text-base min-h-[44px]";
    }
  };

  const isDisabled = disabled || !product.inStock || isLoading;

  const hasText = children || !product.inStock || isInCart || product.inStock;

  return (
    <LoadingButton
      isLoading={isLoading}
      loadingText="Adding..."
      onClick={handleAddToCart}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center rounded-lg font-medium
        transition-all duration-200 touch-manipulation
        disabled:opacity-50 disabled:cursor-not-allowed
        whitespace-nowrap
        ${showIcon && hasText ? "gap-2" : ""}
        ${getVariantClasses()}
        ${getSizeClasses()}
        ${className}
      `}
      aria-label={
        !product.inStock
          ? "Product out of stock"
          : isInCart
            ? "Add another to cart"
            : "Add to cart"
      }
    >
      {showIcon && (
        <svg
          className={`${size === "sm" ? "w-4 h-4" : size === "lg" ? "w-5 h-5" : "w-4 h-4"} flex-shrink-0`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z"
          />
        </svg>
      )}

      {children || (
        <span className="whitespace-nowrap">
          {!product.inStock
            ? "Out of Stock"
            : isInCart
              ? "Add Another"
              : "Add to Cart"}
        </span>
      )}
    </LoadingButton>
  );
}

