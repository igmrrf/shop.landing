import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { Address, Product } from '../types';

export const products = pgTable('products', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  brand: text('brand').notNull(),
  category: text('category').notNull(),
  condition: text('condition').notNull(),
  price: doublePrecision('price').notNull(),
  originalPrice: doublePrecision('originalPrice'),
  images: text('images').array().notNull(),
  specifications: jsonb('specifications').$type<Record<string, string>>().notNull(),
  description: text('description').notNull(),
  inStock: boolean('inStock').default(true).notNull(),
  quantity: integer('quantity').default(1).notNull(),
  createdAt: timestamp('createdAt', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updatedAt', { mode: 'date' })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export const orders = pgTable('orders', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  orderNumber: text('orderNumber').notNull().unique(),
  customerId: text('customerId'),
  customerEmail: text('customerEmail').notNull(),
  subtotal: doublePrecision('subtotal').notNull(),
  tax: doublePrecision('tax').default(0).notNull(),
  shipping: doublePrecision('shipping').default(0).notNull(),
  total: doublePrecision('total').notNull(),
  currency: text('currency').default('NGN').notNull(),
  status: text('status')
    .$type<'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'>()
    .default('pending')
    .notNull(),
  paymentStatus: text('paymentStatus')
    .$type<'pending' | 'paid' | 'failed' | 'refunded'>()
    .default('pending')
    .notNull(),
  paymentReference: text('paymentReference'),
  shippingAddress: jsonb('shippingAddress').$type<Address>().notNull(),
  billingAddress: jsonb('billingAddress').$type<Address>(),
  notes: text('notes'),
  createdAt: timestamp('createdAt', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updatedAt', { mode: 'date' })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export const orderItems = pgTable('order_items', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  orderId: text('orderId')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('productId').notNull(),
  productSnapshot: jsonb('productSnapshot').$type<Product>().notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: doublePrecision('unitPrice').notNull(),
  totalPrice: doublePrecision('totalPrice').notNull(),
});

export type ProductRecord = typeof products.$inferSelect;
export type NewProductRecord = typeof products.$inferInsert;
export type OrderRecord = typeof orders.$inferSelect;
export type NewOrderRecord = typeof orders.$inferInsert;
export type OrderItemRecord = typeof orderItems.$inferSelect;
export type NewOrderItemRecord = typeof orderItems.$inferInsert;
