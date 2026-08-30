import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import CheckoutForm from '@/components/CheckoutForm';
import OrderSummary from '@/components/OrderSummary';
import { useGlobalState } from '@/lib/store/context';

export const Route = createFileRoute('/checkout/')({
  head: () => ({
    meta: [
      { title: 'Checkout | Premtech' },
      { name: 'description', content: 'Secure checkout for your order at Premtech.' },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { state } = useGlobalState();
  const { cart, isHydrated } = state;

  useEffect(() => {
    if (isHydrated && cart.items.length === 0) {
      navigate({ to: '/' });
    }
  }, [isHydrated, cart.items.length, navigate]);

  if (!isHydrated || cart.items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Checkout</h1>
          <p className="text-gray-600 mt-2">Complete your purchase securely</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="lg:col-span-1">
            <CheckoutForm />
          </div>

          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-8">
              <OrderSummary />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
