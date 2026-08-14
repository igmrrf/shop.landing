import { count, sql } from 'drizzle-orm';
import { databaseClient, db } from '../src/lib/db';
import { products } from '../src/lib/db/schema';

async function main() {
  console.log('🚀 Setting up database...\n');

  try {
    console.log('📡 Checking database connection...');
    await db.execute(sql`SELECT 1`);
    console.log('✅ Database connection successful\n');

    console.log('🔍 Checking database schema...');
    try {
      await db.select({ slug: products.slug }).from(products).limit(1);
      console.log('✅ Database schema is up to date\n');
    } catch (_schemaError) {
      console.log('⚠️  Database schema needs to be updated');
      console.log('💡 Please run: npm run db:push\n');
      return;
    }

    const [totalRecord] = await db.select({ total: count() }).from(products);
    const productCount = Number(totalRecord?.total ?? 0);
    console.log(`📊 Current products in database: ${productCount}`);

    if (productCount === 0) {
      console.log('\n💡 Your database is empty. You can migrate demo data by running:');
      console.log('   npm run migrate-demo-data');
    } else {
      console.log('\n✅ Database setup is complete!');
      console.log('💡 You can check migration status with: npm run check-migration');
    }
  } catch (error) {
    console.error('\n❌ Database setup failed:', error);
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
