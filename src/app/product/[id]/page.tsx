import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import ProductDetail from "@/components/ProductDetail";
import WhatsAppCTA from "@/components/WhatsAppCTA";
import Footer from "@/components/Footer";
import { ProductDetailSkeleton } from "@/components/ui/Skeleton";
import { getAllProducts, getProductById, getProductBySlug } from "@/lib/data";
import {
  getRelatedProducts,
  parseProductSlug,
  createProductWhatsAppMessage,
} from "@/lib/utils";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

// Disable static generation to ensure fresh data
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Generate metadata for SEO
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  try {
    const { id } = await params;

    // Try to get product by slug first, then by ID
    let product = await getProductBySlug(id);
    if (!product) {
      product = await getProductById(id);
    }

    if (!product) {
      return {
        title: "Product Not Found",
        description: "The requested product could not be found.",
      };
    }

    const title = `${product.name} - ${product.brand} | Hikari`;
    const description = `${product.description} Available ${product.condition} for ${new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: "USD",
      },
    ).format(
      product.price,
    )}. ${product.inStock ? "In stock" : "Out of stock"}.`;

    return {
      title,
      description,
      keywords: [
        product.name,
        product.brand,
        product.category,
        product.condition,
        "electronics",
        "mobile phones",
        "computers",
        "monitors",
      ].join(", "),
      openGraph: {
        title,
        description,
        images: [
          {
            url:
              product.images[0] ||
              "https://picsum.photos/800/800?random=fallback",
            width: 800,
            height: 800,
            alt: product.name,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [
          product.images[0] || "https://picsum.photos/800/800?random=fallback",
        ],
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: "Product Not Found",
      description: "The requested product could not be found.",
    };
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  try {
    const { id } = await params;

    // Try to get product by slug first, then by ID
    let product = await getProductBySlug(id);
    if (!product) {
      product = await getProductById(id);
    }

    if (!product) {
      notFound();
    }

    // Get all products for related products calculation
    const allProducts = await getAllProducts();
    const relatedProducts = getRelatedProducts(allProducts, product, 4);

    // Product structured data
    const productStructuredData = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      brand: {
        "@type": "Brand",
        name: product.brand,
      },
      category:
        product.category === "mobile"
          ? "Mobile Phones"
          : product.category === "desktop"
            ? "Computers"
            : "Computer Monitors",
      image: product.images,
      sku: product.id,
      offers: {
        "@type": "Offer",
        price: product.price,
        priceCurrency: "USD",
        availability: product.inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        itemCondition:
          product.condition === "new"
            ? "https://schema.org/NewCondition"
            : "https://schema.org/UsedCondition",
        seller: {
          "@type": "Organization",
          name: "Hikari",
          url: "https://hikari-electronics.com",
        },
        priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0], // 30 days from now
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.5",
        reviewCount: "127",
        bestRating: "5",
        worstRating: "1",
      },
      review: [
        {
          "@type": "Review",
          reviewRating: {
            "@type": "Rating",
            ratingValue: "5",
            bestRating: "5",
          },
          author: {
            "@type": "Person",
            name: "Customer Review",
          },
          reviewBody: `Excellent ${product.condition} ${product.name}. Great quality and fast delivery from Hikari.`,
        },
      ],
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
          {/* Header with Navigation */}
          <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16">
                {/* Logo/Brand */}
                <Link
                  href="/"
                  className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
                >
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">H</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">
                    Hikari
                  </span>
                </Link>

                {/* Back to Products */}
                <Link
                  href="/"
                  className="flex items-center gap-2 px-4 py-2 text-primary hover:text-primary-dark transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                  Back to Products
                </Link>
              </div>
            </div>
          </header>

          {/* Breadcrumb Navigation */}
          <nav
            className="bg-white border-b border-gray-200"
            aria-label="Breadcrumb"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <ol className="flex items-center space-x-2 text-sm">
                <li>
                  <Link
                    href="/"
                    className="text-gray-600 hover:text-primary transition-colors"
                  >
                    Home
                  </Link>
                </li>
                <li className="flex items-center">
                  <svg
                    className="w-4 h-4 text-gray-400 mx-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <title>category</title>
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-gray-600 capitalize">
                    {product.category === "mobile"
                      ? "Mobile Phones"
                      : product.category === "desktop"
                        ? "Desktops & Laptops"
                        : "Monitors"}
                  </span>
                </li>
                <li className="flex items-center">
                  <svg
                    className="w-4 h-4 text-gray-400 mx-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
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
                  <svg
                    className="w-4 h-4 text-gray-400 mx-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <title>name</title>
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    />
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

          {/* Floating WhatsApp CTA with cart-aware functionality */}
          <WhatsAppCTA
            message={createProductWhatsAppMessage(product)}
            useCartData={true}
            showCartBadge={true}
          />

          {/* Footer */}
          <Footer />
        </div>
      </>
    );
  } catch (error) {
    console.error("Error loading product page:", error);
    notFound();
  }
}

