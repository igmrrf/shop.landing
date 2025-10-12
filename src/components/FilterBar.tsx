'use client';

import { useState } from 'react';
import { FilterOptions } from '@/lib/types';
import { brands, categories, conditions, getPriceRange } from '@/lib/data/products';

interface FilterBarProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onClearFilters: () => void;
}

export default function FilterBar({ filters, onFiltersChange, onClearFilters }: FilterBarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [priceRange] = useState(getPriceRange());

  const handleBrandChange = (brand: string, checked: boolean) => {
    const newBrands = checked
      ? [...filters.brands, brand]
      : filters.brands.filter(b => b !== brand);
    
    onFiltersChange({
      ...filters,
      brands: newBrands
    });
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked
      ? [...filters.categories, category]
      : filters.categories.filter(c => c !== category);
    
    onFiltersChange({
      ...filters,
      categories: newCategories
    });
  };

  const handleConditionChange = (condition: string, checked: boolean) => {
    const newConditions = checked
      ? [...filters.conditions, condition]
      : filters.conditions.filter(c => c !== condition);
    
    onFiltersChange({
      ...filters,
      conditions: newConditions
    });
  };

  const handlePriceRangeChange = (min: number, max: number) => {
    onFiltersChange({
      ...filters,
      priceRange: [min, max]
    });
  };

  const hasActiveFilters = 
    filters.brands.length > 0 ||
    filters.categories.length > 0 ||
    filters.conditions.length > 0 ||
    filters.priceRange[0] !== priceRange[0] ||
    filters.priceRange[1] !== priceRange[1];

  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile toggle button */}
        <div className="flex items-center justify-between py-4 lg:hidden">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex items-center gap-2 text-gray-700 hover:text-primary transition-colors touch-manipulation min-h-[44px] px-2 -mx-2"
          >
            <svg
              className={`w-5 h-5 transition-transform ${isCollapsed ? 'rotate-0' : 'rotate-180'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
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
        <div className={`${isCollapsed ? 'hidden' : 'block'} lg:block pb-4 lg:pb-6`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 lg:gap-8">
            
            {/* Brand Filter */}
            <div className="space-y-3 lg:space-y-4">
              <h3 className="font-semibold text-gray-900 text-sm lg:text-base uppercase tracking-wide">Brand</h3>
              <div className="space-y-2">
                {brands.map((brand) => (
                  <label key={brand} className="flex items-center gap-3 cursor-pointer group touch-manipulation min-h-[44px] py-1">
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
              <h3 className="font-semibold text-gray-900 text-sm lg:text-base uppercase tracking-wide">Category</h3>
              <div className="space-y-2">
                {categories.map((category) => (
                  <label key={category} className="flex items-center gap-3 cursor-pointer group touch-manipulation min-h-[44px] py-1">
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
              <h3 className="font-semibold text-gray-900 text-sm lg:text-base uppercase tracking-wide">Condition</h3>
              <div className="space-y-2">
                {conditions.map((condition) => (
                  <label key={condition} className="flex items-center gap-3 cursor-pointer group touch-manipulation min-h-[44px] py-1">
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
              <h3 className="font-semibold text-gray-900 text-sm lg:text-base uppercase tracking-wide">Price Range</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>${filters.priceRange[0]}</span>
                  <span>-</span>
                  <span>${filters.priceRange[1]}</span>
                </div>
                <div className="space-y-2">
                  <input
                    type="range"
                    min={priceRange[0]}
                    max={priceRange[1]}
                    value={filters.priceRange[0]}
                    onChange={(e) => handlePriceRangeChange(Number(e.target.value), filters.priceRange[1])}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb"
                  />
                  <input
                    type="range"
                    min={priceRange[0]}
                    max={priceRange[1]}
                    value={filters.priceRange[1]}
                    onChange={(e) => handlePriceRangeChange(filters.priceRange[0], Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb"
                  />
                </div>
              </div>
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
          </div>
        </div>
      </div>
    </div>
  );
}