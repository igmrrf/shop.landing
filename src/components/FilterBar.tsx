'use client';

import { useEffect, useState } from 'react';
import DualRangeSlider from '@/components/ui/DualRangeSlider';
import { useGlobalState } from '@/lib/store';
import type { FilterOptions } from '@/lib/types';

interface FilterBarProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onClearFilters: () => void;
  metadata: {
    brands: string[];
    categories: string[];
    conditions: string[];
    priceRange: [number, number];
    totalCount: number;
  };
}

export default function FilterBar({
  filters,
  onFiltersChange,
  onClearFilters,
  metadata,
}: FilterBarProps) {
  const { state, toggleFilterPanel, setFilterPanelOpen } = useGlobalState();
  const [priceRange] = useState(metadata.priceRange);

  const { brands, categories, conditions } = metadata;

  // Use global state for mobile filter panel state, default to collapsed on mobile
  const [isMobile, setIsMobile] = useState(false);
  const isFilterPanelOpen = state.ui.isFilterPanelOpen;

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // No auto-close behavior - let users control the filter panel

  const handleBrandChange = (brand: string, checked: boolean) => {
    const newBrands = checked
      ? [...filters.brands, brand]
      : filters.brands.filter((b) => b !== brand);

    const newFilters = {
      ...filters,
      brands: newBrands,
    };

    onFiltersChange(newFilters);
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked
      ? [...filters.categories, category]
      : filters.categories.filter((c) => c !== category);

    const newFilters = {
      ...filters,
      categories: newCategories,
    };

    onFiltersChange(newFilters);
  };

  const handleConditionChange = (condition: string, checked: boolean) => {
    const newConditions = checked
      ? [...filters.conditions, condition]
      : filters.conditions.filter((c) => c !== condition);

    const newFilters = {
      ...filters,
      conditions: newConditions,
    };

    onFiltersChange(newFilters);
  };

  const handlePriceRangeChange = (range: [number, number]) => {
    const newFilters = {
      ...filters,
      priceRange: range,
    };

    onFiltersChange(newFilters);
  };

  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.categories.length > 0 ||
    filters.conditions.length > 0 ||
    filters.priceRange[0] !== priceRange[0] ||
    filters.priceRange[1] !== priceRange[1];

  return (
    <div
      className={`bg-white border-b border-gray-200 ${isMobile && isFilterPanelOpen ? 'fixed inset-x-0 top-16 bottom-0 overflow-y-auto z-[48]' : 'sticky top-16 z-30'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile toggle button */}
        <div className="flex items-center justify-between py-4 lg:hidden">
          <button
            onClick={toggleFilterPanel}
            className="flex items-center gap-2 text-gray-700 hover:text-primary transition-colors touch-manipulation min-h-[44px] px-2 -mx-2"
            aria-expanded={isFilterPanelOpen}
            aria-controls="mobile-filter-panel"
          >
            <svg
              className={`w-5 h-5 transition-transform ${isFilterPanelOpen ? 'rotate-180' : 'rotate-0'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
            <span className="font-medium text-base">Filters</span>
            {hasActiveFilters && (
              <span className="bg-primary text-white text-xs px-2 py-1 rounded-full min-w-[50px] text-center">
                Active
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="text-sm text-primary hover:text-primary-dark transition-colors touch-manipulation min-h-[44px] px-3 -mx-3"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Filter content */}
        <div
          id="mobile-filter-panel"
          className={`${isMobile ? (isFilterPanelOpen ? 'block' : 'hidden') : 'block'} lg:block pb-4 lg:pb-6 ${isMobile && isFilterPanelOpen ? 'min-h-screen' : ''}`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 lg:gap-8">
            {/* Brand Filter */}
            <div className="space-y-3 lg:space-y-4">
              <h3 className="font-semibold text-gray-900 text-sm lg:text-base uppercase tracking-wide">
                Brand
              </h3>
              <div className="space-y-2">
                {brands.map((brand) => (
                  <label
                    key={brand}
                    className="flex items-center gap-3 cursor-pointer group touch-manipulation min-h-[44px] py-1"
                  >
                    <input
                      type="checkbox"
                      checked={filters.brands.includes(brand)}
                      onChange={(e) => handleBrandChange(brand, e.target.checked)}
                      className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary focus:ring-2"
                    />
                    <span className="text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors">
                      {brand}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div className="space-y-3 lg:space-y-4">
              <h3 className="font-semibold text-gray-900 text-sm lg:text-base uppercase tracking-wide">
                Category
              </h3>
              <div className="space-y-2">
                {categories.map((category) => (
                  <label
                    key={category}
                    className="flex items-center gap-3 cursor-pointer group touch-manipulation min-h-[44px] py-1"
                  >
                    <input
                      type="checkbox"
                      checked={filters.categories.includes(category)}
                      onChange={(e) => handleCategoryChange(category, e.target.checked)}
                      className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary focus:ring-2"
                    />
                    <span className="text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors capitalize">
                      {category === 'mobile' ? 'Mobile Phones' : category}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Condition Filter */}
            <div className="space-y-3 lg:space-y-4">
              <h3 className="font-semibold text-gray-900 text-sm lg:text-base uppercase tracking-wide">
                Condition
              </h3>
              <div className="space-y-2">
                {conditions.map((condition) => (
                  <label
                    key={condition}
                    className="flex items-center gap-3 cursor-pointer group touch-manipulation min-h-[44px] py-1"
                  >
                    <input
                      type="checkbox"
                      checked={filters.conditions.includes(condition)}
                      onChange={(e) => handleConditionChange(condition, e.target.checked)}
                      className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary focus:ring-2"
                    />
                    <span className="text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors capitalize">
                      {condition}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range Filter */}
            <div className="space-y-3 lg:space-y-4">
              <h3 className="font-semibold text-gray-900 text-sm lg:text-base uppercase tracking-wide">
                Price Range
              </h3>
              <DualRangeSlider
                min={priceRange[0]}
                max={priceRange[1]}
                value={filters.priceRange}
                onChange={handlePriceRangeChange}
                step={10}
                formatValue={(value) => `$${value}`}
                className="touch-pan-y"
              />
            </div>

            {/* Clear Filters - Desktop */}
            <div className="hidden lg:flex items-end xl:col-span-1 2xl:col-span-2">
              {hasActiveFilters && (
                <button
                  onClick={onClearFilters}
                  className="px-6 py-3 text-sm lg:text-base font-medium text-primary border border-primary rounded-lg hover:bg-primary hover:text-white transition-colors touch-manipulation min-h-[44px] lg:min-h-[48px]"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Mobile Close Button */}
            {isMobile && isFilterPanelOpen && (
              <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 lg:hidden">
                <button
                  onClick={() => setFilterPanelOpen(false)}
                  className="w-full px-6 py-3 text-base font-medium text-white bg-primary rounded-lg hover:bg-primary-dark transition-colors touch-manipulation min-h-[48px]"
                >
                  Apply Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
