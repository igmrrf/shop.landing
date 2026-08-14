import { and, asc, count, desc, eq, gte, ilike, lte, max, min, or, sql, sum } from 'drizzle-orm';
import { db } from '../db';
import {
  type NewProductRecord,
  type OrderItemRecord,
  type OrderRecord,
  orderItems,
  orders,
  type ProductRecord,
  products,
} from '../db/schema';
import type { Order, Product } from '../types';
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

function transformDatabaseOrder(orderRecord: OrderRecord, items: OrderItemRecord[] = []): Order {
  return {
    id: orderRecord.id,
    orderNumber: orderRecord.orderNumber,
    customerId: orderRecord.customerId ?? undefined,
    customerEmail: orderRecord.customerEmail,
    items: items.map((item) => ({
      id: item.id,
      productId: item.productId,
      product: item.productSnapshot,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
    })),
    subtotal: orderRecord.subtotal,
    tax: orderRecord.tax,
    shipping: orderRecord.shipping,
    total: orderRecord.total,
    currency: orderRecord.currency,
    status: orderRecord.status,
    paymentStatus: orderRecord.paymentStatus,
    paymentReference: orderRecord.paymentReference ?? undefined,
    shippingAddress: orderRecord.shippingAddress,
    billingAddress: orderRecord.billingAddress ?? undefined,
    notes: orderRecord.notes ?? undefined,
    createdAt: orderRecord.createdAt,
    updatedAt: orderRecord.updatedAt,
  };
}

export async function createOrderInDb(
  orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<Order> {
  try {
    const [insertedOrder] = await db
      .insert(orders)
      .values({
        orderNumber: orderData.orderNumber,
        customerId: orderData.customerId,
        customerEmail: orderData.customerEmail,
        subtotal: orderData.subtotal,
        tax: orderData.tax,
        shipping: orderData.shipping,
        total: orderData.total,
        currency: orderData.currency,
        status: orderData.status,
        paymentStatus: orderData.paymentStatus,
        paymentReference: orderData.paymentReference,
        shippingAddress: orderData.shippingAddress,
        billingAddress: orderData.billingAddress,
        notes: orderData.notes,
      })
      .returning();

    if (!insertedOrder) {
      throw new Error('Failed to create order record');
    }

    let insertedItems: OrderItemRecord[] = [];
    if (orderData.items.length > 0) {
      insertedItems = await db
        .insert(orderItems)
        .values(
          orderData.items.map((item) => ({
            orderId: insertedOrder.id,
            productId: item.productId,
            productSnapshot: item.product,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
          })),
        )
        .returning();
    }

    return transformDatabaseOrder(insertedOrder, insertedItems);
  } catch (error) {
    console.error('Error creating order in database:', error);
    throw new Error(getDatabaseErrorMessage(error, 'create order'));
  }
}

export async function getOrderByIdFromDb(identifier: string): Promise<Order | null> {
  try {
    const [orderRecord] = await db
      .select()
      .from(orders)
      .where(
        or(
          eq(orders.id, identifier),
          eq(orders.orderNumber, identifier),
          eq(orders.paymentReference, identifier),
        ),
      )
      .limit(1);

    if (!orderRecord) {
      return null;
    }

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderRecord.id));

    return transformDatabaseOrder(orderRecord, items);
  } catch (error) {
    console.error('Error fetching order from database:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch order'));
  }
}

export interface GetOrdersOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  paymentStatus?: string;
  sortBy?: string;
  sortOrder?: string;
  dateFrom?: string | null;
  dateTo?: string | null;
}

export async function getOrdersFromDb(options: GetOrdersOptions = {}) {
  try {
    const page = options.page ?? 1;
    const limit = options.limit ?? 10;
    const search = options.search?.trim();
    const status = options.status?.trim();
    const paymentStatus = options.paymentStatus?.trim();
    const sortBy = options.sortBy ?? 'createdAt';
    const sortOrder = options.sortOrder ?? 'desc';

    const conditions = [];

    if (search) {
      conditions.push(
        or(ilike(orders.orderNumber, `%${search}%`), ilike(orders.customerEmail, `%${search}%`)),
      );
    }

    if (status && status !== 'all') {
      conditions.push(eq(orders.status, status as Order['status']));
    }

    if (paymentStatus && paymentStatus !== 'all') {
      conditions.push(eq(orders.paymentStatus, paymentStatus as Order['paymentStatus']));
    }

    if (options.dateFrom) {
      conditions.push(gte(orders.createdAt, new Date(options.dateFrom)));
    }

    if (options.dateTo) {
      const toDate = new Date(options.dateTo);
      toDate.setHours(23, 59, 59, 999);
      conditions.push(lte(orders.createdAt, toDate));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalCountResult] = await db.select({ total: count() }).from(orders).where(whereClause);

    const totalOrders = Number(totalCountResult?.total ?? 0);
    const totalPages = Math.ceil(totalOrders / limit);
    const offset = (page - 1) * limit;

    const orderColumn =
      sortBy === 'total'
        ? orders.total
        : sortBy === 'orderNumber'
          ? orders.orderNumber
          : orders.createdAt;

    const orderDirection = sortOrder === 'asc' ? asc(orderColumn) : desc(orderColumn);

    const orderRecords = await db
      .select()
      .from(orders)
      .where(whereClause)
      .orderBy(orderDirection)
      .limit(limit)
      .offset(offset);

    const fullOrders: Order[] = [];
    for (const record of orderRecords) {
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, record.id));
      fullOrders.push(transformDatabaseOrder(record, items));
    }

    const [summaryTotal] = await db.select({ totalRevenue: sum(orders.total) }).from(orders);
    const [pendingCount] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.status, 'pending'));
    const [processingCount] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.status, 'processing'));
    const [shippedCount] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.status, 'shipped'));
    const [deliveredCount] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.status, 'delivered'));
    const [cancelledCount] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.status, 'cancelled'));

    const [paidCount] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.paymentStatus, 'paid'));
    const [failedCount] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.paymentStatus, 'failed'));
    const [refundedCount] = await db
      .select({ total: count() })
      .from(orders)
      .where(eq(orders.paymentStatus, 'refunded'));

    return {
      success: true,
      orders: fullOrders,
      pagination: {
        currentPage: page,
        totalPages,
        totalOrders,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      summary: {
        totalOrders,
        totalRevenue: Number(summaryTotal?.totalRevenue ?? 0),
        statusCounts: {
          pending: Number(pendingCount?.total ?? 0),
          processing: Number(processingCount?.total ?? 0),
          shipped: Number(shippedCount?.total ?? 0),
          delivered: Number(deliveredCount?.total ?? 0),
          cancelled: Number(cancelledCount?.total ?? 0),
        },
        paymentStatusCounts: {
          pending: Number(pendingCount?.total ?? 0),
          paid: Number(paidCount?.total ?? 0),
          failed: Number(failedCount?.total ?? 0),
          refunded: Number(refundedCount?.total ?? 0),
        },
      },
      filters: {
        search: search ?? '',
        status: status ?? '',
        paymentStatus: paymentStatus ?? '',
        dateFrom: options.dateFrom ?? null,
        dateTo: options.dateTo ?? null,
        sortBy,
        sortOrder,
      },
    };
  } catch (error) {
    console.error('Error fetching orders list from database:', error);
    throw new Error(getDatabaseErrorMessage(error, 'fetch orders list'));
  }
}

export async function updateOrderInDb(
  identifier: string,
  updates: Record<string, unknown>,
): Promise<Order | null> {
  try {
    const [updatedRecord] = await db
      .update(orders)
      .set({
        ...(updates as Partial<typeof orders.$inferInsert>),
        updatedAt: new Date(),
      })
      .where(or(eq(orders.id, identifier), eq(orders.orderNumber, identifier)))
      .returning();

    if (!updatedRecord) {
      return null;
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, updatedRecord.id));

    return transformDatabaseOrder(updatedRecord, items);
  } catch (error) {
    console.error('Error updating order in database:', error);
    throw new Error(getDatabaseErrorMessage(error, 'update order'));
  }
}
