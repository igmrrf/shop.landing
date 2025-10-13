import { NextResponse } from 'next/server';
import { prisma } from '@/lib/data/database';

export async function GET() {
  try {
    // Get basic product counts
    const totalProducts = await prisma.product.count();
    const inStockProducts = await prisma.product.count({
      where: { inStock: true },
    });
    const outOfStockProducts = totalProducts - inStockProducts;

    // Get product counts by brand
    const brandCounts = await prisma.product.groupBy({
      by: ['brand'],
      _count: {
        brand: true,
      },
      orderBy: {
        brand: 'asc',
      },
    });

    // Get product counts by category
    const categoryCounts = await prisma.product.groupBy({
      by: ['category'],
      _count: {
        category: true,
      },
      orderBy: {
        category: 'asc',
      },
    });

    // Get product counts by condition
    const conditionCounts = await prisma.product.groupBy({
      by: ['condition'],
      _count: {
        condition: true,
      },
      orderBy: {
        condition: 'asc',
      },
    });

    // Calculate total inventory value
    const inventoryValue = await prisma.product.aggregate({
      _sum: {
        price: true,
      },
      where: {
        inStock: true,
      },
    });

    // Calculate total inventory value including quantities
    const inventoryWithQuantity = await prisma.product.findMany({
      select: {
        price: true,
        quantity: true,
        inStock: true,
      },
      where: {
        inStock: true,
      },
    });

    const totalInventoryValue = inventoryWithQuantity.reduce(
      (total, product) => total + (product.price * product.quantity),
      0
    );

    const stats = {
      overview: {
        totalProducts,
        inStockProducts,
        outOfStockProducts,
        totalInventoryValue,
      },
      byBrand: brandCounts.map(item => ({
        brand: item.brand,
        count: item._count.brand,
      })),
      byCategory: categoryCounts.map(item => ({
        category: item.category,
        count: item._count.category,
      })),
      byCondition: conditionCounts.map(item => ({
        condition: item.condition,
        count: item._count.condition,
      })),
    };

    const response = NextResponse.json(stats);

    // Set cache control headers to ensure fresh data
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Surrogate-Control', 'no-store');

    return response;

  } catch (error) {
    console.error('Error fetching admin stats:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch admin statistics',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;