import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  ChevronDown, 
  ChevronRight, 
  Edit, 
  Mail, 
  Calendar,
  Activity,
  CheckCircle,
  XCircle,
  User,
  Building,
  Plus
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Customer, ActivityLog } from '../types';
import GlobalFilter from '../components/GlobalFilter';
import CustomerModal from '../components/CustomerModal';
import { useGlobalFilter } from '../hooks/useGlobalFilter';
import { CUSTOMER_FILTERS } from '../types/filter';

const Customers: React.FC = () => {
  const { state, fetchCustomers, createCustomer, updateCustomer, getCustomerActivityLogs, toggleRowExpansion } = useApp();
  const location = useLocation();
  const initializedRef = useRef(false);
  const [expandedCustomerData, setExpandedCustomerData] = useState<{
    [customerId: string]: {
      activityLogs: ActivityLog[];
      loading: boolean;
    }
  }>({});
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Use global filter hook
  const {
    filterValues,
    updateFilter,
    clearFilters,
    setFromQueryParams
  } = useGlobalFilter({
    filters: CUSTOMER_FILTERS,
    onFilterChange: (filters) => {
      // Convert filters to query parameters and fetch customers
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
      
      fetchCustomers(params);
    }
  });

  // Initialize filters from URL on mount (only once)
  useEffect(() => {
    if (!initializedRef.current) {
      const urlParams = new URLSearchParams(location.search);
      if (urlParams.toString()) {
        setFromQueryParams(urlParams);
        // Also make the API call immediately with the URL params
        fetchCustomers(urlParams);
      } else {
        fetchCustomers(); // Initial fetch without filters
      }
      initializedRef.current = true;
    }
  }, [location.search, setFromQueryParams, fetchCustomers]);

  const loadCustomerDetails = async (customerId: string) => {
    if (expandedCustomerData[customerId]) return;

    setExpandedCustomerData(prev => ({
      ...prev,
      [customerId]: { activityLogs: [], loading: true }
    }));

    try {
      const activityLogs = await getCustomerActivityLogs(customerId);
      setExpandedCustomerData(prev => ({
        ...prev,
        [customerId]: { activityLogs, loading: false }
      }));
    } catch (error) {
      setExpandedCustomerData(prev => ({
        ...prev,
        [customerId]: { activityLogs: [], loading: false }
      }));
    }
  };

  const toggleExpansion = (customerId: string) => {
    toggleRowExpansion('customers', customerId);
    if (!state.expandedRows.customers.has(customerId)) {
      loadCustomerDetails(customerId);
    }
  };

  // Modal handlers
  const handleCreateCustomer = () => {
    setModalMode('create');
    setSelectedCustomer(null);
    setIsModalOpen(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setModalMode('edit');
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedCustomer(null);
  };

  const handleModalSuccess = async (customer: Customer) => {
    try {
      if (modalMode === 'create') {
        await createCustomer(customer);
      } else {
        await updateCustomer(customer.id, customer);
      }
      // Refresh the customers list
      await fetchCustomers();
    } catch (error) {
      console.error('Error refreshing customer list:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
        switch (status) {
          case 'Active':
            return `${baseClasses} bg-success-100 text-success-800`;
          case 'Suspended':
            return `${baseClasses} bg-danger-100 text-danger-800`;
          case 'Pending':
            return `${baseClasses} bg-warning-100 text-warning-800`;
          default:
            return `${baseClasses} bg-secondary-100 text-secondary-800`;
        }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active':
        return <CheckCircle className="w-3 h-3 mr-1" />;
      case 'Suspended':
        return <XCircle className="w-3 h-3 mr-1" />;
      case 'Pending':
        return <Activity className="w-3 h-3 mr-1" />;
      default:
        return null;
    }
  };

  const getBillingStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
        switch (status) {
          case 'Billed':
            return `${baseClasses} bg-primary-100 text-primary-800`;
          case 'Unbilled':
        return `${baseClasses} bg-secondary-100 text-secondary-800`;
          default:
            return `${baseClasses} bg-secondary-100 text-secondary-800`;
        }
  };

  const getPaymentStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
        switch (status) {
          case 'Paid':
            return `${baseClasses} bg-success-100 text-success-800`;
          case 'Unpaid':
            return `${baseClasses} bg-danger-100 text-danger-800`;
      case 'Pending':
        return `${baseClasses} bg-warning-100 text-warning-800`;
          default:
            return `${baseClasses} bg-secondary-100 text-secondary-800`;
        }
  };

  const getConnectionStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
        switch (status) {
          case 'Connected':
            return `${baseClasses} bg-success-100 text-success-800`;
          case 'Lost':
        return `${baseClasses} bg-danger-100 text-danger-800`;
      case 'Disconnected':
            return `${baseClasses} bg-danger-100 text-danger-800`;
          case 'Under Warning':
            return `${baseClasses} bg-warning-100 text-warning-800`;
          default:
            return `${baseClasses} bg-secondary-100 text-secondary-800`;
    }
  };

  const ExpandedRow: React.FC<{ customer: Customer }> = ({ customer }) => {
    const customerData = expandedCustomerData[customer.id];
    const isExpanded = state.expandedRows.customers.has(customer.id);

    if (!isExpanded) return null;

    return (
      <tr className="bg-secondary-50">
        <td colSpan={7} className="px-6 py-4">
          {customerData?.loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Customer Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg p-4 border border-secondary-200">
                  <h4 className="font-semibold text-secondary-900 mb-3 flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-secondary-400" />
                      <span>{customer.email || 'No email'}</span>
                    </div>
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-2 text-secondary-400" />
                      <span>{customer.phone}</span>
                    </div>
                    <div className="flex items-center">
                      <Building className="w-4 h-4 mr-2 text-secondary-400" />
                      <span>{customer.address}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border border-secondary-200">
                  <h4 className="font-semibold text-secondary-900 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Account Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-secondary-500">Watch ID:</span>
                      <span className="ml-2 font-medium">{customer.watchId}</span>
                    </div>
                    <div>
                      <span className="text-secondary-500">Registration:</span>
                      <span className="ml-2">{new Date(customer.registrationDate).toLocaleDateString()}</span>
                    </div>
                    {customer.lastPaymentDate && (
                      <div>
                        <span className="text-secondary-500">Last Payment:</span>
                        <span className="ml-2">{new Date(customer.lastPaymentDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Activity Logs */}
              {customerData?.activityLogs && customerData.activityLogs.length > 0 && (
                <div className="bg-white rounded-lg border border-secondary-200">
                  <div className="p-4 border-b border-secondary-200">
                    <h4 className="font-semibold text-secondary-900 flex items-center">
                      <Activity className="w-4 h-4 mr-2" />
                      Recent Activity
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-secondary-200">
                      <thead className="bg-secondary-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                            Action
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                            Resource
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                            Details
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-secondary-200">
                        {customerData.activityLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                              {log.action}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                              {log.resource}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                              {log.details || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Customers</h1>
          <p className="text-secondary-600 mt-1">Manage customer accounts and billing information</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={handleCreateCustomer}
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Customer
          </button>
        </div>
      </div>

      {/* Global Filter Component */}
      <GlobalFilter
        filters={CUSTOMER_FILTERS}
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

      {/* Customers Table */}
      <div className="bg-white rounded-lg border border-secondary-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Watch ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Billing
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Connection
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {state.loading.customers ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                  </td>
                </tr>
              ) : state.customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-secondary-500">
                    No customers found
                  </td>
                </tr>
              ) : (
                state.customers.map((customer: Customer) => (
                  <React.Fragment key={customer.id}>
                    <tr className="hover:bg-secondary-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-secondary-900">{customer.name}</div>
                          <div className="text-sm text-secondary-500">{customer.phone}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                        {customer.watchId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getStatusBadge(customer.status)}>
                          {getStatusIcon(customer.status)}
                          {customer.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getBillingStatusBadge(customer.billingStatus)}>
                          {customer.billingStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getPaymentStatusBadge(customer.paymentStatus)}>
                          {customer.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getConnectionStatusBadge(customer.connectionStatus)}>
                          {customer.connectionStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => toggleExpansion(customer.id)}
                            className="text-primary-600 hover:text-primary-900 transition-colors"
                          >
                            {state.expandedRows.customers.has(customer.id) ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                          <button 
                            onClick={() => handleEditCustomer(customer)}
                            className="text-secondary-600 hover:text-secondary-900 transition-colors"
                            title="Edit customer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    <ExpandedRow customer={customer} />
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Modal */}
      <CustomerModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        customer={selectedCustomer}
        mode={modalMode}
      />
    </div>
  );
};

export default Customers;