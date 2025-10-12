import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import ProductDetail from '@/components/ProductDetail';
import WhatsAppCTA from '@/components/WhatsAppCTA';
import { ProductDetailSkeleton } from '@/components/ui/Skeleton';
import { products } from '@/lib/data/products';
import { getRelatedProducts, parseProductSlug, createProductWhatsAppMessage } from '@/lib/utils';

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

// Generate static params for all products
export async function generateStaticParams() {
  return products.map((product) => ({
    id: product.id,
  }));
}

// Generate metadata for SEO
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const productId = parseProductSlug(id);
  const product = products.find(p => p.id === productId);

  if (!product) {
    return {
      title: 'Product Not Found',
      description: 'The requested product could not be found.',
    };
  }

  const title = `${product.name} - ${product.brand} | Product Showcase`;
  const description = `${product.description} Available ${product.condition} for ${new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(product.price)}. ${product.inStock ? 'In stock' : 'Out of stock'}.`;

  return {
    title,
    description,
    keywords: [
      product.name,
      product.brand,
      product.category,
      product.condition,
      'electronics',
      'mobile phones',
      'computers',
      'monitors'
    ].join(', '),
    openGraph: {
      title,
      description,
      images: [
        {
          url: product.images[0] || 'https://picsum.photos/800/800?random=fallback',
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [product.images[0] || 'https://picsum.photos/800/800?random=fallback'],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const productId = parseProductSlug(id);
  const product = products.find(p => p.id === productId);

  if (!product) {
    notFound();
  }

  const relatedProducts = getRelatedProducts(products, product, 4);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Brand */}
            <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">PS</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Product Showcase</span>
            </Link>

            {/* Back to Products */}
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2 text-primary hover:text-primary-dark transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Products
            </Link>
          </div>
        </div>
      </header>

      {/* Breadcrumb Navigation */}
      <nav className="bg-white border-b border-gray-200" aria-label="Breadcrumb">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <ol className="flex items-center space-x-2 text-sm">
            <li>
              <Link href="/" className="text-gray-600 hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li className="flex items-center">
              <svg className="w-4 h-4 text-gray-400 mx-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-gray-600 capitalize">
                {product.category === 'mobile' ? 'Mobile Phones' : 
                 product.category === 'desktop' ? 'Desktops & Laptops' : 
                 'Monitors'}
              </span>
            </li>
            <li className="flex items-center">
              <svg className="w-4 h-4 text-gray-400 mx-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-gray-600">{product.brand}</span>
            </li>
            <li className="flex items-center">
              <svg className="w-4 h-4 text-gray-400 mx-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-gray-900 font-medium truncate max-w-xs">
                {product.name}
              </span>
            </li>
          </ol>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        <Suspense fallback={<ProductDetailSkeleton />}>
          <ProductDetail 
            product={product} 
            relatedProducts={relatedProducts}
          />
        </Suspense>
      </main>

      {/* Floating WhatsApp CTA with product-specific message */}
      <WhatsAppCTA message={createProductWhatsAppMessage(product)} />

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2024 Product Showcase. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}