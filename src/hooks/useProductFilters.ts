import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Product, FilterOptions } from '@/lib/types';
import { filterProducts, sortProducts } from '@/lib/utils';
import { useDebounce } from './useDebounce';

interface UseProductFiltersProps {
  products: Product[];
  priceRange?: [number, number];
  enableUrlState?: boolean;
  initialFilters?: FilterOptions;
  initialSortBy?: 'price-asc' | 'price-desc' | 'name' | 'newest';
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
  priceRange: providedPriceRange,
  enableUrlState = true,
  initialFilters,
  initialSortBy
}: UseProductFiltersProps): UseProductFiltersReturn {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Calculate price range from products if not provided
  const priceRange = useMemo(() => {
    if (providedPriceRange) return providedPriceRange;
    if (products.length === 0) return [0, 1000] as [number, number];
    
    const prices = products.map(p => p.price);
    return [Math.min(...prices), Math.max(...prices)] as [number, number];
  }, [providedPriceRange, products]);
  
  // Create default values
  const defaultFilters = useMemo(() => initialFilters || {
    brands: [],
    categories: [],
    conditions: [],
    priceRange
  }, [initialFilters, priceRange]);
  
  const defaultSortBy = initialSortBy || 'newest';
  
  // Initialize state with default values
  const [query, setQueryState] = useState('');
  const [filters, setFiltersState] = useState<FilterOptions>(defaultFilters);
  const [sortBy, setSortByState] = useState<'price-asc' | 'price-desc' | 'name' | 'newest'>(defaultSortBy);
  
  // Track user interactions to prevent circular updates
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const isInitializedRef = useRef(false);
  
  // Temporarily disable URL reading to prevent infinite loop
  // TODO: Re-implement URL reading with a better approach
  useEffect(() => {
    if (!isInitializedRef.current) {
      // if (enableUrlState) {
      //   const urlQuery = searchParams.get('q') || '';
      //   const urlBrands = searchParams.get('brands')?.split(',').filter(Boolean) || [];
      //   const urlCategories = searchParams.get('categories')?.split(',').filter(Boolean) || [];
      //   const urlConditions = searchParams.get('conditions')?.split(',').filter(Boolean) || [];
      //   const urlMinPrice = Number(searchParams.get('minPrice')) || priceRange[0];
      //   const urlMaxPrice = Number(searchParams.get('maxPrice')) || priceRange[1];
      //   const urlSortBy = (searchParams.get('sort') as any) || 'newest';

      //   setQueryState(urlQuery);
      //   setFiltersState({
      //     brands: urlBrands,
      //     categories: urlCategories,
      //     conditions: urlConditions,
      //     priceRange: [urlMinPrice, urlMaxPrice] as [number, number]
      //   });
      //   setSortByState(urlSortBy);
      // }
      isInitializedRef.current = true;
    }
  }, []); // Empty dependency array - only run once on mount

  // Update local state when initial values change (from global state hydration)
  useEffect(() => {
    if (initialFilters && !hasUserInteracted && isInitializedRef.current) {
      setFiltersState(initialFilters);
    }
  }, [initialFilters, hasUserInteracted]);

  useEffect(() => {
    if (initialSortBy && !hasUserInteracted && isInitializedRef.current) {
      setSortByState(initialSortBy);
    }
  }, [initialSortBy, hasUserInteracted]);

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
    
    // Only update if URL actually changed
    if (newUrl !== window.location.pathname + window.location.search) {
      requestAnimationFrame(() => {
        router.replace(newUrl, { scroll: false });
      });
    }
  }, [enableUrlState, router, priceRange]);

  // Temporarily disable URL updates to prevent infinite loop
  // TODO: Re-implement URL sync with a better approach
  // useEffect(() => {
  //   if (hasUserInteracted && isInitializedRef.current) {
  //     // Add a small delay to prevent rapid URL updates
  //     const timeoutId = setTimeout(() => {
  //       updateUrl(query, filters, sortBy);
  //     }, 100);
  //     
  //     return () => clearTimeout(timeoutId);
  //   }
  // }, [query, filters, sortBy, hasUserInteracted, updateUrl]);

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