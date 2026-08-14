import { createServerFn } from '@tanstack/start-client-core';
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getBrands,
  getCategories,
  getConditions,
  getPriceRange,
  getProductById,
  getProductBySlug,
  updateProduct,
} from '@/lib/data';
import type { Product } from '@/lib/types';

export const fetchProductsServer = createServerFn({ method: 'GET' })
  .validator(
    (input?: {
      includeMetadata?: boolean;
      inStockOnly?: boolean;
      category?: string;
      brand?: string;
    }) => input,
  )
  .handler(async ({ data }) => {
    const products = await getAllProducts();

    let filtered = products;
    if (data?.inStockOnly) {
      filtered = filtered.filter((p) => p.inStock);
    }
    if (data?.category && data.category !== 'all') {
      filtered = filtered.filter((p) => p.category === data.category);
    }
    if (data?.brand && data.brand !== 'all') {
      filtered = filtered.filter((p) => p.brand === data.brand);
    }

    if (data?.includeMetadata) {
      const [brands, categories, conditions, priceRange] = await Promise.all([
        getBrands(),
        getCategories(),
        getConditions(),
        getPriceRange(),
      ]);

      const inStockCount = products.filter((p) => p.inStock).length;
      const outOfStockCount = products.length - inStockCount;

      return {
        products: filtered,
        metadata: {
          brands,
          categories,
          conditions,
          priceRange,
          totalCount: products.length,
          inStockCount,
          outOfStockCount,
        },
      };
    }

    return {
      products: filtered,
    };
  });

export const fetchProductByIdServer = createServerFn({ method: 'GET' })
  .validator((idOrSlug: string) => idOrSlug)
  .handler(async ({ data: idOrSlug }) => {
    let product = await getProductBySlug(idOrSlug);
    if (!product) {
      product = await getProductById(idOrSlug);
    }
    return product;
  });

export const updateProductServer = createServerFn({ method: 'POST' })
  .validator((payload: { id: string; data: Partial<Omit<Product, 'id'>> }) => payload)
  .handler(async ({ data }) => {
    const updated = await updateProduct(data.id, data.data);
    if (!updated) {
      throw new Error('Product not found or update failed');
    }
    return updated;
  });

export const createProductServer = createServerFn({ method: 'POST' })
  .validator((productData: Omit<Product, 'id' | 'slug'>) => productData)
  .handler(async ({ data }) => {
    return await createProduct(data);
  });

export const deleteProductServer = createServerFn({ method: 'POST' })
  .validator((productId: string) => productId)
  .handler(async ({ data: productId }) => {
    return await deleteProduct(productId);
  });
