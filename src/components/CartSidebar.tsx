import { useNavigate } from '@tanstack/react-router';
import { useGlobalState } from '@/lib/store/context';
import { formatPrice } from '@/lib/utils';
import CartWhatsAppCTA from './CartWhatsAppCTA';
import { CartSidebarSkeleton } from './ui/Skeleton';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CartItemProps {
  item: {
    productId: string;
    product: {
      id: string;
      name: string;
      brand: string;
      condition: string;
      price: number;
      images: string[];
      inStock: boolean;
    };
    quantity: number;
    addedAt: Date;
  };
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}

function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const { product, quantity } = item;
  const subtotal = product.price * quantity;
  const { state } = useGlobalState();
  const isLoading = state.ui.cartOperations[product.id] !== undefined;

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 1) {
      onRemove();
    } else {
      onUpdateQuantity(newQuantity);
    }
  };

  return (
    <div className="flex items-start space-x-3 sm:space-x-4 py-3 sm:py-4 border-b border-gray-200 last:border-b-0">
      {/* Product Image */}
      <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-gray-100 rounded-lg overflow-hidden">
        <img
          src={product.images[0] || '/placeholder-product.jpg'}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Product Details */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-gray-900 truncate">{product.name}</h4>
        <p className="text-xs text-gray-500 mt-1">
          {product.brand} • {product.condition}
        </p>

        {/* Stock Status */}
        {!product.inStock && <p className="text-xs text-red-600 mt-1 font-medium">Out of stock</p>}

        {/* Price */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-900">{formatPrice(product.price)}</span>
            <span className="text-xs text-gray-500">each</span>
          </div>

          {/* Quantity Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleQuantityChange(quantity - 1)}
              disabled={isLoading}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Decrease quantity"
            >
              <svg
                className="w-3 h-3 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>

            <span className="text-sm font-medium text-gray-900 min-w-[2rem] text-center relative">
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <svg
                    className="animate-spin h-3 w-3 text-gray-600"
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
                </div>
              ) : (
                quantity
              )}
            </span>

            <button
              onClick={() => handleQuantityChange(quantity + 1)}
              disabled={isLoading}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Increase quantity"
            >
              <svg
                className="w-3 h-3 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Subtotal and Remove */}
        <div className="flex items-center justify-between mt-2">
          <span className="text-sm font-semibold text-gray-900">{formatPrice(subtotal)}</span>

          <button
            onClick={onRemove}
            disabled={isLoading}
            className="p-1 text-red-600 hover:text-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Remove item"
          >
            {isLoading && state.ui.cartOperations[product.id] === 'removing' ? (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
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
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyCartState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
      <p className="text-sm text-gray-500 mb-6 max-w-sm">
        Browse our products and add items to your cart to get started.
      </p>
    </div>
  );
}

export default function CartSidebar({ isOpen, onClose }: CartSidebarProps) {
  const navigate = useNavigate();
  const { state, removeFromCart, updateCartItemQuantity, clearCart } = useGlobalState();
  const { cart, ui } = state;
  const isCartLoading = ui.cartLoading;

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      clearCart();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black z-[60] transition-opacity duration-300 ease-in-out ${
          isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full max-h-screen w-full max-w-md bg-white shadow-xl z-[61] transition-transform duration-300 ease-in-out flex flex-col overflow-hidden ${
          isOpen ? 'transform translate-x-0' : 'transform translate-x-full'
        }`}
        style={{ height: '100vh', maxHeight: '100vh' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center space-x-2">
            <svg
              className="w-5 h-5 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z"
              />
            </svg>
            <h2 className="text-lg font-semibold text-gray-900">Shopping Cart</h2>
            {cart.totalItems > 0 && (
              <span className="bg-primary-accent text-primary text-xs font-medium px-2 py-1 rounded-full">
                {cart.totalItems}
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close cart"
          >
            <svg
              className="w-5 h-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col h-full min-h-0">
          {isCartLoading ? (
            <div className="flex-1">
              <CartSidebarSkeleton />
            </div>
          ) : cart.items.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyCartState />
            </div>
          ) : (
            <>
              {/* Cart Items - Scrollable Area */}
              <div className="flex-1 overflow-y-auto min-h-0 overscroll-contain">
                <div className="p-4 pb-2">
                  <div className="space-y-0">
                    {cart.items.map((item) => (
                      <CartItem
                        key={item.productId}
                        item={item}
                        onUpdateQuantity={(quantity) =>
                          updateCartItemQuantity(item.productId, quantity)
                        }
                        onRemove={() => removeFromCart(item.productId)}
                      />
                    ))}
                  </div>

                  {/* Clear Cart Button */}
                  {cart.items.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-gray-200 mb-4">
                      <button
                        onClick={handleClearCart}
                        className="text-sm text-red-600 hover:text-red-700 transition-colors"
                      >
                        Clear all items
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer - Always Visible */}
              <div className="border-t border-gray-200 bg-gray-50 flex-shrink-0 mt-auto">
                <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                  {/* Total */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm sm:text-base font-medium text-gray-900">
                      Total ({cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'})
                    </span>
                    <span className="text-base sm:text-lg font-bold text-gray-900">
                      {formatPrice(cart.totalPrice)}
                    </span>
                  </div>

                  {/* Out of Stock Warning */}
                  {cart.items.some((item) => !item.product.inStock) && (
                    <div className="p-2 sm:p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-xs sm:text-sm text-yellow-800">
                        Some items in your cart are out of stock. Please remove them or contact us
                        for availability.
                      </p>
                    </div>
                  )}

                  {/* Checkout Button */}
                  <button
                    onClick={() => {
                      // Check if all items are in stock
                      const hasOutOfStockItems = cart.items.some((item) => !item.product.inStock);
                      if (hasOutOfStockItems) {
                        return; // Button will be disabled
                      }

                      // Navigate to checkout
                      navigate({ to: '/checkout' });
                      onClose();
                    }}
                    disabled={cart.items.some((item) => !item.product.inStock)}
                    className="w-full bg-primary text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Proceed to Checkout
                  </button>

                  {/* WhatsApp Contact Button */}
                  <div className="w-full">
                    <CartWhatsAppCTA variant="inline" />
                  </div>

                  <p className="text-xs text-gray-500 text-center leading-relaxed">
                    {cart.items.some((item) => !item.product.inStock)
                      ? 'Remove out-of-stock items to proceed with checkout, or contact us via WhatsApp'
                      : 'Proceed to secure checkout or contact us via WhatsApp for assistance'}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
