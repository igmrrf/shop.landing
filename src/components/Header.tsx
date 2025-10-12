'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

interface HeaderProps {
  // Props removed since search is now handled by SearchBar component
}

export default function Header({}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleCategoryFilter = (category: string) => {
    const params = new URLSearchParams(searchParams);
    if (category === 'all') {
      params.delete('categories');
    } else {
      params.set('categories', category);
    }
    params.delete('q'); // Clear search when filtering by category
    
    const newUrl = params.toString() ? `/?${params.toString()}` : '/';
    router.replace(newUrl, { scroll: false });
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">PS</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">
                Product Showcase
              </h1>
            </Link>
          </div>

          {/* Spacer for centered logo */}
          <div className="flex-1"></div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <button
              onClick={() => handleCategoryFilter('all')}
              className="text-gray-900 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              All Products
            </button>
            <button
              onClick={() => handleCategoryFilter('mobile')}
              className="text-gray-600 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Mobile
            </button>
            <button
              onClick={() => handleCategoryFilter('desktop')}
              className="text-gray-600 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Desktop
            </button>
            <button
              onClick={() => handleCategoryFilter('monitor')}
              className="text-gray-600 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Monitors
            </button>
          </nav>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-primary hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary transition-colors touch-manipulation min-h-[44px] min-w-[44px]"
            >
              <span className="sr-only">Open main menu</span>
              {!isMenuOpen ? (
                <svg
                  className="block h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              ) : (
                <svg
                  className="block h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-200">
              {/* Mobile Navigation Links */}
              <button
                onClick={() => handleCategoryFilter('all')}
                className="text-gray-900 hover:text-primary block px-3 py-3 rounded-md text-base font-medium transition-colors touch-manipulation min-h-[44px] flex items-center w-full text-left"
              >
                All Products
              </button>
              <button
                onClick={() => handleCategoryFilter('mobile')}
                className="text-gray-600 hover:text-primary block px-3 py-3 rounded-md text-base font-medium transition-colors touch-manipulation min-h-[44px] flex items-center w-full text-left"
              >
                Mobile
              </button>
              <button
                onClick={() => handleCategoryFilter('desktop')}
                className="text-gray-600 hover:text-primary block px-3 py-3 rounded-md text-base font-medium transition-colors touch-manipulation min-h-[44px] flex items-center w-full text-left"
              >
                Desktop
              </button>
              <button
                onClick={() => handleCategoryFilter('monitor')}
                className="text-gray-600 hover:text-primary block px-3 py-3 rounded-md text-base font-medium transition-colors touch-manipulation min-h-[44px] flex items-center w-full text-left"
              >
                Monitors
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}