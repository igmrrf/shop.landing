import { NextRequest, NextResponse } from 'next/server';
import { getAllProducts, getBrands, getCategories, getConditions, getPriceRange } from '@/lib/data';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeMetadata = searchParams.get('metadata') === 'true';
    const inStockOnly = searchParams.get('inStock') === 'true';

    // Get all products from database
    const allProducts = await getAllProducts();

    // Filter for inStock products if requested
    const products = inStockOnly 
      ? allProducts.filter(product => product.inStock)
      : allProducts;

    // If metadata is requested, include filter options
    if (includeMetadata) {
      const [brands, categories, conditions, priceRange] = await Promise.all([
        getBrands(),
        getCategories(),
        getConditions(),
        getPriceRange(),
      ]);

      const response = NextResponse.json({
        products,
        metadata: {
          brands,
          categories,
          conditions,
          priceRange,
          totalCount: products.length,
          inStockCount: allProducts.filter(p => p.inStock).length,
          outOfStockCount: allProducts.filter(p => !p.inStock).length,
        },
      });

      // Set cache control headers to ensure fresh data
      response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      response.headers.set('Pragma', 'no-cache');
      response.headers.set('Expires', '0');
      response.headers.set('Surrogate-Control', 'no-store');

      return response;
    }

    const response = NextResponse.json({ products });

    // Set cache control headers to ensure fresh data
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Surrogate-Control', 'no-store');

    return response;

  } catch (error) {
    console.error('Error fetching products:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch products',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;