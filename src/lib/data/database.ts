import { asc, count, desc, eq, max, min, sql, sum } from 'drizzle-orm';
import { db } from '../db';
import { type NewProductRecord, type ProductRecord, products } from '../db/schema';
import type { Product } from '../types';
import { generateProductSlug } from '../utils';

function isDatabaseConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const connectionErrorPatterns = [
    'connect',
    'timeout',
    'ECONNREFUSED',
    'ENOTFOUND',
    'ETIMEDOUT',
    'connection',
    'network',
    'unreachable',
  ];

  return connectionErrorPatterns.some((pattern) =>
    error.message.toLowerCase().includes(pattern.toLowerCase()),
  );
}

function getDatabaseErrorMessage(error: unknown, operationName: string): string {
  if (isDatabaseConnectionError(error)) {
    return 'Unable to connect to the database. Please check your connection and try again.';
  }

  if (error instanceof Error && error.message.includes('duplicate key')) {
    return 'This item already exists. Please use a different name or identifier.';
  }

  return `Failed to ${operationName}. Please try again later.`;
}

function transformDatabaseProduct(databaseRecord: ProductRecord): Product {
  return {
    id: databaseRecord.id,
    slug: databaseRecord.slug,
    name: databaseRecord.name,
    brand: databaseRecord.brand as Product['brand'],
    category: databaseRecord.category as Product['category'],
    condition: databaseRecord.condition as Product['condition'],
    price: databaseRecord.price,
    originalPrice: databaseRecord.originalPrice ?? undefined,
    images: databaseRecord.images,
    specifications: databaseRecord.specifications,
    description: databaseRecord.description,
    inStock: databaseRecord.inStock,
    quantity: databaseRecord.quantity,
  };
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    const records = await db.select().from(products).orderBy(desc(products.createdAt));
    return records.map((record) => transformDatabaseProduct(record));
  } catch (error) {
    console.error('Error fetching all products:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch products'));
  }
}

export async function getProductById(productId: string): Promise<Product | null> {
  try {
    const [record] = await db.select().from(products).where(eq(products.id, productId)).limit(1);

    if (!record) {
      return null;
    }

    return transformDatabaseProduct(record);
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch product'));
  }
}

export async function getProductBySlug(productSlug: string): Promise<Product | null> {
  try {
    const [record] = await db
      .select()
      .from(products)
      .where(eq(products.slug, productSlug))
      .limit(1);

    if (!record) {
      return null;
    }

    return transformDatabaseProduct(record);
  } catch (error) {
    console.error('Error fetching product by slug:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch product'));
  }
}

export async function getProductsByCategory(categoryName: Product['category']): Promise<Product[]> {
  try {
    const records = await db
      .select()
      .from(products)
      .where(eq(products.category, categoryName))
      .orderBy(desc(products.createdAt));

    return records.map((record) => transformDatabaseProduct(record));
  } catch (error) {
    console.error('Error fetching products by category:', error);
    throw new Error('Failed to fetch products by category from database');
  }
}

export async function getProductsByBrand(brandName: Product['brand']): Promise<Product[]> {
  try {
    const records = await db
      .select()
      .from(products)
      .where(eq(products.brand, brandName))
      .orderBy(desc(products.createdAt));

    return records.map((record) => transformDatabaseProduct(record));
  } catch (error) {
    console.error('Error fetching products by brand:', error);
    throw new Error('Failed to fetch products by brand from database');
  }
}

export async function getProductsByCondition(
  conditionName: Product['condition'],
): Promise<Product[]> {
  try {
    const records = await db
      .select()
      .from(products)
      .where(eq(products.condition, conditionName))
      .orderBy(desc(products.createdAt));

    return records.map((record) => transformDatabaseProduct(record));
  } catch (error) {
    console.error('Error fetching products by condition:', error);
    throw new Error('Failed to fetch products by condition from database');
  }
}

export async function getPriceRange(): Promise<[number, number]> {
  try {
    const [result] = await db
      .select({
        minimumPrice: min(products.price),
        maximumPrice: max(products.price),
      })
      .from(products);

    const minimumPrice = result?.minimumPrice ?? 0;
    const maximumPrice = result?.maximumPrice ?? 0;

    return [minimumPrice, maximumPrice];
  } catch (error) {
    console.error('Error fetching price range:', error);
    throw new Error('Failed to fetch price range from database');
  }
}

export async function getBrands(): Promise<string[]> {
  try {
    const records = await db
      .selectDistinct({ brand: products.brand })
      .from(products)
      .orderBy(asc(products.brand));

    return records.map((record) => record.brand);
  } catch (error) {
    console.error('Error fetching brands:', error);
    throw new Error('Failed to fetch brands from database');
  }
}

export async function getCategories(): Promise<string[]> {
  try {
    const records = await db
      .selectDistinct({ category: products.category })
      .from(products)
      .orderBy(asc(products.category));

    return records.map((record) => record.category);
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories from database');
  }
}

export async function getConditions(): Promise<string[]> {
  try {
    const records = await db
      .selectDistinct({ condition: products.condition })
      .from(products)
      .orderBy(asc(products.condition));

    return records.map((record) => record.condition);
  } catch (error) {
    console.error('Error fetching conditions:', error);
    throw new Error('Failed to fetch conditions from database');
  }
}

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await db.execute(sql`SELECT 1`);
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

export async function createProduct(productData: Omit<Product, 'id' | 'slug'>): Promise<Product> {
  try {
    const slug = generateProductSlug(
      productData.name,
      productData.brand,
      productData.specifications,
    );

    let uniqueSlug = slug;
    let counter = 1;

    while (true) {
      const [existingRecord] = await db
        .select({ id: products.id })
        .from(products)
        .where(eq(products.slug, uniqueSlug))
        .limit(1);

      if (!existingRecord) {
        break;
      }

      uniqueSlug = `${slug}-${counter}`;
      counter += 1;
    }

    const [insertedRecord] = await db
      .insert(products)
      .values({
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
        quantity: productData.quantity ?? 1,
      })
      .returning();

    if (!insertedRecord) {
      throw new Error('Database insert returned empty result');
    }

    return transformDatabaseProduct(insertedRecord);
  } catch (error) {
    console.error('Error creating product:', error);
    throw new Error('Failed to create product in database');
  }
}

export async function updateProduct(
  productId: string,
  productData: Partial<Omit<Product, 'id'>>,
): Promise<Product | null> {
  try {
    const updatePayload: Partial<NewProductRecord> = { ...productData };

    if (productData.name || productData.brand || productData.specifications) {
      const [currentProduct] = await db
        .select()
        .from(products)
        .where(eq(products.id, productId))
        .limit(1);

      if (currentProduct) {
        const newSlug = generateProductSlug(
          productData.name || currentProduct.name,
          productData.brand || currentProduct.brand,
          productData.specifications || currentProduct.specifications,
        );

        let uniqueSlug = newSlug;
        let counter = 1;

        while (true) {
          const [existingRecord] = await db
            .select({ id: products.id })
            .from(products)
            .where(eq(products.slug, uniqueSlug))
            .limit(1);

          if (!existingRecord || existingRecord.id === productId) {
            break;
          }

          uniqueSlug = `${newSlug}-${counter}`;
          counter += 1;
        }

        updatePayload.slug = uniqueSlug;
      }
    }

    const [updatedRecord] = await db
      .update(products)
      .set(updatePayload)
      .where(eq(products.id, productId))
      .returning();

    if (!updatedRecord) {
      return null;
    }

    return transformDatabaseProduct(updatedRecord);
  } catch (error) {
    console.error('Error updating product:', error);
    throw new Error(getDatabaseErrorMessage(error, 'update product'));
  }
}

export async function deleteProduct(productId: string): Promise<boolean> {
  try {
    const deletedRecords = await db
      .delete(products)
      .where(eq(products.id, productId))
      .returning({ id: products.id });

    return deletedRecords.length > 0;
  } catch (error) {
    console.error('Error deleting product:', error);
    return false;
  }
}

export async function getDatabaseStats() {
  try {
    const [totalRecord] = await db.select({ total: count() }).from(products);
    const [inStockRecord] = await db
      .select({ total: count() })
      .from(products)
      .where(eq(products.inStock, true));

    const totalProducts = Number(totalRecord?.total ?? 0);
    const inStockProducts = Number(inStockRecord?.total ?? 0);
    const outOfStockProducts = totalProducts - inStockProducts;

    const brandRecords = await db
      .select({
        brand: products.brand,
        total: count(),
      })
      .from(products)
      .groupBy(products.brand)
      .orderBy(asc(products.brand));

    const categoryRecords = await db
      .select({
        category: products.category,
        total: count(),
      })
      .from(products)
      .groupBy(products.category)
      .orderBy(asc(products.category));

    const conditionRecords = await db
      .select({
        condition: products.condition,
        total: count(),
      })
      .from(products)
      .groupBy(products.condition)
      .orderBy(asc(products.condition));

    const [inventoryRecord] = await db
      .select({
        totalValue: sum(sql`${products.price} * ${products.quantity}`),
      })
      .from(products)
      .where(eq(products.inStock, true));

    const totalInventoryValue = Number(inventoryRecord?.totalValue ?? 0);

    return {
      overview: {
        totalProducts,
        inStockProducts,
        outOfStockProducts,
        totalInventoryValue,
      },
      brandCounts: brandRecords.map((record) => ({
        brand: record.brand,
        count: Number(record.total),
      })),
      categoryCounts: categoryRecords.map((record) => ({
        category: record.category,
        count: Number(record.total),
      })),
      conditionCounts: conditionRecords.map((record) => ({
        condition: record.condition,
        count: Number(record.total),
      })),
    };
  } catch (error) {
    console.error('Error fetching database stats:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch database statistics'));
  }
}
