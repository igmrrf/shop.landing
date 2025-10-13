import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { products } from '@/lib/data/products';
import { generateSlugFromId } from '@/lib/utils';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // Check if products already exist in database
    const existingProductsCount = await prisma.product.count();
    
    if (existingProductsCount > 0) {
      return NextResponse.json(
        { 
          error: 'Database already contains products. Migration skipped to prevent duplicates.',
          existingCount: existingProductsCount 
        },
        { status: 400 }
      );
    }

    // Transform demo data to match database schema
    const productsToInsert = products.map(product => ({
      // Don't include id - let database generate it
      slug: generateSlugFromId(product.id), // Use existing ID as slug for migration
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

    // Insert all products using createMany for better performance
    const result = await prisma.product.createMany({
      data: productsToInsert,
      skipDuplicates: true, // Skip any duplicates if they exist
    });

    return NextResponse.json({
      success: true,
      message: `Successfully migrated ${result.count} products to database`,
      migratedCount: result.count,
    });

  } catch (error) {
    console.error('Migration error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to migrate demo data to database',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Optional: Add GET method to check migration status
export async function GET() {
  try {
    const productCount = await prisma.product.count();
    const demoDataCount = products.length;
    
    return NextResponse.json({
      databaseProductCount: productCount,
      demoDataCount: demoDataCount,
      isMigrated: productCount > 0,
      needsMigration: productCount === 0,
    });
    
  } catch (error) {
    console.error('Error checking migration status:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to check migration status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}