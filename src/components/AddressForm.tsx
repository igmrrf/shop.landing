'use client';

import { useState, useEffect, useRef } from 'react';
import { Address } from '@/lib/types';
import { useWhatsApp } from '@/hooks/useWhatsApp';
import { AddressErrorBoundary } from '@/components/ui/CheckoutErrorBoundary';
import { AddressFormSkeleton } from '@/components/ui/CheckoutSkeleton';

interface AddressFormProps {
  address: Address | null;
  onChange: (address: Address) => void;
  onValidationChange?: (isValid: boolean) => void;
  label?: string;
  isLoading?: boolean;
  cartItems?: Array<{ product: any; quantity: number }>;
  totalPrice?: number;
  showWhatsAppHelp?: boolean;
}

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo',
  'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa',
  'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba',
  'Yobe', 'Zamfara'
];

function AddressFormContent({ 
  address, 
  onChange, 
  onValidationChange, 
  label = "Address",
  isLoading = false,
  cartItems,
  totalPrice,
  showWhatsAppHelp = true
}: AddressFormProps) {
  const { contactForAddressHelp } = useWhatsApp();
  const firstInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Address>({
    firstName: address?.firstName || '',
    lastName: address?.lastName || '',
    email: address?.email || '',
    phone: address?.phone || '',
    street: address?.street || '',
    city: address?.city || '',
    state: address?.state || '',
    postalCode: address?.postalCode || '',
    country: address?.country || 'Nigeria',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Address, boolean>>>({});

  // Validation rules
  const validateField = (name: keyof Address, value: string): string => {
    switch (name) {
      case 'firstName':
      case 'lastName':
        return value.trim().length < 2 ? 'Must be at least 2 characters' : '';
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return !emailRegex.test(value) ? 'Please enter a valid email address' : '';
      case 'phone':
        const phoneRegex = /^(\+234|0)[789][01]\d{8}$/;
        return !phoneRegex.test(value.replace(/\s/g, '')) ? 'Please enter a valid Nigerian phone number' : '';
      case 'street':
        return value.trim().length < 5 ? 'Please enter a complete street address' : '';
      case 'city':
        return value.trim().length < 2 ? 'Please enter a valid city' : '';
      case 'state':
        return !NIGERIAN_STATES.includes(value) ? 'Please select a valid state' : '';
      case 'postalCode':
        const postalRegex = /^\d{6}$/;
        return !postalRegex.test(value) ? 'Please enter a valid 6-digit postal code' : '';
      default:
        return '';
    }
  };

  // Handle input changes
  const handleChange = (name: keyof Address, value: string) => {
    const newFormData = { ...formData, [name]: value };
    setFormData(newFormData);
    
    // Validate field if it has been touched
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
    
    // Call onChange callback
    onChange(newFormData);
  };

  // Handle field blur
  const handleBlur = (name: keyof Address) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const value = formData[name];
    if (typeof value === 'string') {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  // Check if form is valid
  const isFormValid = () => {
    const requiredFields: (keyof Address)[] = [
      'firstName', 'lastName', 'email', 'phone', 'street', 'city', 'state', 'postalCode'
    ];
    
    return requiredFields.every(field => {
      const value = formData[field];
      return typeof value === 'string' && value.trim() !== '' && validateField(field, value) === '';
    });
  };

  // Update validation status
  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(isFormValid());
    }
  }, [formData, onValidationChange]);

  // Focus first input on mount for better accessibility
  useEffect(() => {
    if (firstInputRef.current && !address?.firstName) {
      firstInputRef.current.focus();
    }
  }, [address]);

  // Handle WhatsApp help
  const handleWhatsAppHelp = () => {
    if (cartItems && totalPrice) {
      contactForAddressHelp(cartItems, totalPrice, formData);
    }
  };

  // Show loading skeleton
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
            aria-label="Get help with address via WhatsApp"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.700" />
            </svg>
            <span>Need help?</span>
          </button>
        )}
      </div>
      
      {/* Name Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
            First Name *
          </label>
          <input
            ref={firstInputRef}
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={(e) => handleChange('firstName', e.target.value)}
            onBlur={() => handleBlur('firstName')}
            className={`w-full px-3 py-3 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-base sm:text-sm ${
              errors.firstName && touched.firstName ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter first name"
            autoComplete="given-name"
            aria-invalid={errors.firstName && touched.firstName ? 'true' : 'false'}
            aria-describedby={errors.firstName && touched.firstName ? 'firstName-error' : undefined}
          />
          {errors.firstName && touched.firstName && (
            <p id="firstName-error" className="text-red-600 text-xs mt-1" role="alert">
              {errors.firstName}
            </p>
          )}
        </div>
        
        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
            Last Name *
          </label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={(e) => handleChange('lastName', e.target.value)}
            onBlur={() => handleBlur('lastName')}
            className={`w-full px-3 py-3 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-base sm:text-sm ${
              errors.lastName && touched.lastName ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter last name"
            autoComplete="family-name"
            aria-invalid={errors.lastName && touched.lastName ? 'true' : 'false'}
            aria-describedby={errors.lastName && touched.lastName ? 'lastName-error' : undefined}
          />
          {errors.lastName && touched.lastName && (
            <p id="lastName-error" className="text-red-600 text-xs mt-1" role="alert">
              {errors.lastName}
            </p>
          )}
        </div>
      </div>

      {/* Contact Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            className={`w-full px-3 py-3 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-base sm:text-sm ${
              errors.email && touched.email ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter email address"
            autoComplete="email"
            aria-invalid={errors.email && touched.email ? 'true' : 'false'}
            aria-describedby={errors.email && touched.email ? 'email-error' : undefined}
          />
          {errors.email && touched.email && (
            <p id="email-error" className="text-red-600 text-xs mt-1" role="alert">
              {errors.email}
            </p>
          )}
        </div>
        
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number *
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            className={`w-full px-3 py-3 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-base sm:text-sm ${
              errors.phone && touched.phone ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="e.g., 08012345678"
            autoComplete="tel"
            aria-invalid={errors.phone && touched.phone ? 'true' : 'false'}
            aria-describedby={errors.phone && touched.phone ? 'phone-error' : undefined}
          />
          {errors.phone && touched.phone && (
            <p id="phone-error" className="text-red-600 text-xs mt-1" role="alert">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      {/* Street Address */}
      <div>
        <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1">
          Street Address *
        </label>
        <input
          type="text"
          id="street"
          name="street"
          value={formData.street}
          onChange={(e) => handleChange('street', e.target.value)}
          onBlur={() => handleBlur('street')}
          className={`w-full px-3 py-3 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-base sm:text-sm ${
            errors.street && touched.street ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter street address"
          autoComplete="street-address"
          aria-invalid={errors.street && touched.street ? 'true' : 'false'}
          aria-describedby={errors.street && touched.street ? 'street-error' : undefined}
        />
        {errors.street && touched.street && (
          <p id="street-error" className="text-red-600 text-xs mt-1" role="alert">
            {errors.street}
          </p>
        )}
      </div>

      {/* City, State, Postal Code */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
            City *
          </label>
          <input
            type="text"
            id="city"
            name="city"
            value={formData.city}
            onChange={(e) => handleChange('city', e.target.value)}
            onBlur={() => handleBlur('city')}
            className={`w-full px-3 py-3 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-base sm:text-sm ${
              errors.city && touched.city ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter city"
            autoComplete="address-level2"
            aria-invalid={errors.city && touched.city ? 'true' : 'false'}
            aria-describedby={errors.city && touched.city ? 'city-error' : undefined}
          />
          {errors.city && touched.city && (
            <p id="city-error" className="text-red-600 text-xs mt-1" role="alert">
              {errors.city}
            </p>
          )}
        </div>
        
        <div>
          <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
            State *
          </label>
          <select
            id="state"
            name="state"
            value={formData.state}
            onChange={(e) => handleChange('state', e.target.value)}
            onBlur={() => handleBlur('state')}
            className={`w-full px-3 py-3 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-base sm:text-sm ${
              errors.state && touched.state ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            autoComplete="address-level1"
            aria-invalid={errors.state && touched.state ? 'true' : 'false'}
            aria-describedby={errors.state && touched.state ? 'state-error' : undefined}
          >
            <option value="">Select state</option>
            {NIGERIAN_STATES.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
          {errors.state && touched.state && (
            <p id="state-error" className="text-red-600 text-xs mt-1" role="alert">
              {errors.state}
            </p>
          )}
        </div>
        
        <div>
          <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">
            Postal Code *
          </label>
          <input
            type="text"
            id="postalCode"
            name="postalCode"
            value={formData.postalCode}
            onChange={(e) => handleChange('postalCode', e.target.value)}
            onBlur={() => handleBlur('postalCode')}
            className={`w-full px-3 py-3 sm:py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-base sm:text-sm ${
              errors.postalCode && touched.postalCode ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="123456"
            maxLength={6}
            autoComplete="postal-code"
            aria-invalid={errors.postalCode && touched.postalCode ? 'true' : 'false'}
            aria-describedby={errors.postalCode && touched.postalCode ? 'postalCode-error' : undefined}
          />
          {errors.postalCode && touched.postalCode && (
            <p id="postalCode-error" className="text-red-600 text-xs mt-1" role="alert">
              {errors.postalCode}
            </p>
          )}
        </div>
      </div>

      {/* Country (Fixed to Nigeria for now) */}
      <div>
        <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
          Country
        </label>
        <input
          type="text"
          id="country"
          name="country"
          value={formData.country}
          readOnly
          className="w-full px-3 py-3 sm:py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 text-base sm:text-sm"
          autoComplete="country-name"
          aria-label="Country (read-only)"
        />
      </div>
    </div>
  );
}

// Wrapper component with error boundary
export default function AddressForm(props: AddressFormProps) {
  return (
    <AddressErrorBoundary onAddressError={(error) => console.error('Address form error:', error)}>
      <AddressFormContent {...props} />
    </AddressErrorBoundary>
  );
}