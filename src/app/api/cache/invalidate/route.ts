import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paths, tags } = body;

    // Revalidate specific paths if provided
    if (paths && Array.isArray(paths)) {
      for (const path of paths) {
        revalidatePath(path);
      }
    }

    // Revalidate specific tags if provided
    if (tags && Array.isArray(tags)) {
      for (const tag of tags) {
        revalidateTag(tag);
      }
    }

    // If no specific paths or tags, revalidate common product-related paths
    if (!paths && !tags) {
      revalidatePath('/');
      revalidatePath('/api/products');
      revalidatePath('/product/[id]', 'page');
    }

    const response = NextResponse.json({
      message: 'Cache invalidated successfully',
      timestamp: new Date().toISOString(),
    });

    // Set cache control headers
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    return response;

  } catch (error) {
    console.error('Error invalidating cache:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to invalidate cache',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;