'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import type { FilterOptions, Product } from '@/lib/types';
import { filterProducts, sortProducts } from '@/lib/utils';

interface UseProductFiltersProperties {
  products: Product[];
  priceRange?: [number, number];
  enableUrlState?: boolean;
  initialFilters?: FilterOptions;
  initialSortBy?: 'price-asc' | 'price-desc' | 'name' | 'newest';
}

interface UseProductFiltersReturn {
  query: string;
  filters: FilterOptions;
  sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest';
  filteredProducts: Product[];
  totalResults: number;
  hasActiveFilters: boolean;
  setQuery: (query: string) => void;
  setFilters: (filters: FilterOptions) => void;
  setSortBy: (sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest') => void;
  clearFilters: () => void;
  clearAll: () => void;
}

export function useProductFilters({
  products,
  priceRange: providedPriceRange,
  initialFilters,
  initialSortBy,
}: UseProductFiltersProperties): UseProductFiltersReturn {
  const priceRange = useMemo(() => {
    if (providedPriceRange) return providedPriceRange;
    if (products.length === 0) return [0, 1000] as [number, number];

    const prices = products.map((product) => product.price);
    return [Math.min(...prices), Math.max(...prices)] as [number, number];
  }, [providedPriceRange, products]);

  const defaultFilters = useMemo(
    () =>
      initialFilters || {
        brands: [],
        categories: [],
        conditions: [],
        priceRange,
      },
    [initialFilters, priceRange],
  );

  const defaultSortBy = initialSortBy || 'newest';

  const [query, setQueryState] = useState('');
  const [filters, setFiltersState] = useState<FilterOptions>(defaultFilters);
  const [sortBy, setSortByState] = useState<'price-asc' | 'price-desc' | 'name' | 'newest'>(
    defaultSortBy,
  );

  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const isInitializedReference = useRef(false);

  useEffect(() => {
    if (!isInitializedReference.current) {
      isInitializedReference.current = true;
    }
  }, []);

  useEffect(() => {
    if (initialFilters && !hasUserInteracted && isInitializedReference.current) {
      setFiltersState(initialFilters);
    }
  }, [initialFilters, hasUserInteracted]);

  useEffect(() => {
    if (initialSortBy && !hasUserInteracted && isInitializedReference.current) {
      setSortByState(initialSortBy);
    }
  }, [initialSortBy, hasUserInteracted]);

  const debouncedQuery = useDebounce(query, 300);

  const filteredProducts = useMemo(() => {
    const filtered = filterProducts(products, debouncedQuery, filters);
    return sortProducts(filtered, sortBy);
  }, [products, debouncedQuery, filters, sortBy]);

  const hasActiveFilters = useMemo(() => {
    return (
      query.length > 0 ||
      filters.brands.length > 0 ||
      filters.categories.length > 0 ||
      filters.conditions.length > 0 ||
      filters.priceRange[0] !== priceRange[0] ||
      filters.priceRange[1] !== priceRange[1]
    );
  }, [query, filters, priceRange]);

  const setQuery = useCallback((newQuery: string) => {
    setHasUserInteracted(true);
    setQueryState(newQuery);
  }, []);

  const setFilters = useCallback((newFilters: FilterOptions) => {
    setHasUserInteracted(true);
    setFiltersState(newFilters);
  }, []);

  const setSortBy = useCallback((newSortBy: 'price-asc' | 'price-desc' | 'name' | 'newest') => {
    setHasUserInteracted(true);
    setSortByState(newSortBy);
  }, []);

  const clearFilters = useCallback(() => {
    setHasUserInteracted(true);
    setFiltersState({
      brands: [],
      categories: [],
      conditions: [],
      priceRange,
    });
  }, [priceRange]);

  const clearAll = useCallback(() => {
    setHasUserInteracted(true);
    setQueryState('');
    setFiltersState({
      brands: [],
      categories: [],
      conditions: [],
      priceRange,
    });
    setSortByState('newest');
  }, [priceRange]);

  return {
    query,
    filters,
    sortBy,
    filteredProducts,
    totalResults: filteredProducts.length,
    hasActiveFilters,
    setQuery,
    setFilters,
    setSortBy,
    clearFilters,
    clearAll,
  };
}
