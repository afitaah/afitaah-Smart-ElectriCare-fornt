import React, { useState, useEffect } from 'react';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { FilterConfig, GlobalFilter as GlobalFilterType } from '../types/filter';
import FilterInput from './FilterInput';

interface GlobalFilterProps {
  filters: FilterConfig[];
  values: GlobalFilterType;
  onChange: (filters: GlobalFilterType) => void;
  onClear: () => void;
  className?: string;
}

const GlobalFilter: React.FC<GlobalFilterProps> = ({
  filters,
  values,
  onChange,
  onClear,
  className = ''
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set());

  // Update active filters when values change
  useEffect(() => {
    const newActiveFilters = new Set<string>();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && 
          (!Array.isArray(value) || value.length > 0)) {
        newActiveFilters.add(key);
      }
    });
    setActiveFilters(newActiveFilters);
  }, [values]);

  const handleFilterChange = (key: string, value: any) => {
    const newValues = { ...values };
    
    if (value === undefined || value === null || value === '' || 
        (Array.isArray(value) && value.length === 0)) {
      delete newValues[key];
    } else {
      newValues[key] = value;
    }
    
    onChange(newValues);
  };

  const handleClear = () => {
    onClear();
    setShowFilters(false);
  };

  const hasActiveFilters = activeFilters.size > 0;

  return (
    <div className={`bg-white rounded-lg border border-secondary-200 p-6 ${className}`}>
      {/* Search and Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        {/* Search Input */}
        <div className="flex-1 max-w-md">
          {filters.find(f => f.key === 'search') && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-4 h-4" />
              <input
                type="text"
                placeholder={filters.find(f => f.key === 'search')?.placeholder || 'Search...'}
                value={values.search as string || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          )}
        </div>

        {/* Filter Controls */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center space-x-2 px-4 py-2 border rounded-lg transition-colors ${
              showFilters || hasActiveFilters
                ? 'border-primary-300 bg-primary-50 text-primary-700'
                : 'border-secondary-300 hover:bg-secondary-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="bg-primary-600 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                {activeFilters.size}
              </span>
            )}
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          {hasActiveFilters && (
            <button
              onClick={handleClear}
              className="px-4 py-2 text-sm text-secondary-600 hover:text-secondary-800 transition-colors"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Filter Options */}
      {showFilters && (
        <div className="mt-4 pt-4 border-t border-secondary-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filters
              .filter(filter => filter.key !== 'search') // Search is handled separately
              .map((filter) => (
                <div key={filter.key} className="space-y-1">
                  <label className="block text-sm font-medium text-secondary-700">
                    {filter.label}
                  </label>
                  <FilterInput
                    config={filter}
                    value={values[filter.key]}
                    onChange={(value) => handleFilterChange(filter.key, value)}
                  />
                </div>
              ))}
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="mt-4 pt-4 border-t border-secondary-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-secondary-700">Active filters:</span>
                {Array.from(activeFilters).map((key) => {
                  const filter = filters.find(f => f.key === key);
                  const value = values[key];
                  
                  if (!filter) return null;
                  
                  let displayValue = '';
                  if (Array.isArray(value)) {
                    displayValue = value.join(', ');
                  } else if (filter.type === 'select' && filter.options) {
                    const option = filter.options.find(opt => opt.value === value);
                    displayValue = option?.label || String(value);
                  } else {
                    displayValue = String(value);
                  }
                  
                  return (
                    <span
                      key={key}
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                    >
                      {filter.label}: {displayValue}
                      <button
                        onClick={() => handleFilterChange(key, undefined)}
                        className="ml-2 hover:text-primary-600 hover:bg-primary-200 rounded-full p-0.5 transition-colors"
                        title={`Remove ${filter.label} filter`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalFilter;
