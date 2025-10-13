'use client';

import { useGlobalState } from '@/lib/store/context';
import CartSidebar from './CartSidebar';
import CartErrorBoundary from './ui/CartErrorBoundary';

export default function GlobalCartSidebar() {
  const { state, setCartOpen } = useGlobalState();

  return (
    <CartErrorBoundary>
      <CartSidebar
        isOpen={state.cart.isOpen}
        onClose={() => setCartOpen(false)}
      />
    </CartErrorBoundary>
  );
}