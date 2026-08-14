'use client';

import { useForm } from '@tanstack/react-form';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import Dropdown from '@/components/ui/Dropdown';
import ImageUpload from '@/components/ui/ImageUpload';
import { useUpdateProductMutation } from '@/hooks/useProducts';
import { clearBrowserCache, invalidateServerCache } from '@/lib/cache';
import { useGlobalState } from '@/lib/store';
import type { Product } from '@/lib/types';

interface ProductEditFormProperties {
  product: Product;
  metadata?: {
    brands: string[];
    categories: string[];
    conditions: string[];
  };
}

export function ProductEditForm({ product, metadata }: ProductEditFormProperties) {
  const navigate = useNavigate();
  const { addNotification } = useGlobalState();
  const updateMutation = useUpdateProductMutation(product.id);
  const [specifications, setSpecifications] = useState<Record<string, string>>(
    product.specifications || {},
  );

  const form = useForm({
    defaultValues: {
      name: product.name,
      brand: product.brand,
      category: product.category,
      condition: product.condition,
      price: product.price,
      originalPrice: product.originalPrice ?? undefined,
      quantity: product.quantity ?? 1,
      inStock: product.inStock,
      description: product.description,
      images: product.images,
    },
    onSubmit: async ({ value }) => {
      try {
        const payload: Partial<Product> = {
          ...value,
          specifications,
          inStock: value.quantity === 0 ? false : value.inStock,
        };

        await updateMutation.mutateAsync(payload);

        addNotification({
          type: 'success',
          title: 'Product Updated',
          message: `${value.name} has been updated successfully!`,
          duration: 4000,
        });

        await Promise.all([
          clearBrowserCache(),
          invalidateServerCache([
            '/',
            `/product/${product.id}`,
            '/api/products',
            `/api/products/${product.id}`,
          ]),
        ]);
      } catch (error) {
        console.error('Error updating product:', error);
        addNotification({
          type: 'error',
          title: 'Update Failed',
          message: error instanceof Error ? error.message : 'Failed to update product',
          duration: 6000,
        });
      }
    },
  });

  const handleSpecificationChange = (key: string, value: string) => {
    setSpecifications((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form.Field
          name="name"
          validators={{
            onChange: ({ value }) => {
              if (!value?.trim()) return 'Product name is required';
              if (value.trim().length < 3) return 'Product name must be at least 3 characters';
              if (value.trim().length > 100) return 'Product name must be less than 100 characters';
              return undefined;
            },
          }}
        >
          {(field) => (
            <div>
              <label
                htmlFor="product-name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Product Name *
              </label>
              <input
                id="product-name"
                type="text"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 ${
                  field.state.meta.errors.length > 0
                    ? 'border-red-300 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-primary'
                }`}
                placeholder="Enter product name"
              />
              {field.state.meta.errors[0] && (
                <p className="mt-1 text-sm text-red-600">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="brand"
          validators={{
            onChange: ({ value }) => (!value ? 'Brand is required' : undefined),
          }}
        >
          {(field) => (
            <div>
              <label
                htmlFor="product-brand"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Brand *
              </label>
              <Dropdown
                options={
                  metadata?.brands.map((brandName) => ({
                    value: brandName,
                    label: brandName,
                  })) || []
                }
                value={field.state.value}
                onChange={(selectedValue) => field.handleChange(selectedValue as Product['brand'])}
                placeholder="Select Brand"
                error={field.state.meta.errors.length > 0}
              />
              {field.state.meta.errors[0] && (
                <p className="mt-1 text-sm text-red-600">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="category"
          validators={{
            onChange: ({ value }) => (!value ? 'Category is required' : undefined),
          }}
        >
          {(field) => (
            <div>
              <label
                htmlFor="product-category"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Category *
              </label>
              <Dropdown
                options={
                  metadata?.categories.map((categoryName) => ({
                    value: categoryName,
                    label:
                      categoryName === 'mobile'
                        ? 'Mobile Phones'
                        : categoryName.charAt(0).toUpperCase() + categoryName.slice(1),
                  })) || []
                }
                value={field.state.value}
                onChange={(selectedValue) =>
                  field.handleChange(selectedValue as Product['category'])
                }
                placeholder="Select Category"
                error={field.state.meta.errors.length > 0}
              />
              {field.state.meta.errors[0] && (
                <p className="mt-1 text-sm text-red-600">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="condition"
          validators={{
            onChange: ({ value }) => (!value ? 'Condition is required' : undefined),
          }}
        >
          {(field) => (
            <div>
              <label
                htmlFor="product-condition"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Condition *
              </label>
              <Dropdown
                options={
                  metadata?.conditions.map((conditionName) => ({
                    value: conditionName,
                    label: conditionName.charAt(0).toUpperCase() + conditionName.slice(1),
                  })) || []
                }
                value={field.state.value}
                onChange={(selectedValue) =>
                  field.handleChange(selectedValue as Product['condition'])
                }
                placeholder="Select Condition"
                error={field.state.meta.errors.length > 0}
              />
              {field.state.meta.errors[0] && (
                <p className="mt-1 text-sm text-red-600">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="price"
          validators={{
            onChange: ({ value }) => {
              if (value === undefined || value <= 0) return 'Price must be greater than 0';
              if (value > 999999) return 'Price must be less than $999,999';
              return undefined;
            },
          }}
        >
          {(field) => (
            <div>
              <label
                htmlFor="product-price"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Price ($) *
              </label>
              <input
                id="product-price"
                type="number"
                step="0.01"
                min="0"
                max="999999"
                value={field.state.value}
                onChange={(event) => field.handleChange(Number.parseFloat(event.target.value) || 0)}
                onBlur={field.handleBlur}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 ${
                  field.state.meta.errors.length > 0
                    ? 'border-red-300 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-primary'
                }`}
                placeholder="0.00"
              />
              {field.state.meta.errors[0] && (
                <p className="mt-1 text-sm text-red-600">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>

        <form.Field
          name="quantity"
          validators={{
            onChange: ({ value }) => {
              if (value === undefined || value < 0) return 'Quantity must be 0 or greater';
              if (value > 9999) return 'Quantity must be less than 10,000';
              return undefined;
            },
          }}
        >
          {(field) => (
            <div>
              <label
                htmlFor="product-quantity"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Quantity *
              </label>
              <input
                id="product-quantity"
                type="number"
                min="0"
                max="9999"
                value={field.state.value}
                onChange={(event) =>
                  field.handleChange(Number.parseInt(event.target.value, 10) || 0)
                }
                onBlur={field.handleBlur}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 ${
                  field.state.meta.errors.length > 0
                    ? 'border-red-300 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-primary'
                }`}
                placeholder="0"
              />
              {field.state.meta.errors[0] && (
                <p className="mt-1 text-sm text-red-600">{field.state.meta.errors[0]}</p>
              )}
            </div>
          )}
        </form.Field>
      </div>

      <form.Field
        name="description"
        validators={{
          onChange: ({ value }) => {
            if (!value?.trim()) return 'Description is required';
            if (value.trim().length < 10) return 'Description must be at least 10 characters';
            return undefined;
          },
        }}
      >
        {(field) => (
          <div>
            <label
              htmlFor="product-description"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Description *
            </label>
            <textarea
              id="product-description"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              rows={4}
              maxLength={2000}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 ${
                field.state.meta.errors.length > 0
                  ? 'border-red-300 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-primary'
              }`}
              placeholder="Enter product description"
            />
            {field.state.meta.errors[0] && (
              <p className="mt-1 text-sm text-red-600">{field.state.meta.errors[0]}</p>
            )}
          </div>
        )}
      </form.Field>

      <form.Field name="images">
        {(field) => (
          <div>
            <label
              htmlFor="product-images"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Product Images *
            </label>
            <ImageUpload
              images={field.state.value || []}
              onChange={(newImages) => field.handleChange(newImages)}
              error={field.state.value.length === 0}
            />
          </div>
        )}
      </form.Field>

      <div>
        <label htmlFor="specifications" className="block text-sm font-medium text-gray-700 mb-2">
          Specifications
        </label>
        <div className="space-y-3">
          {Object.entries(specifications).map(([key, value]) => (
            <div key={key} className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={key}
                readOnly
                className="px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
              />
              <input
                type="text"
                value={value}
                onChange={(event) => handleSpecificationChange(key, event.target.value)}
                maxLength={200}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary text-gray-900"
                placeholder="Specification value"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center pt-6 border-t border-gray-200">
        <span className="text-sm text-gray-500">* Required fields</span>
        <div className="flex gap-3">
          <button
            onClick={() => navigate({ to: '/' })}
            disabled={updateMutation.isPending}
            className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
            type="button"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </form>
  );
}
