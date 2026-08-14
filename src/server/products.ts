import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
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

const fetchProductsInputSchema = z
  .object({
    includeMetadata: z.boolean().optional().default(false),
    inStockOnly: z.boolean().optional().default(false),
    category: z.string().optional(),
    brand: z.string().optional(),
  })
  .optional();

export const fetchProductsServer = createServerFn({ method: 'GET' })
  .validator((input?: z.input<typeof fetchProductsInputSchema>) =>
    fetchProductsInputSchema.parse(input ?? {}),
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

const productIdOrSlugSchema = z.string().min(1, 'Product identifier is required');

export const fetchProductByIdServer = createServerFn({ method: 'GET' })
  .validator((idOrSlug: string) => productIdOrSlugSchema.parse(idOrSlug))
  .handler(async ({ data: idOrSlug }) => {
    let product = await getProductBySlug(idOrSlug);
    if (!product) {
      product = await getProductById(idOrSlug);
    }
    return product;
  });

const updateProductInputSchema = z.object({
  id: z.string().min(1),
  data: z.record(z.string(), z.unknown()),
});

export const updateProductServer = createServerFn({ method: 'POST' })
  .validator((payload: { id: string; data: Partial<Omit<Product, 'id'>> }) =>
    updateProductInputSchema.parse(payload),
  )
  .handler(async ({ data }) => {
    const updated = await updateProduct(data.id, data.data as Partial<Omit<Product, 'id'>>);
    if (!updated) {
      throw new Error('Product not found or update failed');
    }
    return updated;
  });

const createProductInputSchema = z.object({
  name: z.string().min(1),
  brand: z.enum(['Apple', 'Samsung', 'Google', 'LG']),
  category: z.enum(['mobile', 'desktop', 'monitor']),
  condition: z.enum(['new', 'used']),
  price: z.number().positive(),
  originalPrice: z.number().optional(),
  images: z.array(z.string()),
  specifications: z.record(z.string(), z.string()),
  description: z.string(),
  inStock: z.boolean(),
  quantity: z.number().int().nonnegative().optional(),
});

export const createProductServer = createServerFn({ method: 'POST' })
  .validator((productData: Omit<Product, 'id' | 'slug'>) =>
    createProductInputSchema.parse(productData),
  )
  .handler(async ({ data }) => {
    return await createProduct(data as Omit<Product, 'id' | 'slug'>);
  });

const deleteProductIdSchema = z.string().min(1);

export const deleteProductServer = createServerFn({ method: 'POST' })
  .validator((productId: string) => deleteProductIdSchema.parse(productId))
  .handler(async ({ data: productId }) => {
    return await deleteProduct(productId);
  });
