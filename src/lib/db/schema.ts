import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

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

export type ProductRecord = typeof products.$inferSelect;
export type NewProductRecord = typeof products.$inferInsert;
