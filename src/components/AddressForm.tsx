'use client';

import { useForm } from '@tanstack/react-form';
import { useEffect, useRef } from 'react';
import { AddressErrorBoundary } from '@/components/ui/CheckoutErrorBoundary';
import { AddressFormSkeleton } from '@/components/ui/CheckoutSkeleton';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import type { Address, Product } from '@/lib/types';

interface AddressFormProperties {
  address: Address | null;
  onChange: (address: Address) => void;
  onValidationChange?: (isValid: boolean) => void;
  label?: string;
  isLoading?: boolean;
  cartItems?: Array<{ product: Product; quantity: number }>;
  totalPrice?: number;
  showWhatsAppHelp?: boolean;
}

const NIGERIAN_STATES = [
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'FCT',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
];

function AddressFormContent({
  address,
  onChange,
  onValidationChange,
  label = 'Address',
  isLoading = false,
  cartItems,
  totalPrice,
  showWhatsAppHelp = true,
}: AddressFormProperties) {
  const { contactForAddressHelp } = useWhatsApp();
  const firstInputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    defaultValues: {
      firstName: address?.firstName || '',
      lastName: address?.lastName || '',
      email: address?.email || '',
      phone: address?.phone || '',
      street: address?.street || '',
      city: address?.city || '',
      state: address?.state || '',
      postalCode: address?.postalCode || '',
      country: address?.country || 'Nigeria',
    },
    onSubmit: async ({ value }) => {
      onChange(value);
    },
  });

  const formValues = form.state.values;

  useEffect(() => {
    onChange(formValues);

    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email);
    const isPhoneValid = /^(\+234|0)[789][01]\d{8}$/.test(formValues.phone.replace(/\s/g, ''));
    const isPostalValid = /^\d{6}$/.test(formValues.postalCode);
    const isStateValid = NIGERIAN_STATES.includes(formValues.state);

    const isValid =
      formValues.firstName.trim().length >= 2 &&
      formValues.lastName.trim().length >= 2 &&
      isEmailValid &&
      isPhoneValid &&
      formValues.street.trim().length >= 5 &&
      formValues.city.trim().length >= 2 &&
      isStateValid &&
      isPostalValid;

    if (onValidationChange) {
      onValidationChange(isValid);
    }
  }, [formValues, onChange, onValidationChange]);

  useEffect(() => {
    if (firstInputRef.current && !address?.firstName) {
      firstInputRef.current.focus();
    }
  }, [address]);

  const handleWhatsAppHelp = () => {
    if (cartItems && totalPrice) {
      contactForAddressHelp(cartItems, totalPrice, formValues);
    }
  };

  if (isLoading) {
    return <AddressFormSkeleton />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-medium text-gray-900">{label}</h3>
        {showWhatsAppHelp && cartItems && totalPrice && (
          <button
            type="button"
            onClick={handleWhatsAppHelp}
            className="text-sm text-green-600 hover:text-green-700 flex items-center space-x-1 transition-colors"
          >
            <span>Need help?</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <form.Field
          name="firstName"
          validators={{
            onChange: ({ value }) =>
              value.trim().length < 2 ? 'Must be at least 2 characters' : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name *
              </label>
              <input
                ref={firstInputRef}
                type="text"
                id="firstName"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                placeholder="Enter first name"
              />
              {field.state.meta.errors[0] && (
                <p className="text-red-600 text-xs mt-1">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="lastName"
          validators={{
            onChange: ({ value }) =>
              value.trim().length < 2 ? 'Must be at least 2 characters' : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                id="lastName"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                placeholder="Enter last name"
              />
              {field.state.meta.errors[0] && (
                <p className="text-red-600 text-xs mt-1">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <form.Field
          name="email"
          validators={{
            onChange: ({ value }) =>
              !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                ? 'Please enter a valid email address'
                : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                placeholder="you@example.com"
              />
              {field.state.meta.errors[0] && (
                <p className="text-red-600 text-xs mt-1">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="phone"
          validators={{
            onChange: ({ value }) =>
              !/^(\+234|0)[789][01]\d{8}$/.test(value.replace(/\s/g, ''))
                ? 'Please enter a valid Nigerian phone number'
                : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                id="phone"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                placeholder="0801 234 5678"
              />
              {field.state.meta.errors[0] && (
                <p className="text-red-600 text-xs mt-1">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>
      </div>

      <form.Field
        name="street"
        validators={{
          onChange: ({ value }) =>
            value.trim().length < 5 ? 'Please enter a complete street address' : undefined,
        }}
      >
        {(field) => (
          <div>
            <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1">
              Street Address *
            </label>
            <input
              type="text"
              id="street"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              placeholder="123 Example Street, Apartment 4B"
            />
            {field.state.meta.errors[0] && (
              <p className="text-red-600 text-xs mt-1">{field.state.meta.errors[0]}</p>
            )}
          </div>
        )}
      </form.Field>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <form.Field
          name="city"
          validators={{
            onChange: ({ value }) =>
              value.trim().length < 2 ? 'Please enter a valid city' : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                City *
              </label>
              <input
                type="text"
                id="city"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                placeholder="City"
              />
              {field.state.meta.errors[0] && (
                <p className="text-red-600 text-xs mt-1">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="state"
          validators={{
            onChange: ({ value }) =>
              !NIGERIAN_STATES.includes(value) ? 'Please select a valid state' : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                State *
              </label>
              <select
                id="state"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-white"
              >
                <option value="">Select State</option>
                {NIGERIAN_STATES.map((stateName) => (
                  <option key={stateName} value={stateName}>
                    {stateName}
                  </option>
                ))}
              </select>
              {field.state.meta.errors[0] && (
                <p className="text-red-600 text-xs mt-1">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="postalCode"
          validators={{
            onChange: ({ value }) =>
              !/^\d{6}$/.test(value) ? 'Enter a 6-digit postal code' : undefined,
          }}
        >
          {(field) => (
            <div>
              <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">
                Postal Code *
              </label>
              <input
                type="text"
                id="postalCode"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                placeholder="100001"
              />
              {field.state.meta.errors[0] && (
                <p className="text-red-600 text-xs mt-1">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>
      </div>
    </div>
  );
}

export default function AddressForm(props: AddressFormProperties) {
  return (
    <AddressErrorBoundary>
      <AddressFormContent {...props} />
    </AddressErrorBoundary>
  );
}
