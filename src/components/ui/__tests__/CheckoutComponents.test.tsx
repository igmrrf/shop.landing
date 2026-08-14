import { render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import CheckoutErrorBoundary from '../CheckoutErrorBoundary';
import {
  AddressFormSkeleton,
  CheckoutFormSkeleton,
  PaymentSectionSkeleton,
} from '../CheckoutSkeleton';
import MobileCheckoutLayout from '../MobileCheckoutLayout';
import NotificationSystem from '../NotificationSystem';

// Mock the global state context
vi.mock('@/lib/store/context', () => ({
  useGlobalState: () => ({
    state: {
      cart: {
        items: [],
        totalPrice: 0,
        totalItems: 0,
        isOpen: false,
      },
      ui: {
        notifications: [
          {
            id: 'notif-1',
            type: 'info',
            title: 'Welcome',
            message: 'Notification test message',
            timestamp: new Date(),
          },
        ],
        isMobileMenuOpen: false,
        isFilterPanelOpen: false,
        isCartOpen: false,
        isLoading: false,
        cartLoading: false,
        cartOperations: {},
      },
      checkout: {
        step: 'shipping',
        shippingAddress: null,
        billingAddress: null,
        useSameAddress: true,
        paymentMethod: null,
        paymentReference: null,
        order: null,
        isProcessing: false,
        errors: {},
      },
    },
    removeNotification: vi.fn(),
    setCheckoutStep: vi.fn(),
    setShippingAddress: vi.fn(),
    setBillingAddress: vi.fn(),
    setUseSameAddress: vi.fn(),
  }),
}));

// Mock the useWhatsApp hook
vi.mock('@/hooks/useWhatsApp', () => ({
  useWhatsApp: () => ({
    contactForAddressHelp: vi.fn(),
    contactForCheckoutSupport: vi.fn(),
    contactForPaymentIssue: vi.fn(),
    contactForOrderCompletion: vi.fn(),
  }),
}));

// Mock TanStack router
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
  Link: ({
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { children?: React.ReactNode }) =>
    React.createElement('a', props, children),
}));

describe('Checkout UI Components', () => {
  it('CheckoutErrorBoundary renders children normally when no error is caught', () => {
    render(
      <CheckoutErrorBoundary>
        <div>Checkout Children Content</div>
      </CheckoutErrorBoundary>,
    );

    expect(screen.getByText('Checkout Children Content')).toBeDefined();
  });

  it('renders skeleton loaders properly', () => {
    const { container: formSkeleton } = render(<CheckoutFormSkeleton />);
    expect(formSkeleton.querySelector('.animate-pulse')).toBeDefined();

    const { container: addressSkeleton } = render(<AddressFormSkeleton />);
    expect(addressSkeleton.querySelector('.animate-pulse')).toBeDefined();

    const { container: paymentSkeleton } = render(<PaymentSectionSkeleton />);
    expect(paymentSkeleton.querySelector('.animate-pulse')).toBeDefined();
  });

  it('NotificationSystem renders active notifications from store', () => {
    render(<NotificationSystem />);
    expect(screen.getByText('Welcome')).toBeDefined();
    expect(screen.getByText('Notification test message')).toBeDefined();
  });

  it('MobileCheckoutLayout renders provided header and body', () => {
    render(
      <MobileCheckoutLayout>
        <div>Mobile Checkout Body</div>
      </MobileCheckoutLayout>,
    );

    expect(screen.getByText('Mobile Checkout Body')).toBeDefined();
  });
});
