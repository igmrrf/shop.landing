'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Product } from '@/lib/types';
import { useProduct, useProducts } from '@/hooks/useProducts';
import { useGlobalState } from '@/lib/store/context';
import Dropdown from '@/components/ui/Dropdown';
import ImageUpload from '@/components/ui/ImageUpload';
import { clearBrowserCache, invalidateServerCache } from '@/lib/cache';

interface ProductEditPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ProductEditPage({ params }: ProductEditPageProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<Product>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Unwrap params Promise for Next.js 15 compatibility
  const resolvedParams = use(params);

  // Global state for notifications
  const { addNotification } = useGlobalState();

  // Fetch product data from API
  const { product, loading: isLoading, error } = useProduct({ id: resolvedParams.id });
  
  // Fetch metadata for form options
  const { metadata } = useProducts({ includeMetadata: true });

  // Check if running on localhost
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isLocalhost = window.location.hostname === 'localhost' || 
                         window.location.hostname === '127.0.0.1';
      
      if (!isLocalhost) {
        router.push('/');
        return;
      }
    }
  }, [router]);

  // Update form data when product loads
  useEffect(() => {
    if (product) {
      setFormData(product);
    }
  }, [product]);

  // Auto-update stock status when quantity changes
  useEffect(() => {
    if (formData.quantity === 0 && formData.inStock) {
      setFormData(prev => ({
        ...prev,
        inStock: false
      }));
    }
  }, [formData.quantity, formData.inStock]);

  const handleInputChange = (field: keyof Product, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateField = (field: keyof Product, value: any): string | null => {
    switch (field) {
      case 'name':
        if (!value?.trim()) return 'Product name is required';
        if (value.trim().length < 3) return 'Product name must be at least 3 characters long';
        if (value.trim().length > 100) return 'Product name must be less than 100 characters';
        break;
      
      case 'price':
        if (!value || value <= 0) return 'Price must be greater than 0';
        if (value > 999999) return 'Price must be less than $999,999';
        if (!/^\d+(\.\d{1,2})?$/.test(value.toString())) return 'Price must be a valid amount with up to 2 decimal places';
        break;
      
      case 'quantity':
        if (value === undefined || value < 0) return 'Quantity must be 0 or greater';
        if (value > 9999) return 'Quantity must be less than 10,000';
        if (!Number.isInteger(value)) return 'Quantity must be a whole number';
        break;
      
      case 'originalPrice':
        if (value !== undefined && value !== null) {
          if (value <= 0) return 'Original price must be greater than 0';
          if (value > 999999) return 'Original price must be less than $999,999';
          if (!/^\d+(\.\d{1,2})?$/.test(value.toString())) return 'Original price must be a valid amount with up to 2 decimal places';
          if (formData.price && value <= formData.price) return 'Original price should be higher than the current price';
        }
        break;
      
      case 'description':
        if (!value?.trim()) return 'Description is required';
        if (value.trim().length < 10) return 'Description must be at least 10 characters long';
        if (value.trim().length > 2000) return 'Description must be less than 2000 characters';
        break;
    }
    return null;
  };

  const handleFieldBlur = (field: keyof Product, value: any) => {
    const error = validateField(field, value);
    if (error) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: error
      }));
    }
  };

  const handleSpecificationChange = (key: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [key]: value
      }
    }));
  };

  const handleImagesChange = (images: string[]) => {
    setFormData(prev => ({
      ...prev,
      images
    }));
  };

  const getFieldClassName = (fieldName: string, baseClassName: string) => {
    const hasError = validationErrors[fieldName];
    return `${baseClassName} text-gray-900 placeholder-gray-500 ${hasError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-primary focus:border-primary'}`;
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Name validation
    if (!formData.name?.trim()) {
      errors.name = 'Product name is required';
    } else if (formData.name.trim().length < 3) {
      errors.name = 'Product name must be at least 3 characters long';
    } else if (formData.name.trim().length > 100) {
      errors.name = 'Product name must be less than 100 characters';
    }

    // Brand validation
    if (!formData.brand) {
      errors.brand = 'Brand is required';
    } else if (metadata?.brands && !metadata.brands.includes(formData.brand)) {
      errors.brand = 'Please select a valid brand from the list';
    }

    // Category validation
    if (!formData.category) {
      errors.category = 'Category is required';
    } else if (metadata?.categories && !metadata.categories.includes(formData.category)) {
      errors.category = 'Please select a valid category from the list';
    }

    // Condition validation
    if (!formData.condition) {
      errors.condition = 'Condition is required';
    } else if (metadata?.conditions && !metadata.conditions.includes(formData.condition)) {
      errors.condition = 'Please select a valid condition from the list';
    }

    // Price validation
    if (!formData.price || formData.price <= 0) {
      errors.price = 'Price must be greater than 0';
    } else if (formData.price > 999999) {
      errors.price = 'Price must be less than $999,999';
    } else if (!/^\d+(\.\d{1,2})?$/.test(formData.price.toString())) {
      errors.price = 'Price must be a valid amount with up to 2 decimal places';
    }

    // Quantity validation
    if (formData.quantity === undefined || formData.quantity < 0) {
      errors.quantity = 'Quantity must be 0 or greater';
    } else if (formData.quantity > 9999) {
      errors.quantity = 'Quantity must be less than 10,000';
    } else if (!Number.isInteger(formData.quantity)) {
      errors.quantity = 'Quantity must be a whole number';
    }

    // Original price validation
    if (formData.originalPrice !== undefined && formData.originalPrice !== null) {
      if (formData.originalPrice <= 0) {
        errors.originalPrice = 'Original price must be greater than 0';
      } else if (formData.originalPrice > 999999) {
        errors.originalPrice = 'Original price must be less than $999,999';
      } else if (!/^\d+(\.\d{1,2})?$/.test(formData.originalPrice.toString())) {
        errors.originalPrice = 'Original price must be a valid amount with up to 2 decimal places';
      } else if (formData.price && formData.originalPrice <= formData.price) {
        errors.originalPrice = 'Original price should be higher than the current price';
      }
    }

    // Description validation
    if (!formData.description?.trim()) {
      errors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters long';
    } else if (formData.description.trim().length > 2000) {
      errors.description = 'Description must be less than 2000 characters';
    }

    // Images validation
    if (!formData.images || formData.images.length === 0) {
      errors.images = 'At least one product image is required';
    } else {
      // Validate each image URL
      const invalidImages = formData.images.filter(img => {
        if (!img || !img.trim()) return true;
        try {
          new URL(img);
          return !/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(img);
        } catch {
          return true;
        }
      });
      
      if (invalidImages.length > 0) {
        errors.images = 'All image URLs must be valid and point to image files (jpg, png, gif, webp, svg)';
      }
    }

    // Specifications validation (optional but if provided should be valid)
    if (formData.specifications) {
      const specEntries = Object.entries(formData.specifications);
      const invalidSpecs = specEntries.filter(([key, value]) => 
        !key.trim() || !value.trim() || key.length > 50 || value.length > 200
      );
      
      if (invalidSpecs.length > 0) {
        errors.specifications = 'All specification keys and values must be provided and be reasonable length (key ≤ 50 chars, value ≤ 200 chars)';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    // Clear previous validation errors
    setValidationErrors({});

    // Validate form
    if (!validateForm()) {
      const errorCount = Object.keys(validationErrors).length;
      addNotification({
        type: 'error',
        title: 'Validation Error',
        message: `Please fix ${errorCount} validation error${errorCount > 1 ? 's' : ''} below and try again.`,
        duration: 5000,
      });
      
      // Scroll to first error
      const firstErrorField = Object.keys(validationErrors)[0];
      const errorElement = document.querySelector(`[name="${firstErrorField}"], [data-field="${firstErrorField}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSaving(true);
    
    try {
      const response = await fetch(`/api/products/${resolvedParams.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle server-side validation errors
        if (response.status === 400 && errorData.details && Array.isArray(errorData.details)) {
          const serverErrors: Record<string, string> = {};
          errorData.details.forEach((detail: string) => {
            // Map server validation errors to form fields
            if (detail.includes('Name')) serverErrors.name = detail;
            else if (detail.includes('Price')) serverErrors.price = detail;
            else if (detail.includes('Brand')) serverErrors.brand = detail;
            else if (detail.includes('Category')) serverErrors.category = detail;
            else if (detail.includes('Condition')) serverErrors.condition = detail;
            else if (detail.includes('Images')) serverErrors.images = detail;
            else if (detail.includes('Description')) serverErrors.description = detail;
            else if (detail.includes('Quantity')) serverErrors.quantity = detail;
          });
          
          setValidationErrors(serverErrors);
          
          addNotification({
            type: 'error',
            title: 'Validation Error',
            message: 'Please fix the server validation errors and try again.',
            duration: 5000,
          });
          return;
        }
        
        throw new Error(errorData.error || 'Failed to update product');
      }

      const result = await response.json();
      
      addNotification({
        type: 'success',
        title: 'Product Updated',
        message: `${formData.name} has been updated successfully!`,
        duration: 4000,
      });
      
      // Clear browser cache and invalidate server cache to ensure fresh data
      await Promise.all([
        clearBrowserCache(),
        invalidateServerCache([
          '/',
          `/product/${resolvedParams.id}`,
          '/api/products',
          `/api/products/${resolvedParams.id}`,
        ])
      ]);
      
      // Refresh the product data
      if (result.product) {
        setFormData(result.product);
      }
    } catch (error) {
      console.error('Error updating product:', error);
      
      let errorMessage = 'Failed to update product. Please try again.';
      
      if (error instanceof Error) {
        if (error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: errorMessage,
        duration: 6000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || (!product && !isLoading)) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
        <p className="text-gray-600 mb-6">
          {error || "The product you're trying to edit doesn't exist."}
        </p>
        <button
          onClick={() => router.push('/')}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Edit Product</h2>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            ← Back to Products
          </button>
        </div>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                onBlur={(e) => handleFieldBlur('name', e.target.value)}
                className={getFieldClassName('name', 'w-full px-3 py-2 border rounded-lg focus:ring-2')}
                placeholder="Enter product name (3-100 characters)"
              />
              {validationErrors.name && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand *
              </label>
              <Dropdown
                options={metadata?.brands.map(brand => ({ value: brand, label: brand })) || []}
                value={formData.brand || ''}
                onChange={(value) => handleInputChange('brand', value)}
                placeholder="Select Brand"
                error={!!validationErrors.brand}
              />
              {validationErrors.brand && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.brand}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <Dropdown
                options={metadata?.categories.map(category => ({ 
                  value: category, 
                  label: category === 'mobile' ? 'Mobile Phones' : category.charAt(0).toUpperCase() + category.slice(1)
                })) || []}
                value={formData.category || ''}
                onChange={(value) => handleInputChange('category', value)}
                placeholder="Select Category"
                error={!!validationErrors.category}
              />
              {validationErrors.category && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.category}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Condition *
              </label>
              <Dropdown
                options={metadata?.conditions.map(condition => ({ 
                  value: condition, 
                  label: condition.charAt(0).toUpperCase() + condition.slice(1)
                })) || []}
                value={formData.condition || ''}
                onChange={(value) => handleInputChange('condition', value)}
                placeholder="Select Condition"
                error={!!validationErrors.condition}
              />
              {validationErrors.condition && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.condition}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="999999"
                value={formData.price || ''}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                onBlur={(e) => handleFieldBlur('price', parseFloat(e.target.value) || 0)}
                className={getFieldClassName('price', 'w-full px-3 py-2 border rounded-lg focus:ring-2')}
                placeholder="0.00"
              />
              {validationErrors.price && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.price}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Original Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="999999"
                value={formData.originalPrice || ''}
                onChange={(e) => handleInputChange('originalPrice', parseFloat(e.target.value) || undefined)}
                onBlur={(e) => handleFieldBlur('originalPrice', parseFloat(e.target.value) || undefined)}
                className={getFieldClassName('originalPrice', 'w-full px-3 py-2 border rounded-lg focus:ring-2')}
                placeholder="Optional - for showing discounts"
              />
              {validationErrors.originalPrice && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.originalPrice}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity *
              </label>
              <input
                type="number"
                min="0"
                max="9999"
                value={formData.quantity || 0}
                onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 0)}
                onBlur={(e) => handleFieldBlur('quantity', parseInt(e.target.value) || 0)}
                className={getFieldClassName('quantity', 'w-full px-3 py-2 border rounded-lg focus:ring-2')}
                placeholder="0"
              />
              {validationErrors.quantity && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.quantity}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description * 
              <span className="text-xs text-gray-500 font-normal">
                ({(formData.description || '').length}/2000 characters)
              </span>
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => handleInputChange('description', e.target.value)}
              onBlur={(e) => handleFieldBlur('description', e.target.value)}
              rows={4}
              maxLength={2000}
              className={getFieldClassName('description', 'w-full px-3 py-2 border rounded-lg focus:ring-2')}
              placeholder="Enter a detailed description of the product (minimum 10 characters)..."
            />
            {validationErrors.description && (
              <p className="mt-1 text-sm text-red-600">{validationErrors.description}</p>
            )}
          </div>

          {/* Stock Status */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Stock Management</h3>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.inStock || false}
                  onChange={(e) => handleInputChange('inStock', e.target.checked)}
                  className="mr-3 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700">Product is in stock</span>
              </label>
              {(formData.quantity || 0) === 0 && (
                <p className="text-sm text-amber-600 bg-amber-50 p-2 rounded">
                  ⚠️ Quantity is 0. Consider marking this product as out of stock.
                </p>
              )}
              {!formData.inStock && (
                <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
                  This product is marked as out of stock and will not appear in the main showcase.
                </p>
              )}
            </div>
          </div>

          {/* Images */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Images *
            </label>
            <ImageUpload
              images={formData.images || []}
              onChange={handleImagesChange}
              error={!!validationErrors.images}
            />
            {validationErrors.images && (
              <p className="mt-1 text-sm text-red-600">{validationErrors.images}</p>
            )}
          </div>

          {/* Specifications */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specifications
            </label>
            <div className="space-y-3">
              {Object.entries(formData.specifications || {}).map(([key, value]) => (
                <div key={key} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={key}
                    readOnly
                    className="px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
                    title="Specification key (read-only)"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleSpecificationChange(key, e.target.value)}
                    maxLength={200}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-gray-900 placeholder-gray-500"
                    placeholder="Enter specification value (max 200 characters)"
                  />
                </div>
              ))}
            </div>
            {validationErrors.specifications && (
              <p className="mt-1 text-sm text-red-600">{validationErrors.specifications}</p>
            )}
          </div>

          {/* Save Button */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <div className="text-sm text-gray-500">
              * Required fields
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push('/')}
                disabled={isSaving}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                type="button"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 min-w-[140px] justify-center"
                type="button"
              >
                {isSaving && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                )}
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}