#!/usr/bin/env tsx

/**
 * Database setup script
 * 
 * This script helps set up the database schema and optionally migrate demo data
 * 
 * Usage:
 * npm run setup-db
 * or
 * npx tsx scripts/setup-database.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Setting up database...\n');

  try {
    // Check database connection
    console.log('📡 Checking database connection...');
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection successful\n');

    // Check if schema is up to date by trying to query the slug field
    console.log('🔍 Checking database schema...');
    try {
      await prisma.product.findFirst({
        select: { slug: true }
      });
      console.log('✅ Database schema is up to date\n');
    } catch (error) {
      console.log('⚠️  Database schema needs to be updated');
      console.log('💡 Please run: npx prisma db push');
      console.log('   This will add the slug field to your products table\n');
      return;
    }

    // Check if products exist
    const productCount = await prisma.product.count();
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
    
    if (error instanceof Error) {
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

// Run the setup
main().catch(async (error) => {
  console.error('Unexpected error:', error);
  await prisma.$disconnect();
  process.exit(1);
});