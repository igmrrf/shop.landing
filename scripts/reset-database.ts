import { count, sql } from 'drizzle-orm';
import { databaseClient, db } from '../src/lib/db';
import { products as productsTable } from '../src/lib/db/schema';

async function main() {
  console.log('⚠️  Database Reset Script\n');
  console.log('🚨 WARNING: This will delete ALL products from your database!');
  console.log('   This action cannot be undone.\n');

  try {
    console.log('📡 Checking database connection...');
    await db.execute(sql`SELECT 1`);
    console.log('✅ Database connection successful\n');

    const [currentRecord] = await db.select({ total: count() }).from(productsTable);
    const currentCount = Number(currentRecord?.total ?? 0);
    console.log(`📊 Current products in database: ${currentCount}`);

    if (currentCount === 0) {
      console.log('✅ Database is already empty. Nothing to reset.');
      return;
    }

    console.log('\n🗑️  Proceeding with database reset...');
    const startTime = Date.now();

    const deletedRecords = await db.delete(productsTable).returning({ id: productsTable.id });

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log('\n✅ Database reset completed!');
    console.log('📊 Statistics:');
    console.log(`   • Products deleted: ${deletedRecords.length}`);
    console.log(`   • Time taken: ${duration} seconds`);

    const [finalRecord] = await db.select({ total: count() }).from(productsTable);
    const finalCount = Number(finalRecord?.total ?? 0);
    console.log(`   • Remaining products: ${finalCount}`);

    if (finalCount === 0) {
      console.log('\n🎉 Database successfully reset!');
      console.log('💡 You can now run "npm run migrate-demo-data" to add demo data');
    } else {
      console.log('\n⚠️  Some products may still remain in the database');
    }
  } catch (error) {
    console.error('\n❌ Database reset failed:', error);
    process.exit(1);
  } finally {
    await databaseClient.end();
    console.log('\n🔌 Database connection closed');
  }
}

process.on('SIGINT', async () => {
  console.log('\n\n⚠️  Reset interrupted by user');
  await databaseClient.end();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n\n⚠️  Reset terminated');
  await databaseClient.end();
  process.exit(0);
});

main().catch(async (error) => {
  console.error('Unexpected error:', error);
  await databaseClient.end();
  process.exit(1);
});
