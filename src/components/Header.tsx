'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { CartIconCompact } from '@/components/CartIcon';
import { useGlobalState } from '@/lib/store/context';
import { FilterOptions } from '@/lib/types';

interface HeaderProps {
  currentFilters?: FilterOptions;
  onFiltersChange?: (filters: FilterOptions) => void;
}

export default function Header({ currentFilters, onFiltersChange }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { setMobileMenuOpen } = useGlobalState();
  const menuRef = useRef<HTMLDivElement>(null);

  // Get current active category from filters
  const activeCategory = currentFilters?.categories.length === 1 ? currentFilters.categories[0] : 'all';

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isMenuOpen, setMobileMenuOpen]);

  const handleCategoryFilter = (category: string) => {
    if (!currentFilters || !onFiltersChange) return;
    
    const newFilters = {
      ...currentFilters,
      categories: category === 'all' ? [] : [category]
    };
    
    onFiltersChange(newFilters);
    setIsMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const getNavButtonClass = (category: string) => {
    const isActive = activeCategory === category;
    return `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive 
        ? 'text-primary bg-primary/10 font-semibold' 
        : 'text-gray-600 hover:text-primary hover:bg-gray-50'
    }`;
  };

  const getMobileNavButtonClass = (category: string) => {
    const isActive = activeCategory === category;
    return `block px-3 py-3 rounded-md text-base font-medium transition-colors touch-manipulation min-h-[44px] flex items-center w-full text-left ${
      isActive 
        ? 'text-primary bg-primary/10 font-semibold' 
        : 'text-gray-600 hover:text-primary hover:bg-gray-50'
    }`;
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div ref={menuRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center space-x-2 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">H</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">
                Hikari
              </h1>
            </Link>
          </div>

          {/* Spacer for centered logo */}
          <div className="flex-1"></div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-2">
            <button
              onClick={() => handleCategoryFilter('all')}
              className={getNavButtonClass('all')}
            >
              All Products
            </button>
            <button
              onClick={() => handleCategoryFilter('mobile')}
              className={getNavButtonClass('mobile')}
            >
              Mobile
            </button>
            <button
              onClick={() => handleCategoryFilter('desktop')}
              className={getNavButtonClass('desktop')}
            >
              Desktop
            </button>
            <button
              onClick={() => handleCategoryFilter('monitor')}
              className={getNavButtonClass('monitor')}
            >
              Monitors
            </button>
          </nav>

          {/* Cart Icon and Mobile menu button */}
          <div className="flex items-center space-x-2">
            {/* Cart Icon - visible on all screen sizes */}
            <CartIconCompact className="text-gray-600 hover:text-primary" />
            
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
        </div>

        {/* Mobile menu dropdown */}
        {isMenuOpen && (
          <div className="absolute top-full left-0 right-0 bg-white shadow-lg border-t border-gray-200 z-[46] md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {/* Mobile Navigation Links */}
              <button
                onClick={() => handleCategoryFilter('all')}
                className={getMobileNavButtonClass('all')}
              >
                All Products
              </button>
              <button
                onClick={() => handleCategoryFilter('mobile')}
                className={getMobileNavButtonClass('mobile')}
              >
                Mobile
              </button>
              <button
                onClick={() => handleCategoryFilter('desktop')}
                className={getMobileNavButtonClass('desktop')}
              >
                Desktop
              </button>
              <button
                onClick={() => handleCategoryFilter('monitor')}
                className={getMobileNavButtonClass('monitor')}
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