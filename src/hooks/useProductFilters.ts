import { useState, useMemo, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Product, FilterOptions } from '@/lib/types';
import { filterProducts, sortProducts } from '@/lib/utils';
import { getPriceRange } from '@/lib/data/products';
import { useDebounce } from './useDebounce';

interface UseProductFiltersProps {
  products: Product[];
  enableUrlState?: boolean;
}

interface UseProductFiltersReturn {
  // State
  query: string;
  filters: FilterOptions;
  sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest';
  
  // Computed
  filteredProducts: Product[];
  totalResults: number;
  hasActiveFilters: boolean;
  
  // Actions
  setQuery: (query: string) => void;
  setFilters: (filters: FilterOptions) => void;
  setSortBy: (sortBy: 'price-asc' | 'price-desc' | 'name' | 'newest') => void;
  clearFilters: () => void;
  clearAll: () => void;
}

export function useProductFilters({ 
  products, 
  enableUrlState = true 
}: UseProductFiltersProps): UseProductFiltersReturn {
  const router = useRouter();
  const searchParams = useSearchParams();
  const priceRange = getPriceRange();
  
  // Initialize state from URL params if enabled
  const getInitialState = useCallback(() => {
    if (!enableUrlState) {
      return {
        query: '',
        filters: {
          brands: [],
          categories: [],
          conditions: [],
          priceRange
        },
        sortBy: 'newest' as const
      };
    }

    const urlQuery = searchParams.get('q') || '';
    const urlBrands = searchParams.get('brands')?.split(',').filter(Boolean) || [];
    const urlCategories = searchParams.get('categories')?.split(',').filter(Boolean) || [];
    const urlConditions = searchParams.get('conditions')?.split(',').filter(Boolean) || [];
    const urlMinPrice = Number(searchParams.get('minPrice')) || priceRange[0];
    const urlMaxPrice = Number(searchParams.get('maxPrice')) || priceRange[1];
    const urlSortBy = (searchParams.get('sort') as any) || 'newest';

    return {
      query: urlQuery,
      filters: {
        brands: urlBrands,
        categories: urlCategories,
        conditions: urlConditions,
        priceRange: [urlMinPrice, urlMaxPrice] as [number, number]
      },
      sortBy: urlSortBy
    };
  }, [searchParams, priceRange, enableUrlState]);

  const [query, setQueryState] = useState(getInitialState().query);
  const [filters, setFiltersState] = useState<FilterOptions>(getInitialState().filters);
  const [sortBy, setSortByState] = useState<'price-asc' | 'price-desc' | 'name' | 'newest'>(getInitialState().sortBy);

  // Debounce query for better performance
  const debouncedQuery = useDebounce(query, 300);

  // Update URL when state changes
  const updateUrl = useCallback((newQuery: string, newFilters: FilterOptions, newSortBy: string) => {
    if (!enableUrlState) return;

    const params = new URLSearchParams();
    
    if (newQuery) params.set('q', newQuery);
    if (newFilters.brands.length > 0) params.set('brands', newFilters.brands.join(','));
    if (newFilters.categories.length > 0) params.set('categories', newFilters.categories.join(','));
    if (newFilters.conditions.length > 0) params.set('conditions', newFilters.conditions.join(','));
    if (newFilters.priceRange[0] !== priceRange[0]) params.set('minPrice', newFilters.priceRange[0].toString());
    if (newFilters.priceRange[1] !== priceRange[1]) params.set('maxPrice', newFilters.priceRange[1].toString());
    if (newSortBy !== 'newest') params.set('sort', newSortBy);

    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    router.replace(newUrl, { scroll: false });
  }, [enableUrlState, router, priceRange]);

  // Only update URL when user actions change state, not on initial load
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  
  useEffect(() => {
    if (hasUserInteracted) {
      updateUrl(query, filters, sortBy);
    }
  }, [query, filters, sortBy, updateUrl, hasUserInteracted]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    const filtered = filterProducts(products, debouncedQuery, filters);
    return sortProducts(filtered, sortBy);
  }, [products, debouncedQuery, filters, sortBy]);

  // Check if filters are active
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

  // Actions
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
      priceRange
    });
  }, [priceRange]);

  const clearAll = useCallback(() => {
    setHasUserInteracted(true);
    setQueryState('');
    setFiltersState({
      brands: [],
      categories: [],
      conditions: [],
      priceRange
    });
    setSortByState('newest');
  }, [priceRange]);

  return {
    // State
    query,
    filters,
    sortBy,
    
    // Computed
    filteredProducts,
    totalResults: filteredProducts.length,
    hasActiveFilters,
    
    // Actions
    setQuery,
    setFilters,
    setSortBy,
    clearFilters,
    clearAll
  };
}