#!/usr/bin/env tsx

/**
 * Database reset script
 * 
 * This script clears all products from the database
 * Use with caution - this will delete all product data!
 * 
 * Usage:
 * npm run reset-db
 * or
 * npx tsx scripts/reset-database.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('⚠️  Database Reset Script\n');
  console.log('🚨 WARNING: This will delete ALL products from your database!');
  console.log('   This action cannot be undone.\n');

  try {
    // Check database connection
    console.log('📡 Checking database connection...');
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection successful\n');

    // Check current product count
    const currentCount = await prisma.product.count();
    console.log(`📊 Current products in database: ${currentCount}`);

    if (currentCount === 0) {
      console.log('✅ Database is already empty. Nothing to reset.');
      return;
    }

    // In a real interactive environment, you'd want to prompt for confirmation
    // For now, we'll proceed with a warning
    console.log('\n🗑️  Proceeding with database reset...');
    
    const startTime = Date.now();
    
    // Delete all products
    const result = await prisma.product.deleteMany({});
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log(`\n✅ Database reset completed!`);
    console.log(`📊 Statistics:`);
    console.log(`   • Products deleted: ${result.count}`);
    console.log(`   • Time taken: ${duration} seconds`);

    // Verify reset
    const finalCount = await prisma.product.count();
    console.log(`   • Remaining products: ${finalCount}`);

    if (finalCount === 0) {
      console.log('\n🎉 Database successfully reset!');
      console.log('💡 You can now run "npm run migrate-demo-data" to add demo data');
    } else {
      console.log('\n⚠️  Some products may still remain in the database');
    }

  } catch (error) {
    console.error('\n❌ Database reset failed:', error);
    
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      
      if (error.message.includes('connect')) {
        console.error('\n💡 Troubleshooting tips:');
        console.error('   • Check if your DATABASE_URL environment variable is set correctly');
        console.error('   • Ensure your database server is running');
        console.error('   • Verify your database credentials');
      }
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    console.log('\n🔌 Database connection closed');
  }
}

// Handle script termination gracefully
process.on('SIGINT', async () => {
  console.log('\n\n⚠️  Reset interrupted by user');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n\n⚠️  Reset terminated');
  await prisma.$disconnect();
  process.exit(0);
});

// Run the reset
main().catch(async (error) => {
  console.error('Unexpected error:', error);
  await prisma.$disconnect();
  process.exit(1);
});