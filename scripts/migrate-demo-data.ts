import { asc, count, eq, sql } from 'drizzle-orm';
import { products } from '../src/lib/data/products';
import { databaseClient, db } from '../src/lib/db';
import { products as productsTable } from '../src/lib/db/schema';
import { generateProductSlug } from '../src/lib/utils';

async function main() {
  console.log('🚀 Starting demo data migration...\n');

  try {
    console.log('📡 Checking database connection...');
    await db.execute(sql`SELECT 1`);
    console.log('✅ Database connection successful\n');

    console.log('🔍 Checking existing products...');
    const [existingRecord] = await db.select({ total: count() }).from(productsTable);
    const existingProductsCount = Number(existingRecord?.total ?? 0);

    if (existingProductsCount > 0) {
      console.log(`⚠️  Database already contains ${existingProductsCount} products`);
      console.log('🛑 Migration skipped to prevent duplicates');
      return;
    }

    console.log('✅ Database is empty, proceeding with migration\n');

    console.log('🔄 Transforming demo data...');
    const productsToInsert = products.map((product) => ({
      slug: generateProductSlug(product.name, product.brand, product.specifications),
      name: product.name,
      brand: product.brand,
      category: product.category,
      condition: product.condition,
      price: product.price,
      originalPrice: product.originalPrice ?? null,
      images: product.images,
      specifications: product.specifications,
      description: product.description,
      inStock: product.inStock,
      quantity: 1,
    }));

    console.log(`📦 Prepared ${productsToInsert.length} products for migration\n`);

    console.log('💾 Inserting products into database...');
    const startTime = Date.now();

    const insertedRecords = await db
      .insert(productsTable)
      .values(productsToInsert)
      .onConflictDoNothing()
      .returning({ id: productsTable.id });

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log(`   📝 Inserted ${insertedRecords.length} products`);
    console.log('\n✅ Migration completed successfully!');
    console.log('📊 Statistics:');
    console.log(`   • Products migrated: ${insertedRecords.length}`);
    console.log(`   • Time taken: ${duration} seconds`);

    console.log('\n🔍 Verifying migration...');
    const [finalRecord] = await db.select({ total: count() }).from(productsTable);
    const [inStockRecord] = await db
      .select({ total: count() })
      .from(productsTable)
      .where(eq(productsTable.inStock, true));

    const finalCount = Number(finalRecord?.total ?? 0);
    const inStockCount = Number(inStockRecord?.total ?? 0);
    const outOfStockCount = finalCount - inStockCount;

    console.log('✅ Verification complete:');
    console.log(`   • Total products in database: ${finalCount}`);
    console.log(`   • In stock: ${inStockCount}`);
    console.log(`   • Out of stock: ${outOfStockCount}`);

    const brandCounts = await db
      .select({
        brand: productsTable.brand,
        total: count(),
      })
      .from(productsTable)
      .groupBy(productsTable.brand)
      .orderBy(asc(productsTable.brand));

    const categoryCounts = await db
      .select({
        category: productsTable.category,
        total: count(),
      })
      .from(productsTable)
      .groupBy(productsTable.category)
      .orderBy(asc(productsTable.category));

    console.log('\n📈 Breakdown by brand:');
    for (const brandRecord of brandCounts) {
      console.log(`   • ${brandRecord.brand}: ${brandRecord.total} products`);
    }

    console.log('\n📈 Breakdown by category:');
    for (const categoryRecord of categoryCounts) {
      console.log(`   • ${categoryRecord.category}: ${categoryRecord.total} products`);
    }

    console.log('\n🎉 Demo data migration completed successfully!');
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await databaseClient.end();
    console.log('\n🔌 Database connection closed');
  }
}

process.on('SIGINT', async () => {
  console.log('\n\n⚠️  Migration interrupted by user');
  await databaseClient.end();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n\n⚠️  Migration terminated');
  await databaseClient.end();
  process.exit(0);
});

main().catch(async (error) => {
  console.error('Unexpected error:', error);
  await databaseClient.end();
  process.exit(1);
});
