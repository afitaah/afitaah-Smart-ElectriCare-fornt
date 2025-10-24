import React, { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import { FilterConfig } from '../types/filter';

interface FilterInputProps {
  config: FilterConfig;
  value: any;
  onChange: (value: any) => void;
}

const FilterInput: React.FC<FilterInputProps> = ({ config, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleChange = (newValue: any) => {
    onChange(newValue);
    if (config.type !== 'multiselect') {
      setIsOpen(false);
    }
  };

  const renderTextInput = () => (
    <input
      type="text"
      placeholder={config.placeholder}
      value={value || ''}
      onChange={(e) => handleChange(e.target.value)}
      className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
    />
  );

  const renderNumberInput = () => (
    <input
      type="number"
      placeholder={config.placeholder}
      value={value || ''}
      onChange={(e) => handleChange(e.target.value ? Number(e.target.value) : undefined)}
      min={config.validation?.min}
      max={config.validation?.max}
      className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
    />
  );

  const renderSelectInput = () => (
    <div className="relative">
      <select
        value={value || ''}
        onChange={(e) => handleChange(e.target.value || undefined)}
        className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 appearance-none"
      >
        <option value="">All {config.label}</option>
        {config.options?.map((option) => (
          <option key={String(option.value)} value={String(option.value)} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400 pointer-events-none" />
    </div>
  );

  const renderMultiSelectInput = () => {
    const selectedValues = Array.isArray(value) ? value : [];
    
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-left flex items-center justify-between"
        >
          <span className={selectedValues.length === 0 ? 'text-secondary-500' : ''}>
            {selectedValues.length === 0 
              ? `All ${config.label}` 
              : `${selectedValues.length} selected`
            }
          </span>
          <ChevronDown className={`w-4 h-4 text-secondary-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        
        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-secondary-300 rounded-lg shadow-lg max-h-60 overflow-auto">
            {config.options?.map((option) => {
              const isSelected = selectedValues.includes(option.value);
              return (
                <label
                  key={String(option.value)}
                  className="flex items-center px-3 py-2 hover:bg-secondary-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      if (e.target.checked) {
                        handleChange([...selectedValues, option.value]);
                      } else {
                        handleChange(selectedValues.filter(v => v !== option.value));
                      }
                    }}
                    className="w-4 h-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
                    disabled={option.disabled}
                  />
                  <span className={`ml-2 text-sm ${option.disabled ? 'text-secondary-400' : ''}`}>
                    {option.label}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderDateInput = () => (
    <div className="relative">
      <input
        type="date"
        value={value || ''}
        onChange={(e) => handleChange(e.target.value || undefined)}
        className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
      />
      <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400 pointer-events-none" />
    </div>
  );

  const renderDateRangeInput = () => {
    const dates = Array.isArray(value) ? value : ['', ''];
    
    return (
      <div className="space-y-2">
        <div className="relative">
          <input
            type="date"
            placeholder="Start date"
            value={dates[0] || ''}
            onChange={(e) => handleChange([e.target.value, dates[1]])}
            className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400 pointer-events-none" />
        </div>
        <div className="relative">
          <input
            type="date"
            placeholder="End date"
            value={dates[1] || ''}
            onChange={(e) => handleChange([dates[0], e.target.value])}
            className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400 pointer-events-none" />
        </div>
      </div>
    );
  };

  const renderBooleanInput = () => (
    <div className="relative">
      <select
        value={value === undefined ? '' : String(value)}
        onChange={(e) => {
          if (e.target.value === '') {
            handleChange(undefined);
          } else {
            handleChange(e.target.value === 'true');
          }
        }}
        className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 appearance-none"
      >
        <option value="">All {config.label}</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400 pointer-events-none" />
    </div>
  );

  switch (config.type) {
    case 'text':
      return renderTextInput();
    case 'number':
      return renderNumberInput();
    case 'select':
      return renderSelectInput();
    case 'multiselect':
      return renderMultiSelectInput();
    case 'date':
      return renderDateInput();
    case 'daterange':
      return renderDateRangeInput();
    case 'boolean':
      return renderBooleanInput();
    default:
      return renderTextInput();
  }
};

export default FilterInput;