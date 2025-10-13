import { PrismaClient } from '@prisma/client';
import type { Product } from '../types';
import { generateProductSlug } from '../utils';

// Create a global instance to avoid multiple connections in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/**
 * Helper function to determine if an error is a database connection error
 */
function isDatabaseConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  
  const connectionErrorPatterns = [
    'connect',
    'timeout',
    'ECONNREFUSED',
    'ENOTFOUND',
    'ETIMEDOUT',
    'connection',
    'network',
    'unreachable'
  ];
  
  return connectionErrorPatterns.some(pattern => 
    error.message.toLowerCase().includes(pattern.toLowerCase())
  );
}

/**
 * Helper function to get user-friendly error message
 */
function getDatabaseErrorMessage(error: unknown, operation: string): string {
  if (isDatabaseConnectionError(error)) {
    return 'Unable to connect to the database. Please check your connection and try again.';
  }
  
  if (error instanceof Error && error.message.includes('Record to update not found')) {
    return 'The requested item was not found. It may have been deleted by another user.';
  }
  
  if (error instanceof Error && error.message.includes('Unique constraint')) {
    return 'This item already exists. Please use a different name or identifier.';
  }
  
  return `Failed to ${operation}. Please try again later.`;
}

/**
 * Get all products from database
 */
export async function getAllProducts(): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Transform database products to match frontend Product interface
    return products.map(transformDatabaseProduct);
  } catch (error) {
    console.error('Error fetching all products:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch products'));
  }
}

/**
 * Get a single product by ID from database
 */
export async function getProductById(id: string): Promise<Product | null> {
  try {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return null;
    }

    return transformDatabaseProduct(product);
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch product'));
  }
}

/**
 * Get a single product by slug from database
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const product = await prisma.product.findUnique({
      where: { slug },
    });

    if (!product) {
      return null;
    }

    return transformDatabaseProduct(product);
  } catch (error) {
    console.error('Error fetching product by slug:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch product'));
  }
}

/**
 * Get products by category from database
 */
export async function getProductsByCategory(category: Product['category']): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      where: { category },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return products.map(transformDatabaseProduct);
  } catch (error) {
    console.error('Error fetching products by category:', error);
    throw new Error('Failed to fetch products by category from database');
  }
}

/**
 * Get products by brand from database
 */
export async function getProductsByBrand(brand: Product['brand']): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      where: { brand },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return products.map(transformDatabaseProduct);
  } catch (error) {
    console.error('Error fetching products by brand:', error);
    throw new Error('Failed to fetch products by brand from database');
  }
}

/**
 * Get products by condition from database
 */
export async function getProductsByCondition(condition: Product['condition']): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      where: { condition },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return products.map(transformDatabaseProduct);
  } catch (error) {
    console.error('Error fetching products by condition:', error);
    throw new Error('Failed to fetch products by condition from database');
  }
}

/**
 * Get price range from database
 */
export async function getPriceRange(): Promise<[number, number]> {
  try {
    const result = await prisma.product.aggregate({
      _min: {
        price: true,
      },
      _max: {
        price: true,
      },
    });

    const minPrice = result._min.price ?? 0;
    const maxPrice = result._max.price ?? 0;

    return [minPrice, maxPrice];
  } catch (error) {
    console.error('Error fetching price range:', error);
    throw new Error('Failed to fetch price range from database');
  }
}

/**
 * Get unique brands from database
 */
export async function getBrands(): Promise<string[]> {
  try {
    const result = await prisma.product.findMany({
      select: {
        brand: true,
      },
      distinct: ['brand'],
      orderBy: {
        brand: 'asc',
      },
    });

    return result.map(item => item.brand);
  } catch (error) {
    console.error('Error fetching brands:', error);
    throw new Error('Failed to fetch brands from database');
  }
}

/**
 * Get unique categories from database
 */
export async function getCategories(): Promise<string[]> {
  try {
    const result = await prisma.product.findMany({
      select: {
        category: true,
      },
      distinct: ['category'],
      orderBy: {
        category: 'asc',
      },
    });

    return result.map(item => item.category);
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories from database');
  }
}

/**
 * Get unique conditions from database
 */
export async function getConditions(): Promise<string[]> {
  try {
    const result = await prisma.product.findMany({
      select: {
        condition: true,
      },
      distinct: ['condition'],
      orderBy: {
        condition: 'asc',
      },
    });

    return result.map(item => item.condition);
  } catch (error) {
    console.error('Error fetching conditions:', error);
    throw new Error('Failed to fetch conditions from database');
  }
}

/**
 * Transform database product to frontend Product interface
 */
function transformDatabaseProduct(dbProduct: any): Product {
  return {
    id: dbProduct.id,
    slug: dbProduct.slug, // Always present in database
    name: dbProduct.name,
    brand: dbProduct.brand as Product['brand'],
    category: dbProduct.category as Product['category'],
    condition: dbProduct.condition as Product['condition'],
    price: dbProduct.price,
    originalPrice: dbProduct.originalPrice,
    images: dbProduct.images,
    specifications: dbProduct.specifications as Record<string, string>,
    description: dbProduct.description,
    inStock: dbProduct.inStock,
    quantity: dbProduct.quantity,
  };
}

/**
 * Check database connection
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

/**
 * Create a new product with auto-generated slug
 */
export async function createProduct(productData: Omit<Product, 'id' | 'slug'>): Promise<Product> {
  try {
    // Generate slug from product data
    const slug = generateProductSlug(
      productData.name,
      productData.brand,
      productData.specifications
    );

    // Ensure slug is unique by appending number if needed
    let uniqueSlug = slug;
    let counter = 1;
    
    while (await prisma.product.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${slug}-${counter}`;
      counter++;
    }

    const product = await prisma.product.create({
      data: {
        slug: uniqueSlug,
        name: productData.name,
        brand: productData.brand,
        category: productData.category,
        condition: productData.condition,
        price: productData.price,
        originalPrice: productData.originalPrice,
        images: productData.images,
        specifications: productData.specifications,
        description: productData.description,
        inStock: productData.inStock,
        quantity: 1, // Default quantity
      },
    });

    return transformDatabaseProduct(product);
  } catch (error) {
    console.error('Error creating product:', error);
    throw new Error('Failed to create product in database');
  }
}

/**
 * Update a product by ID
 */
export async function updateProduct(id: string, productData: Partial<Omit<Product, 'id'>>): Promise<Product | null> {
  try {
    // If name, brand, or specifications are being updated, regenerate slug
    let updateData: any = { ...productData };
    
    if (productData.name || productData.brand || productData.specifications) {
      const currentProduct = await prisma.product.findUnique({ where: { id } });
      if (currentProduct) {
        const newSlug = generateProductSlug(
          productData.name || currentProduct.name,
          productData.brand || currentProduct.brand,
          productData.specifications || currentProduct.specifications as Record<string, string>
        );
        
        // Ensure slug is unique (excluding current product)
        let uniqueSlug = newSlug;
        let counter = 1;
        
        while (true) {
          const existingProduct = await prisma.product.findUnique({ where: { slug: uniqueSlug } });
          if (!existingProduct || existingProduct.id === id) {
            break;
          }
          uniqueSlug = `${newSlug}-${counter}`;
          counter++;
        }
        
        updateData.slug = uniqueSlug;
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    return transformDatabaseProduct(product);
  } catch (error) {
    console.error('Error updating product:', error);
    throw new Error(getDatabaseErrorMessage(error, 'update product'));
  }
}

/**
 * Delete a product by ID
 */
export async function deleteProduct(id: string): Promise<boolean> {
  try {
    await prisma.product.delete({
      where: { id },
    });
    return true;
  } catch (error) {
    console.error('Error deleting product:', error);
    return false;
  }
}

/**
 * Get database statistics
 */
export async function getDatabaseStats() {
  try {
    const totalProducts = await prisma.product.count();
    const inStockProducts = await prisma.product.count({
      where: { inStock: true },
    });
    const outOfStockProducts = totalProducts - inStockProducts;

    const brandCounts = await prisma.product.groupBy({
      by: ['brand'],
      _count: {
        brand: true,
      },
    });

    const categoryCounts = await prisma.product.groupBy({
      by: ['category'],
      _count: {
        category: true,
      },
    });

    const conditionCounts = await prisma.product.groupBy({
      by: ['condition'],
      _count: {
        condition: true,
      },
    });

    return {
      totalProducts,
      inStockProducts,
      outOfStockProducts,
      brandCounts: brandCounts.map(item => ({
        brand: item.brand,
        count: item._count.brand,
      })),
      categoryCounts: categoryCounts.map(item => ({
        category: item.category,
        count: item._count.category,
      })),
      conditionCounts: conditionCounts.map(item => ({
        condition: item.condition,
        count: item._count.condition,
      })),
    };
  } catch (error) {
    console.error('Error fetching database stats:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch database statistics'));
  }
}