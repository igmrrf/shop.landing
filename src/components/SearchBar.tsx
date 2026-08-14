'use client';

import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import type { Product } from '@/lib/types';

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  products?: Product[];
  placeholder?: string;
}

interface SearchSuggestion {
  type: 'product' | 'brand' | 'category';
  value: string;
  label: string;
  product?: Product;
}

export default function SearchBar({
  query,
  onQueryChange,
  products = [],
  placeholder = 'Search products...',
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const debouncedQuery = useDebounce(query, 300);

  // Generate suggestions based on query
  useEffect(() => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const searchTerm = debouncedQuery.toLowerCase();
    const newSuggestions: SearchSuggestion[] = [];

    // Product name suggestions
    const productMatches = products
      .filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm) ||
          product.description.toLowerCase().includes(searchTerm),
      )
      .slice(0, 5)
      .map((product) => ({
        type: 'product' as const,
        value: product.name,
        label: product.name,
        product,
      }));

    // Brand suggestions
    const brandMatches = Array.from(
      new Set(
        products
          .filter((product) => product.brand.toLowerCase().includes(searchTerm))
          .map((product) => product.brand),
      ),
    )
      .slice(0, 3)
      .map((brand) => ({
        type: 'brand' as const,
        value: brand,
        label: `All ${brand} products`,
      }));

    // Category suggestions
    const categoryMatches = Array.from(
      new Set(
        products
          .filter((product) => {
            const categoryName = product.category === 'mobile' ? 'mobile phones' : product.category;
            return categoryName.toLowerCase().includes(searchTerm);
          })
          .map((product) => product.category),
      ),
    )
      .slice(0, 2)
      .map((category) => ({
        type: 'category' as const,
        value: category,
        label: `All ${category === 'mobile' ? 'mobile phones' : category} products`,
      }));

    newSuggestions.push(...productMatches, ...brandMatches, ...categoryMatches);
    setSuggestions(newSuggestions.slice(0, 8));
    setSelectedIndex(-1);
  }, [debouncedQuery, products.filter]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onQueryChange(e.target.value);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    onQueryChange(suggestion.value);
    setSuggestions([]);
    setIsFocused(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!suggestions.length) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          const selectedSuggestion = suggestions[selectedIndex];
          if (selectedSuggestion) {
            handleSuggestionClick(selectedSuggestion);
          }
        }
        break;
      case 'Escape':
        setSuggestions([]);
        setIsFocused(false);
        inputRef.current?.blur();
        break;
    }
  };

  const clearSearch = () => {
    onQueryChange('');
    setSuggestions([]);
    inputRef.current?.focus();
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => {
      setIsFocused(false);
      setSuggestions([]);
    }, 200);
  };

  const getSuggestionIcon = (type: SearchSuggestion['type']) => {
    switch (type) {
      case 'product':
        return (
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M9 5l7 7-7 7"
            />
          </svg>
        );
      case 'brand':
        return (
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
            />
          </svg>
        );
      case 'category':
        return (
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
        );
    }
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 lg:pl-4 flex items-center pointer-events-none">
          <svg
            className="h-5 w-5 lg:h-6 lg:w-6 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="block w-full pl-10 pr-10 py-3 lg:py-4 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-primary text-gray-900 lg:text-lg transition-colors"
        />

        {query && (
          <div className="absolute inset-y-0 right-0 pr-3 lg:pr-4 flex items-center">
            <button
              onClick={clearSearch}
              className="text-gray-400 hover:text-gray-600 transition-colors touch-manipulation"
              type="button"
            >
              <svg
                className="h-5 w-5 lg:h-6 lg:w-6"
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
            </button>
          </div>
        )}
      </div>

      {/* Search Suggestions */}
      {isFocused && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto"
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={`${suggestion.type}-${suggestion.value}`}
              onClick={() => handleSuggestionClick(suggestion)}
              className={`w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors ${
                index === selectedIndex ? 'bg-primary bg-opacity-10' : ''
              } ${index === 0 ? 'rounded-t-lg' : ''} ${
                index === suggestions.length - 1 ? 'rounded-b-lg' : 'border-b border-gray-100'
              }`}
            >
              {getSuggestionIcon(suggestion.type)}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">{suggestion.label}</div>
                {suggestion.product && (
                  <div className="text-xs text-gray-500 truncate">
                    {suggestion.product.brand} • ${suggestion.product.price}
                  </div>
                )}
              </div>
              {suggestion.type === 'product' && (
                <div className="text-xs text-gray-400">Product</div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
