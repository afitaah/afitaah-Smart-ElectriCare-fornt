import { useState, useEffect, useCallback } from 'react';
import { GlobalFilter, FilterConfig } from '../types/filter';

interface UseGlobalFilterOptions {
  filters: FilterConfig[];
  onFilterChange?: (filters: GlobalFilter) => void;
  debounceMs?: number;
}

interface UseGlobalFilterReturn {
  filterValues: GlobalFilter;
  setFilterValues: (filters: GlobalFilter) => void;
  updateFilter: (key: string, value: any) => void;
  clearFilters: () => void;
  clearFilter: (key: string) => void;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  getQueryParams: () => URLSearchParams;
  setFromQueryParams: (params: URLSearchParams) => void;
}

export const useGlobalFilter = ({
  filters,
  onFilterChange,
  debounceMs = 300
}: UseGlobalFilterOptions): UseGlobalFilterReturn => {
  const [filterValues, setFilterValues] = useState<GlobalFilter>({});
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  // Debounced filter change handler
  const debouncedFilterChange = useCallback((newFilters: GlobalFilter) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    const timer = setTimeout(() => {
      onFilterChange?.(newFilters);
    }, debounceMs);

    setDebounceTimer(timer);
  }, [onFilterChange, debounceMs, debounceTimer]);

  // Update filter values and trigger change callback
  const updateFilterValues = useCallback((newFilters: GlobalFilter) => {
    setFilterValues(newFilters);
    debouncedFilterChange(newFilters);
  }, [debouncedFilterChange]);

  // Update a specific filter
  const updateFilter = useCallback((key: string, value: any) => {
    const newFilters = { ...filterValues };
    
    if (value === undefined || value === null || value === '' || 
        (Array.isArray(value) && value.length === 0)) {
      delete newFilters[key];
    } else {
      newFilters[key] = value;
    }
    
    updateFilterValues(newFilters);
  }, [filterValues, updateFilterValues]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    updateFilterValues({});
  }, [updateFilterValues]);

  // Clear a specific filter
  const clearFilter = useCallback((key: string) => {
    updateFilter(key, undefined);
  }, [updateFilter]);

  // Check if there are active filters
  const hasActiveFilters = Object.keys(filterValues).length > 0;

  // Count active filters
  const activeFilterCount = Object.keys(filterValues).length;

  // Convert filters to query parameters
  const getQueryParams = useCallback(() => {
    const params = new URLSearchParams();
    
    Object.entries(filterValues).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          if (value.length > 0) {
            params.set(key, value.join(','));
          }
        } else {
          params.set(key, String(value));
        }
      }
    });
    
    return params;
  }, [filterValues]);

  // Set filters from query parameters
  const setFromQueryParams = useCallback((params: URLSearchParams) => {
    const newFilters: GlobalFilter = {};
    
    params.forEach((value, key) => {
      // Find the filter configuration
      const filterConfig = filters.find(f => f.key === key);
      if (!filterConfig) return;
      
      // Handle different filter types
      switch (filterConfig.type) {
        case 'multiselect':
          newFilters[key] = value.split(',').filter(v => v !== '');
          break;
        case 'number':
          const numValue = Number(value);
          if (!isNaN(numValue)) {
            newFilters[key] = numValue;
          }
          break;
        case 'boolean':
          newFilters[key] = value === 'true';
          break;
        case 'daterange':
          const dates = value.split(',');
          if (dates.length === 2) {
            newFilters[key] = dates;
          }
          break;
        default:
          newFilters[key] = value;
      }
    });
    
    updateFilterValues(newFilters);
  }, [filters, updateFilterValues]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [debounceTimer]);

  return {
    filterValues,
    setFilterValues: updateFilterValues,
    updateFilter,
    clearFilters,
    clearFilter,
    hasActiveFilters,
    activeFilterCount,
    getQueryParams,
    setFromQueryParams
  };
};
