#!/usr/bin/env tsx

/**
 * Script to check migration status and database health
 * 
 * Usage:
 * npm run check-migration
 * or
 * npx tsx scripts/check-migration.ts
 */

import { PrismaClient } from '@prisma/client';
import { products } from '../src/lib/data/products';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking migration status...\n');

  try {
    // Check database connection
    console.log('📡 Testing database connection...');
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection successful\n');

    // Get database statistics
    const totalProducts = await prisma.product.count();
    const inStockProducts = await prisma.product.count({
      where: { inStock: true }
    });
    const outOfStockProducts = totalProducts - inStockProducts;

    console.log('📊 Database Status:');
    console.log(`   • Total products: ${totalProducts}`);
    console.log(`   • In stock: ${inStockProducts}`);
    console.log(`   • Out of stock: ${outOfStockProducts}`);
    console.log(`   • Demo data count: ${products.length}`);

    // Migration status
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

    // Show breakdown if products exist
    if (totalProducts > 0) {
      console.log('\n📈 Product Breakdown:');
      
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

      const conditionCounts = await prisma.product.groupBy({
        by: ['condition'],
        _count: { condition: true },
        orderBy: { condition: 'asc' }
      });

      console.log('\n   By Brand:');
      brandCounts.forEach(item => {
        console.log(`   • ${item.brand}: ${item._count.brand} products`);
      });

      console.log('\n   By Category:');
      categoryCounts.forEach(item => {
        console.log(`   • ${item.category}: ${item._count.category} products`);
      });

      console.log('\n   By Condition:');
      conditionCounts.forEach(item => {
        console.log(`   • ${item.condition}: ${item._count.condition} products`);
      });

      // Price range
      const priceStats = await prisma.product.aggregate({
        _min: { price: true },
        _max: { price: true },
        _avg: { price: true }
      });

      console.log('\n   Price Range:');
      console.log(`   • Minimum: $${priceStats._min.price?.toFixed(2) || '0.00'}`);
      console.log(`   • Maximum: $${priceStats._max.price?.toFixed(2) || '0.00'}`);
      console.log(`   • Average: $${priceStats._avg.price?.toFixed(2) || '0.00'}`);
    }

    // Recent products (if any)
    if (totalProducts > 0) {
      console.log('\n📅 Recent Products:');
      const recentProducts = await prisma.product.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          name: true,
          brand: true,
          category: true,
          price: true,
          createdAt: true
        }
      });

      recentProducts.forEach((product, index) => {
        const date = product.createdAt.toLocaleDateString();
        console.log(`   ${index + 1}. ${product.name} (${product.brand}) - $${product.price} - ${date}`);
      });
    }

    console.log('\n✅ Migration check completed successfully!');

  } catch (error) {
    console.error('\n❌ Migration check failed:', error);
    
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
  }
}

// Run the check
main().catch(async (error) => {
  console.error('Unexpected error:', error);
  await prisma.$disconnect();
  process.exit(1);
});