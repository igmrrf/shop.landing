import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { GlobalStateProvider } from "@/lib/store";
import GlobalCartSidebar from "@/components/GlobalCartSidebar";
import NotificationSystem from "@/components/ui/NotificationSystem";
import StateErrorBoundary from "@/components/ui/StateErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Hikari - Electronics Store",
    template: "%s | Hikari"
  },
  description: "Discover the latest electronics including mobile phones, desktops, and monitors from top brands like Apple, Samsung, Google, and LG. New and used products available at Hikari. Fast delivery, competitive prices, and excellent customer service.",
  keywords: [
    "electronics store", "mobile phones", "smartphones", "computers", "laptops", "desktops", 
    "monitors", "displays", "Apple", "Samsung", "Google", "LG", "Hikari", "electronics Nigeria",
    "buy electronics", "new phones", "used phones", "refurbished electronics", "computer accessories",
    "tech store", "gadgets", "iPhone", "Android", "MacBook", "gaming monitors", "office computers"
  ],
  authors: [{ name: "Hikari Electronics" }],
  creator: "Hikari Electronics",
  publisher: "Hikari Electronics",
  applicationName: "Hikari Electronics Store",
  referrer: "origin-when-cross-origin",
  // verification: {
  //   google: "google-site-verification-code",
  //   yandex: "yandex-verification-code", 
  //   yahoo: "yahoo-site-verification-code",
  // },
  // alternates: {
  //   canonical: "https://your-actual-domain.com",
  // },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  category: "technology",
  // metadataBase: new URL('https://your-actual-domain.com'),
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: 'Hikari - Electronics Store',
    description: 'Discover the latest electronics including mobile phones, desktops, and monitors from top brands at Hikari.',
    siteName: 'Hikari',
    // url: 'https://your-actual-domain.com',
    // images: [
    //   {
    //     url: '/og-image.png',
    //     width: 1200,
    //     height: 630,
    //     alt: 'Hikari Electronics Store - Latest Electronics from Top Brands',
    //   },
    // ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hikari - Electronics Store',
    description: 'Discover the latest electronics including mobile phones, desktops, and monitors from top brands at Hikari.',
    // creator: '@your-twitter-handle',
    // images: ['/twitter-card.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1f2937",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "name": "Hikari Electronics",
        // "url": "https://your-actual-domain.com",
        // "logo": {
        //   "@type": "ImageObject",
        //   "url": "https://your-actual-domain.com/logo.png",
        //   "width": 1200,
        //   "height": 630
        // },
        "description": "Leading electronics store offering the latest mobile phones, computers, monitors, and accessories from top brands like Apple, Samsung, Google, and LG.",
        "contactPoint": {
          "@type": "ContactPoint",
          "telephone": "+2348137045484",
          "contactType": "customer service",
          "availableLanguage": "English"
        },
        "sameAs": [
          "https://wa.me/2348137045484"
        ]
      },
      {
        "@type": "WebSite",
        // "url": "https://your-actual-domain.com",
        "name": "Hikari Electronics Store",
        "description": "Discover the latest electronics including mobile phones, desktops, and monitors from top brands at Hikari.",
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": "/?search={search_term_string}"
          },
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Store",
        "name": "Hikari Electronics",
        "description": "Electronics store specializing in mobile phones, computers, monitors, and accessories from premium brands.",
        // "url": "https://your-actual-domain.com",
        "telephone": "+2348137045484",
        "priceRange": "$$",
        "paymentAccepted": "Cash, Bank Transfer, WhatsApp Order",
        "currenciesAccepted": "NGN",
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "Electronics Catalog",
          "itemListElement": [
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Product",
                "name": "Mobile Phones",
                "category": "Electronics"
              }
            },
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Product",
                "name": "Desktop Computers",
                "category": "Electronics"
              }
            },
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Product",
                "name": "Monitors",
                "category": "Electronics"
              }
            }
          ]
        }
      }
    ]
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <StateErrorBoundary>
          <GlobalStateProvider>
            {children}
            <GlobalCartSidebar />
            <NotificationSystem />
          </GlobalStateProvider>
        </StateErrorBoundary>
      </body>
    </html>
  );
}
