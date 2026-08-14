'use client';

import { useEffect, useRef, useState } from 'react';

interface SortDropdownProps {
  sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest';
  onSortChange: (sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest') => void;
}

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'name', label: 'Name A-Z' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
] as const;

export default function SortDropdown({ sortBy, onSortChange }: SortDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentOption = sortOptions.find((option) => option.value === sortBy);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSortSelect = (value: typeof sortBy) => {
    onSortChange(value);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 lg:px-5 lg:py-3 text-sm lg:text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors touch-manipulation min-h-[44px]"
      >
        <svg
          className="w-4 h-4 lg:w-5 lg:h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
          />
        </svg>
        <span className="hidden sm:inline">Sort: </span>
        <span>{currentOption?.label}</span>
        <svg
          className={`w-4 h-4 lg:w-5 lg:h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 z-[55] mt-2 w-56 lg:w-64 bg-white border border-gray-200 rounded-lg shadow-lg lg:shadow-xl">
          <div className="py-1 lg:py-2">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleSortSelect(option.value)}
                className={`w-full px-4 py-2 lg:px-5 lg:py-3 text-left text-sm lg:text-base hover:bg-gray-50 transition-colors touch-manipulation min-h-[44px] flex items-center ${
                  sortBy === option.value
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-gray-700 hover:text-gray-900'
                }`}
              >
                <span className="flex-1">{option.label}</span>
                {sortBy === option.value && (
                  <svg
                    className="w-4 h-4 lg:w-5 lg:h-5 ml-2 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
