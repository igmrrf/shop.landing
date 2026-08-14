import { asc, avg, count, desc, eq, max, min, sql } from 'drizzle-orm';
import { products } from '../src/lib/data/products';
import { databaseClient, db } from '../src/lib/db';
import { products as productsTable } from '../src/lib/db/schema';

async function main() {
  console.log('🔍 Checking migration status...\n');

  try {
    console.log('📡 Testing database connection...');
    await db.execute(sql`SELECT 1`);
    console.log('✅ Database connection successful\n');

    const [totalRecord] = await db.select({ total: count() }).from(productsTable);
    const [inStockRecord] = await db
      .select({ total: count() })
      .from(productsTable)
      .where(eq(productsTable.inStock, true));

    const totalProducts = Number(totalRecord?.total ?? 0);
    const inStockProducts = Number(inStockRecord?.total ?? 0);
    const outOfStockProducts = totalProducts - inStockProducts;

    console.log('📊 Database Status:');
    console.log(`   • Total products: ${totalProducts}`);
    console.log(`   • In stock: ${inStockProducts}`);
    console.log(`   • Out of stock: ${outOfStockProducts}`);
    console.log(`   • Demo data count: ${products.length}`);

    if (totalProducts === 0) {
      console.log('\n❌ Migration Status: NOT MIGRATED');
      console.log('💡 Run "npm run migrate-demo-data" to migrate demo data');
    } else if (totalProducts === products.length) {
      console.log('\n✅ Migration Status: COMPLETE');
      console.log('🎉 All demo data has been successfully migrated');
    } else {
      console.log('\n⚠️  Migration Status: PARTIAL');
      console.log(`   Expected: ${products.length} products`);
      console.log(`   Found: ${totalProducts} products`);
    }

    if (totalProducts > 0) {
      console.log('\n📈 Product Breakdown:');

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

      const conditionCounts = await db
        .select({
          condition: productsTable.condition,
          total: count(),
        })
        .from(productsTable)
        .groupBy(productsTable.condition)
        .orderBy(asc(productsTable.condition));

      console.log('\n   By Brand:');
      for (const brandRecord of brandCounts) {
        console.log(`   • ${brandRecord.brand}: ${brandRecord.total} products`);
      }

      console.log('\n   By Category:');
      for (const categoryRecord of categoryCounts) {
        console.log(`   • ${categoryRecord.category}: ${categoryRecord.total} products`);
      }

      console.log('\n   By Condition:');
      for (const conditionRecord of conditionCounts) {
        console.log(`   • ${conditionRecord.condition}: ${conditionRecord.total} products`);
      }

      const [priceStats] = await db
        .select({
          minimum: min(productsTable.price),
          maximum: max(productsTable.price),
          average: avg(productsTable.price),
        })
        .from(productsTable);

      console.log('\n   Price Range:');
      console.log(`   • Minimum: $${Number(priceStats?.minimum ?? 0).toFixed(2)}`);
      console.log(`   • Maximum: $${Number(priceStats?.maximum ?? 0).toFixed(2)}`);
      console.log(`   • Average: $${Number(priceStats?.average ?? 0).toFixed(2)}`);

      console.log('\n📅 Recent Products:');
      const recentProducts = await db
        .select({
          name: productsTable.name,
          brand: productsTable.brand,
          category: productsTable.category,
          price: productsTable.price,
          createdAt: productsTable.createdAt,
        })
        .from(productsTable)
        .orderBy(desc(productsTable.createdAt))
        .limit(5);

      for (const productRecord of recentProducts) {
        const formattedDate = productRecord.createdAt.toLocaleDateString();
        console.log(
          `   • ${productRecord.name} (${productRecord.brand}) - $${productRecord.price} - ${formattedDate}`,
        );
      }
    }

    console.log('\n✅ Migration check completed successfully!');
  } catch (error) {
    console.error('\n❌ Migration check failed:', error);
    process.exit(1);
  } finally {
    await databaseClient.end();
  }
}

main().catch(async (error) => {
  console.error('Unexpected error:', error);
  await databaseClient.end();
  process.exit(1);
});
