import { NextRequest, NextResponse } from 'next/server';
import { getProductById, getProductBySlug, updateProduct } from '@/lib/data';
import type { Product } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;

    // Try to get product by ID first, then by slug
    let product = await getProductById(id);

    if (!product) {
      // If not found by ID, try by slug
      product = await getProductBySlug(id);
    }

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const response = NextResponse.json({ product });

    // Set cache control headers to ensure fresh data
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Surrogate-Control', 'no-store');

    return response;

  } catch (error) {
    console.error('Error fetching product:', error);

    return NextResponse.json(
      {
        error: 'Failed to fetch product',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Validate required fields
    const validationErrors: string[] = [];

    if (body.name !== undefined && (!body.name || typeof body.name !== 'string')) {
      validationErrors.push('Name is required and must be a string');
    }

    if (body.price !== undefined && (typeof body.price !== 'number' || body.price <= 0)) {
      validationErrors.push('Price must be a positive number');
    }

    if (body.brand !== undefined && !['Apple', 'Samsung', 'Google', 'LG'].includes(body.brand)) {
      validationErrors.push('Brand must be one of: Apple, Samsung, Google, LG');
    }

    if (body.category !== undefined && !['mobile', 'desktop', 'monitor'].includes(body.category)) {
      validationErrors.push('Category must be one of: mobile, desktop, monitor');
    }

    if (body.condition !== undefined && !['new', 'used'].includes(body.condition)) {
      validationErrors.push('Condition must be either new or used');
    }

    if (body.images !== undefined && (!Array.isArray(body.images) || body.images.some((img: any) => typeof img !== 'string'))) {
      validationErrors.push('Images must be an array of strings');
    }

    if (body.specifications !== undefined && (typeof body.specifications !== 'object' || body.specifications === null)) {
      validationErrors.push('Specifications must be an object');
    }

    if (body.description !== undefined && typeof body.description !== 'string') {
      validationErrors.push('Description must be a string');
    }

    if (body.inStock !== undefined && typeof body.inStock !== 'boolean') {
      validationErrors.push('inStock must be a boolean');
    }

    // Handle quantity updates - if quantity is 0, automatically set inStock to false
    if (body.quantity !== undefined) {
      if (typeof body.quantity !== 'number' || body.quantity < 0) {
        validationErrors.push('Quantity must be a non-negative number');
      } else if (body.quantity === 0) {
        body.inStock = false;
      }
    }

    if (validationErrors.length > 0) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationErrors
        },
        { status: 400 }
      );
    }

    // Check if product exists
    const existingProduct = await getProductById(id);
    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Update the product
    const updatedProduct = await updateProduct(id, body);

    if (!updatedProduct) {
      return NextResponse.json(
        { error: 'Failed to update product' },
        { status: 500 }
      );
    }

    const response = NextResponse.json({
      product: updatedProduct,
      message: 'Product updated successfully'
    });

    // Set cache control headers to ensure fresh data after update
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Surrogate-Control', 'no-store');

    return response;

  } catch (error) {
    console.error('Error updating product:', error);

    return NextResponse.json(
      {
        error: 'Failed to update product',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;