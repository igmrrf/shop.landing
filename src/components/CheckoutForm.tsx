'use client';

import { useState } from 'react';
import AddressForm from '@/components/AddressForm';
import PaymentSection from '@/components/PaymentSection';
import {
  CheckoutAccessibilityAnnouncements,
  ProgressAnnouncement,
  useCheckoutFocus,
} from '@/components/ui/AccessibilityHelpers';
import CheckoutErrorBoundary from '@/components/ui/CheckoutErrorBoundary';
import {
  CheckoutLoadingOverlay,
  CheckoutProgressIndicator,
} from '@/components/ui/CheckoutSkeleton';
import MobileCheckoutLayout from '@/components/ui/MobileCheckoutLayout';
import { useGlobalState } from '@/lib/store/context';
import type { Address } from '@/lib/types';

function CheckoutFormContent() {
  const { state, setCheckoutStep, setShippingAddress, setBillingAddress, setUseSameAddress } =
    useGlobalState();
  const { checkout, cart } = state;
  const [isAddressValid, setIsAddressValid] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const { registerStepRef } = useCheckoutFocus(checkout.step);

  const handleShippingAddressChange = (address: Address) => {
    setShippingAddress(address);
    if (checkout.useSameAddress) {
      setBillingAddress(address);
    }
  };

  const handleBillingAddressChange = (address: Address) => {
    setBillingAddress(address);
  };

  const handleUseSameAddressChange = (useSame: boolean) => {
    setUseSameAddress(useSame);
    if (useSame && checkout.shippingAddress) {
      setBillingAddress(checkout.shippingAddress);
    }
  };

  const handleContinueToPayment = async () => {
    if (isAddressValid) {
      setIsTransitioning(true);
      // Small delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 300));
      setCheckoutStep('payment');
      setIsTransitioning(false);
    }
  };

  const handleBackToShipping = async () => {
    setIsTransitioning(true);
    await new Promise((resolve) => setTimeout(resolve, 200));
    setCheckoutStep('shipping');
    setIsTransitioning(false);
  };

  const cartItems = cart.items.map((item) => ({
    product: item.product,
    quantity: item.quantity,
  }));

  return (
    <MobileCheckoutLayout>
      {/* Accessibility Announcements */}
      <CheckoutAccessibilityAnnouncements
        step={checkout.step}
        isProcessing={checkout.isProcessing || isTransitioning}
        errors={checkout.errors}
      />

      <ProgressAnnouncement
        currentStep={checkout.step === 'shipping' ? 1 : 2}
        totalSteps={2}
        stepName={checkout.step === 'shipping' ? 'Shipping Information' : 'Payment Details'}
      />

      <CheckoutLoadingOverlay isVisible={isTransitioning} message="Loading...">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Step Indicator */}
          <CheckoutProgressIndicator
            currentStep={checkout.step}
            isProcessing={checkout.isProcessing || isTransitioning}
          />

          {/* Form Content */}
          <div className="p-6">
            {checkout.step === 'shipping' && (
              <div
                className="space-y-6"
                ref={(el) => registerStepRef('shipping', el)}
                tabIndex={-1}
                aria-label="Shipping information step"
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Information</h2>
                  <AddressForm
                    address={checkout.shippingAddress}
                    onChange={handleShippingAddressChange}
                    onValidationChange={setIsAddressValid}
                    label="Shipping Address"
                    cartItems={cartItems}
                    totalPrice={cart.totalPrice}
                    showWhatsAppHelp={true}
                  />
                </div>

                {/* Use Same Address Toggle */}
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="useSameAddress"
                    checked={checkout.useSameAddress}
                    onChange={(e) => handleUseSameAddressChange(e.target.checked)}
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-offset-2"
                    aria-describedby="useSameAddress-description"
                  />
                  <label htmlFor="useSameAddress" className="text-sm text-gray-700 cursor-pointer">
                    Use shipping address for billing
                  </label>
                </div>
                <p id="useSameAddress-description" className="text-xs text-gray-500 ml-7">
                  Check this if your billing address is the same as your shipping address
                </p>

                {/* Billing Address */}
                {!checkout.useSameAddress && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Billing Information
                    </h3>
                    <AddressForm
                      address={checkout.billingAddress}
                      onChange={handleBillingAddressChange}
                      label="Billing Address"
                      cartItems={cartItems}
                      totalPrice={cart.totalPrice}
                      showWhatsAppHelp={false}
                    />
                  </div>
                )}

                {/* Continue Button */}
                <div className="pt-4">
                  <button
                    onClick={handleContinueToPayment}
                    disabled={!isAddressValid || checkout.isProcessing || isTransitioning}
                    className="w-full bg-primary text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-manipulation flex items-center justify-center space-x-2"
                    aria-label="Continue to payment step"
                  >
                    {checkout.isProcessing || isTransitioning ? (
                      <>
                        <svg
                          className="animate-spin h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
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
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <span>Continue to Payment</span>
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {checkout.step === 'payment' && (
              <div
                className="space-y-6"
                ref={(el) => registerStepRef('payment', el)}
                tabIndex={-1}
                aria-label="Payment information step"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Payment</h2>
                  <button
                    onClick={handleBackToShipping}
                    disabled={isTransitioning}
                    className="text-sm text-primary hover:text-primary-dark transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded px-2 py-1 disabled:opacity-50 flex items-center space-x-1"
                    aria-label="Go back to shipping information"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                    <span>Back to Shipping</span>
                  </button>
                </div>

                <PaymentSection />
              </div>
            )}
          </div>
        </div>
      </CheckoutLoadingOverlay>
    </MobileCheckoutLayout>
  );
}

// Wrapper component with error boundary
export default function CheckoutForm() {
  return (
    <CheckoutErrorBoundary>
      <CheckoutFormContent />
    </CheckoutErrorBoundary>
  );
}
