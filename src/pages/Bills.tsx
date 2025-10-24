import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  FileText, 
  DollarSign, 
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Edit
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import GlobalFilter from '../components/GlobalFilter';
import { useGlobalFilter } from '../hooks/useGlobalFilter';
import { BILL_FILTERS } from '../types/filter';

const Bills: React.FC = () => {
  const { state, fetchBills } = useApp();
  const location = useLocation();
  const initializedRef = useRef(false);

  // Use global filter hook
  const {
    filterValues,
    updateFilter,
    clearFilters,
    setFromQueryParams
  } = useGlobalFilter({
    filters: BILL_FILTERS,
    onFilterChange: (filters) => {
      // Convert filters to query parameters and fetch bills
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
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
      
      fetchBills(params);
    }
  });

  // Initialize filters from URL on mount (only once)
  useEffect(() => {
    if (!initializedRef.current) {
      const urlParams = new URLSearchParams(location.search);
      if (urlParams.toString()) {
        setFromQueryParams(urlParams);
        // Also make the API call immediately with the URL params
        fetchBills(urlParams);
      } else {
        fetchBills(); // Initial fetch without filters
      }
      initializedRef.current = true;
    }
  }, [location.search, setFromQueryParams, fetchBills]);

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    switch (status) {
      case 'Paid':
        return `${baseClasses} bg-success-100 text-success-800`;
      case 'Unpaid':
        return `${baseClasses} bg-warning-100 text-warning-800`;
      case 'Overdue':
        return `${baseClasses} bg-danger-100 text-danger-800`;
      default:
        return `${baseClasses} bg-secondary-100 text-secondary-800`;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Paid':
        return <CheckCircle className="w-3 h-3 mr-1" />;
      case 'Unpaid':
        return <Clock className="w-3 h-3 mr-1" />;
      case 'Overdue':
        return <XCircle className="w-3 h-3 mr-1" />;
      default:
        return null;
    }
  };

  const totalAmount = state.bills.reduce((sum, bill) => sum + (bill.amount || 0), 0);
  const unpaidAmount = state.bills.filter(bill => bill.status !== 'Paid').reduce((sum, bill) => sum + (bill.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Bills</h1>
        <p className="text-secondary-600 mt-1">Manage customer billing and payment tracking</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-secondary-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Total Bills</p>
              <p className="text-2xl font-bold text-secondary-900">{state.bills.length}</p>
            </div>
            <div className="p-3 rounded-lg bg-primary-100 text-primary-600">
              <FileText className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-secondary-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Total Amount</p>
              <p className="text-2xl font-bold text-secondary-900">${totalAmount.toFixed(2)}</p>
            </div>
            <div className="p-3 rounded-lg bg-success-100 text-success-600">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-secondary-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">Unpaid Amount</p>
              <p className="text-2xl font-bold text-danger-600">${unpaidAmount.toFixed(2)}</p>
            </div>
            <div className="p-3 rounded-lg bg-danger-100 text-danger-600">
              <XCircle className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Global Filter Component */}
      <GlobalFilter
        filters={BILL_FILTERS}
        values={filterValues}
        onChange={(filters) => {
          // Get all current filter keys
          const currentKeys = Object.keys(filterValues);
          const newKeys = Object.keys(filters);
          
          // Update or add new filters
          newKeys.forEach(key => {
            updateFilter(key, filters[key]);
          });
          
          // Remove filters that are no longer present
          currentKeys.forEach(key => {
            if (!newKeys.includes(key)) {
              updateFilter(key, undefined);
            }
          });
        }}
        onClear={clearFilters}
      />

      {/* Bills Table */}
      <div className="bg-white rounded-lg border border-secondary-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Bill ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Usage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {state.loading.bills ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                  </td>
                </tr>
              ) : state.bills.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-secondary-500">
                    No bills found
                  </td>
                </tr>
              ) : (
                state.bills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-secondary-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-secondary-900">
                      {bill.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                      {bill.customer?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                      {bill.billingPeriod}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                      <div className="flex flex-col">
                        <span className="font-medium">{bill.rate?.rateValue}/kWh</span>
                        <span className="text-xs text-secondary-500">{bill.rate?.description || 'Standard Rate'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                      <div className="flex flex-col">
                        <span className="font-medium">{bill.usageKwh} kWh</span>
                        <span className="text-xs text-secondary-500">Consumption</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                      ${(bill.amount || 0)?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                      {new Date(bill.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={getStatusBadge(bill.status)}>
                        {getStatusIcon(bill.status)}
                        {bill.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button className="text-primary-600 hover:text-primary-900 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-secondary-600 hover:text-secondary-900 transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Bills;
