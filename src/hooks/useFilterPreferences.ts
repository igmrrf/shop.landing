// WARNING: remove - This hook is not used anywhere in the codebase
import { useCallback } from 'react';
import { useGlobalState } from '@/lib/store';
import type { SortOption } from '@/lib/store/types';
import type { FilterOptions } from '@/lib/types';

/**
 * Hook for managing filter preferences with global state integration
 */
export function useFilterPreferences() {
  const { state, updateFilters, updateSortBy } = useGlobalState();

  // Get current preferences from global state
  const currentFilters = state.userPreferences.filters;
  const currentSortBy = state.userPreferences.sortBy;

  // Update filters in both local and global state
  const setFilters = useCallback(
    (filters: FilterOptions) => {
      updateFilters(filters);
    },
    [updateFilters],
  );

  // Update sort by in both local and global state
  const setSortBy = useCallback(
    (sortBy: SortOption) => {
      updateSortBy(sortBy);
    },
    [updateSortBy],
  );

  // Clear filters to default state
  const clearFilters = useCallback(() => {
    const defaultFilters: FilterOptions = {
      brands: [],
      categories: [],
      conditions: [],
      priceRange: [0, 10000], // Default price range
    };
    updateFilters(defaultFilters);
  }, [updateFilters]);

  // Clear all preferences (filters and sort)
  const clearAllPreferences = useCallback(() => {
    const defaultFilters: FilterOptions = {
      brands: [],
      categories: [],
      conditions: [],
      priceRange: [0, 10000],
    };
    updateFilters(defaultFilters);
    updateSortBy('newest');
  }, [updateFilters, updateSortBy]);

  return {
    // Current state
    filters: currentFilters,
    sortBy: currentSortBy,

    // Actions
    setFilters,
    setSortBy,
    clearFilters,
    clearAllPreferences,

    // State info
    isHydrated: state !== undefined, // Simple check if state is loaded
  };
}
