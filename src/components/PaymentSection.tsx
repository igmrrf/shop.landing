"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useGlobalState } from "@/lib/store/context";
import { useWhatsApp } from "@/hooks/useWhatsApp";
import { PaymentErrorBoundary } from "@/components/ui/CheckoutErrorBoundary";
import { CheckoutLoadingOverlay } from "@/components/ui/CheckoutSkeleton";
import {
  initializePaystackInline,
  generatePaymentReference,
  PaystackResponse,
} from "@/lib/utils/paystack";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";

function PaymentSectionContent() {
  const router = useRouter();
  const {
    state,
    setPaymentMethod,
    setPaymentReference,
    setCheckoutProcessing,
    setCheckoutError,
    clearCart,
  } = useGlobalState();
  const { cart, checkout } = state;
  const { contactWithCart, contactForPaymentIssue } = useWhatsApp();
  const [paymentError, setPaymentError] = useState<string>("");
  const [isInitializing, setIsInitializing] = useState(false);

  const handlePaystackPayment = async () => {
    try {
      setIsInitializing(true);
      setCheckoutProcessing(true);
      setPaymentError("");
      clearCheckoutErrors();

      if (!checkout.shippingAddress) {
        throw new Error("Shipping address is required");
      }

      const reference = generatePaymentReference("ORDER");
      setPaymentReference(reference);
      setPaymentMethod("paystack");

      await initializePaystackInline({
        email: checkout.shippingAddress.email,
        amount: cart.totalPrice,
        reference,
        metadata: {
          orderId: reference,
          customerName: `${checkout.shippingAddress.firstName} ${checkout.shippingAddress.lastName}`,
          customerPhone: checkout.shippingAddress.phone,
          items: cart.items.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            quantity: item.quantity,
            unitPrice: item.product.price,
            totalPrice: item.product.price * item.quantity,
          })),
        },
        onSuccess: handlePaymentSuccess,
        onClose: handlePaymentClose,
      });
    } catch (error) {
      console.error("Payment initialization error:", error);
      setPaymentError(
        error instanceof Error ? error.message : "Failed to initialize payment",
      );
      setCheckoutProcessing(false);
    } finally {
      setIsInitializing(false);
    }
  };

  const handlePaymentSuccess = async (response: PaystackResponse) => {
    try {
      // Verify payment on the server
      const verifyResponse = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reference: response.reference,
          shippingAddress: checkout.shippingAddress,
          billingAddress: checkout.billingAddress || checkout.shippingAddress,
          cartItems: cart.items,
          totalAmount: cart.totalPrice,
        }),
      });

      if (!verifyResponse.ok) {
        throw new Error("Payment verification failed");
      }

      const verifyData = await verifyResponse.json();

      if (verifyData.success) {
        // Clear cart and redirect to success page
        clearCart();
        router.push(`/checkout/success?reference=${response.reference}`);
      } else {
        throw new Error(verifyData.message || "Payment verification failed");
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      setPaymentError(
        error instanceof Error ? error.message : "Payment verification failed",
      );
    } finally {
      setCheckoutProcessing(false);
    }
  };

  const handlePaymentClose = () => {
    setCheckoutProcessing(false);
    setPaymentError(
      "Payment was cancelled. You can try again or contact us via WhatsApp for assistance.",
    );
  };

  const handleWhatsAppFallback = () => {
    const cartItems = cart.items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
    }));

    contactWithCart(cartItems, cart.totalPrice, cart.totalItems);
  };

  const handlePaymentErrorWhatsApp = () => {
    if (checkout.paymentReference) {
      contactForPaymentIssue(
        checkout.paymentReference,
        cart.totalPrice,
        paymentError || "Payment processing failed",
      );
    } else {
      handleWhatsAppFallback();
    }
  };

  const clearCheckoutErrors = () => {
    setCheckoutError("general", undefined);
    setCheckoutError("payment", undefined);
  };

  return (
    <CheckoutLoadingOverlay
      isVisible={isInitializing}
      message="Initializing secure payment..."
    >
      <div className="space-y-6">
        {/* Payment Method Selection */}
        <div>
          <h3 className="text-base font-medium text-gray-900 mb-4">
            Payment Method
          </h3>

          <div className="space-y-3">
            {/* Paystack Option */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <input
                  type="radio"
                  id="paystack"
                  name="paymentMethod"
                  checked={
                    checkout.paymentMethod === "paystack" ||
                    checkout.paymentMethod === null
                  }
                  onChange={() => setPaymentMethod("paystack")}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
                />
                <label htmlFor="paystack" className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Card Payment
                      </p>
                      <p className="text-xs text-gray-500">
                        Pay securely with your debit/credit card
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Image
                        src="/paystack-logo.svg"
                        width={20}
                        height={20}
                        alt="Paystack"
                        className="h-6"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <span className="text-xs text-gray-500">
                        Powered by Paystack
                      </span>
                    </div>
                  </div>
                </label>
              </div>

              <div className="mt-3 text-xs text-gray-500">
                <p>Accepted cards: Visa, Mastercard, Verve</p>
                <p>Your payment information is encrypted and secure</p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Error */}
        {paymentError && (
          <div
            className="bg-red-50 border border-red-200 rounded-lg p-4"
            role="alert"
            aria-live="assertive"
          >
            <div className="flex items-start space-x-3">
              <svg
                className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-red-800">
                  Payment Error
                </h4>
                <p className="text-sm text-red-700 mt-1">{paymentError}</p>
                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handlePaystackPayment}
                    disabled={checkout.isProcessing}
                    className="text-sm px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
                    aria-label="Retry payment"
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={handlePaymentErrorWhatsApp}
                    className="text-sm px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors flex items-center space-x-1"
                    aria-label="Get help with payment via WhatsApp"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.700" />
                    </svg>
                    <span>Get Help</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Order Total */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-base font-medium text-gray-900">
              Total Amount
            </span>
            <span className="text-lg font-bold text-gray-900">
              {formatPrice(cart.totalPrice)}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Including all applicable taxes and fees
          </p>
        </div>

        {/* Payment Buttons */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handlePaystackPayment}
            disabled={
              checkout.isProcessing ||
              !checkout.shippingAddress ||
              isInitializing
            }
            className="w-full bg-primary text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2 touch-manipulation"
            aria-label={`Pay ${formatPrice(cart.totalPrice)} via card payment`}
          >
            {checkout.isProcessing || isInitializing ? (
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
                <span>
                  {isInitializing ? "Initializing..." : "Processing Payment..."}
                </span>
              </>
            ) : (
              <>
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
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                </svg>
                <span>Pay {formatPrice(cart.totalPrice)}</span>
              </>
            )}
          </button>

          {/* WhatsApp Alternative */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleWhatsAppFallback}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors flex items-center justify-center space-x-2 touch-manipulation"
            aria-label="Contact support via WhatsApp for order assistance"
          >
            <svg
              className="w-4 h-4"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.700" />
            </svg>
            <span>Contact via WhatsApp</span>
          </button>

          <p className="text-xs text-gray-500 text-center">
            Having trouble with payment? Contact us directly on WhatsApp for
            assistance with your order.
          </p>
        </div>

        {/* Security Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <svg
              className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-blue-800">
                Secure Payment
              </h4>
              <p className="text-sm text-blue-700 mt-1">
                Your payment is processed securely through Paystack. We never
                store your card details.
              </p>
            </div>
          </div>
        </div>
      </div>
    </CheckoutLoadingOverlay>
  );
}

// Wrapper component with error boundary
export default function PaymentSection() {
  return (
    <PaymentErrorBoundary
      onPaymentError={(error) => console.error("Payment section error:", error)}
    >
      <PaymentSectionContent />
    </PaymentErrorBoundary>
  );
}

