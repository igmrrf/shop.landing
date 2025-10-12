import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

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
    default: "Product Showcase - Electronics Store",
    template: "%s | Product Showcase"
  },
  description: "Discover the latest electronics including mobile phones, desktops, and monitors from top brands like Apple, Samsung, Google, and LG. New and used products available.",
  keywords: ["electronics", "mobile phones", "computers", "monitors", "Apple", "Samsung", "Google", "LG"],
  authors: [{ name: "Product Showcase" }],
  creator: "Product Showcase",
  publisher: "Product Showcase",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://product-showcase.com'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://product-showcase.com',
    title: 'Product Showcase - Electronics Store',
    description: 'Discover the latest electronics including mobile phones, desktops, and monitors from top brands.',
    siteName: 'Product Showcase',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Product Showcase - Electronics Store',
    description: 'Discover the latest electronics including mobile phones, desktops, and monitors from top brands.',
    creator: '@productshowcase',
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
