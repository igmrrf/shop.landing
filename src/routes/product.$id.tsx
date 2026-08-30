import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { Suspense } from 'react';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import ProductDetail from '@/components/ProductDetail';
import { ProductDetailSkeleton } from '@/components/ui/Skeleton';
import WhatsAppCTA from '@/components/WhatsAppCTA';
import { createProductWhatsAppMessage, getRelatedProducts } from '@/lib/utils';
import { fetchProductByIdServer, fetchProductsServer } from '@/server/products';

export const Route = createFileRoute('/product/$id')({
  loader: async ({ params, context }) => {
    const product = await context.queryClient.ensureQueryData({
      queryKey: ['product', params.id],
      queryFn: () => fetchProductByIdServer({ data: params.id }),
    });

    if (!product) {
      throw notFound();
    }

    const allProductsResult = await context.queryClient.ensureQueryData({
      queryKey: ['products', { includeMetadata: false, inStockOnly: false }],
      queryFn: () => fetchProductsServer({ data: { includeMetadata: false, inStockOnly: false } }),
    });

    const relatedProducts = getRelatedProducts(allProductsResult.products, product, 4);

    return { product, relatedProducts };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.product) {
      return {
        meta: [{ title: 'Product Not Found | Premtech' }],
      };
    }

    const product = loaderData.product;
    const title = `${product.name} - ${product.brand} | Premtech`;
    const description = `${product.description} Available in ${product.condition} condition for $${product.price}.`;

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:image', content: product.images[0] || '' },
      ],
    };
  },
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { product, relatedProducts } = Route.useLoaderData();

  const productStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    category:
      product.category === 'mobile'
        ? 'Mobile Phones'
        : product.category === 'desktop'
          ? 'Computers'
          : 'Computer Monitors',
    image: product.images,
    sku: product.id,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'USD',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition:
        product.condition === 'new'
          ? 'https://schema.org/NewCondition'
          : 'https://schema.org/UsedCondition',
      seller: {
        '@type': 'Organization',
        name: 'Premtech',
        url: 'https://premtech-ng.vercel.app',
      },
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.5',
      reviewCount: '127',
      bestRating: '5',
      worstRating: '1',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productStructuredData),
        }}
      />
      <div className="min-h-screen bg-gray-50">
        <Header />

        {/* Breadcrumb Navigation */}
        <nav className="bg-white border-b border-gray-200" aria-label="Breadcrumb">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <ol className="flex items-center space-x-2 text-sm">
              <li>
                <Link to="/" className="text-gray-600 hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li className="flex items-center">
                <svg className="w-4 h-4 text-gray-400 mx-2" fill="currentColor" viewBox="0 0 20 20">
                  <title>category</title>
                  <path
                    fillRule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-gray-600 capitalize">
                  {product.category === 'mobile'
                    ? 'Mobile Phones'
                    : product.category === 'desktop'
                      ? 'Desktops & Laptops'
                      : 'Monitors'}
                </span>
              </li>
              <li className="flex items-center">
                <svg className="w-4 h-4 text-gray-400 mx-2" fill="currentColor" viewBox="0 0 20 20">
                  <title>brand</title>
                  <path
                    fillRule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-gray-600">{product.brand}</span>
              </li>
              <li className="flex items-center">
                <svg className="w-4 h-4 text-gray-400 mx-2" fill="currentColor" viewBox="0 0 20 20">
                  <title>name</title>
                  <path
                    fillRule="evenodd"
                    d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
              </li>
            </ol>
          </div>
        </nav>

        <main>
          <Suspense fallback={<ProductDetailSkeleton />}>
            <ProductDetail product={product} relatedProducts={relatedProducts} />
          </Suspense>
        </main>

        <WhatsAppCTA
          message={createProductWhatsAppMessage(product)}
          useCartData={true}
          showCartBadge={true}
        />

        <Footer />
      </div>
    </>
  );
}
