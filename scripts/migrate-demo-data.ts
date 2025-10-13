#!/usr/bin/env tsx

/**
 * Migration script to transfer demo data to database
 * 
 * Usage:
 * npm run migrate-demo-data
 * or
 * npx tsx scripts/migrate-demo-data.ts
 */

import { PrismaClient } from '@prisma/client';
import { products } from '../src/lib/data/products';
import { generateProductSlug } from '../src/lib/utils';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting demo data migration...\n');

  try {
    // Check database connection
    console.log('📡 Checking database connection...');
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection successful\n');

    // Check if products already exist
    console.log('🔍 Checking existing products...');
    const existingProductsCount = await prisma.product.count();
    
    if (existingProductsCount > 0) {
      console.log(`⚠️  Database already contains ${existingProductsCount} products`);
      console.log('❓ Do you want to continue? This will skip migration to prevent duplicates.');
      
      // In a real scenario, you might want to add interactive confirmation
      // For now, we'll just exit
      console.log('🛑 Migration skipped to prevent duplicates');
      return;
    }

    console.log('✅ Database is empty, proceeding with migration\n');

    // Transform demo data to match database schema
    console.log('🔄 Transforming demo data...');
    const productsToInsert = products.map(product => ({
      // Don't include id - let database generate it
      slug: generateProductSlug(product.name, product.brand, product.specifications), // Generate consistent slug
      name: product.name,
      brand: product.brand,
      category: product.category,
      condition: product.condition,
      price: product.price,
      originalPrice: product.originalPrice || null,
      images: product.images,
      specifications: product.specifications,
      description: product.description,
      inStock: product.inStock,
      quantity: 1, // Default quantity as specified in requirements
    }));

    console.log(`📦 Prepared ${productsToInsert.length} products for migration\n`);

    // Insert all products using createMany for better performance
    console.log('💾 Inserting products into database...');
    const startTime = Date.now();
    
    // Use createMany for bulk insert - more efficient and less prone to timeouts
    const result = await prisma.product.createMany({
      data: productsToInsert,
      skipDuplicates: true, // Skip any duplicates if they exist
    });

    console.log(`   📝 Inserted ${result.count} products`);

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log(`\n✅ Migration completed successfully!`);
    console.log(`📊 Statistics:`);
    console.log(`   • Products migrated: ${result.count}`);
    console.log(`   • Time taken: ${duration} seconds`);
    console.log(`   • Average time per product: ${(parseFloat(duration) / result.count * 1000).toFixed(0)}ms`);

    // Verify migration
    console.log('\n🔍 Verifying migration...');
    const finalCount = await prisma.product.count();
    const inStockCount = await prisma.product.count({ where: { inStock: true } });
    const outOfStockCount = finalCount - inStockCount;

    console.log(`✅ Verification complete:`);
    console.log(`   • Total products in database: ${finalCount}`);
    console.log(`   • In stock: ${inStockCount}`);
    console.log(`   • Out of stock: ${outOfStockCount}`);

    // Show brand and category breakdown
    const brandCounts = await prisma.product.groupBy({
      by: ['brand'],
      _count: { brand: true },
      orderBy: { brand: 'asc' }
    });

    const categoryCounts = await prisma.product.groupBy({
      by: ['category'],
      _count: { category: true },
      orderBy: { category: 'asc' }
    });

    console.log(`\n📈 Breakdown by brand:`);
    brandCounts.forEach(item => {
      console.log(`   • ${item.brand}: ${item._count.brand} products`);
    });

    console.log(`\n📈 Breakdown by category:`);
    categoryCounts.forEach(item => {
      console.log(`   • ${item.category}: ${item._count.category} products`);
    });

    console.log('\n🎉 Demo data migration completed successfully!');

  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      
      // Provide helpful error messages for common issues
      if (error.message.includes('connect')) {
        console.error('\n💡 Troubleshooting tips:');
        console.error('   • Check if your DATABASE_URL environment variable is set correctly');
        console.error('   • Ensure your database server is running');
        console.error('   • Verify your database credentials');
      }
      
      if (error.message.includes('does not exist')) {
        console.error('\n💡 Troubleshooting tips:');
        console.error('   • Run "npx prisma db push" to create the database schema');
        console.error('   • Or run "npx prisma migrate dev" if you have migrations');
      }
      
      if (error.message.includes('Transaction') || error.message.includes('timeout')) {
        console.error('\n💡 Troubleshooting tips:');
        console.error('   • Database connection may be unstable');
        console.error('   • Try running the migration again');
        console.error('   • Check your database server performance');
      }
      
      if (error.message.includes('Unique constraint')) {
        console.error('\n💡 Troubleshooting tips:');
        console.error('   • Some products may already exist in the database');
        console.error('   • Run "npm run check-migration" to see current status');
        console.error('   • Clear the database if you want to start fresh');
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
  console.log('\n\n⚠️  Migration interrupted by user');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n\n⚠️  Migration terminated');
  await prisma.$disconnect();
  process.exit(0);
});

// Run the migration
main().catch(async (error) => {
  console.error('Unexpected error:', error);
  await prisma.$disconnect();
  process.exit(1);
});