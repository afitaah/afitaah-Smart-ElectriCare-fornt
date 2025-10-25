import React, { useState, useEffect } from 'react';
import { X, User, Phone, Mail, MapPin, Calendar, Shield, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Customer } from '../types';
import { customerApi } from '../utils/api';
import { useToastContext } from '../context/ToastContext';
import { 
  CustomerStatus, 
  ConnectionStatus, 
  BillingStatus, 
  PaymentStatus, 
  PrimarySecondaryStatus,
  getCustomerStatusLabel,
  getConnectionStatusLabel,
  getBillingStatusLabel,
  getPaymentStatusLabel,
  getPrimarySecondaryStatusLabel
} from '../utils/status';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (customer: Customer) => void;
  customer?: Customer | null; // null for create mode, Customer object for edit mode
  mode: 'create' | 'edit';
}

interface FormData {
  name: string;
  phone: string;
  watchId: string;
  address: string;
  email: string;
  status: number;
  prStatus: number;
  scStatus: number;
  billingStatus: number;
  paymentStatus: number;
  connectionStatus: number;
  registrationDate: string;
}

// API payload interface (imported from api.ts)
interface CustomerApiPayload {
  name: string;
  phone: string;
  watchId: string;
  address: string;
  email?: string;
  status: number;
  prStatus: number;
  scStatus: number;
  billingStatus: number;
  paymentStatus: number;
  connectionStatus: number;
  registrationDate: string;
}

interface FormErrors {
  [key: string]: string;
}

const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  customer,
  mode
}) => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    watchId: '',
    address: '',
    email: '',
    status: CustomerStatus.PENDING,
    prStatus: PrimarySecondaryStatus.INACTIVE,
    scStatus: PrimarySecondaryStatus.INACTIVE,
    billingStatus: BillingStatus.UNBILLED,
    paymentStatus: PaymentStatus.UNPAID,
    connectionStatus: ConnectionStatus.LOST,
    registrationDate: new Date().toISOString().split('T')[0],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showSuccess, showError, showWarning } = useToastContext();

  // Initialize form data when modal opens or customer changes
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && customer) {
        setFormData({
          name: customer.name || '',
          phone: customer.phone || '',
          watchId: customer.watchId || '',
          address: customer.address || '',
          email: customer.email || '',
          status: typeof customer.status === 'string' ? 
            Object.keys(CustomerStatus).find(key => 
              getCustomerStatusLabel(CustomerStatus[key as keyof typeof CustomerStatus]) === customer.status
            ) ? CustomerStatus[Object.keys(CustomerStatus).find(key => 
              getCustomerStatusLabel(CustomerStatus[key as keyof typeof CustomerStatus]) === customer.status
            ) as keyof typeof CustomerStatus] : CustomerStatus.PENDING : customer.status,
          prStatus: typeof customer.prStatus === 'string' ? 
            Object.keys(PrimarySecondaryStatus).find(key => 
              getPrimarySecondaryStatusLabel(PrimarySecondaryStatus[key as keyof typeof PrimarySecondaryStatus]) === customer.prStatus
            ) ? PrimarySecondaryStatus[Object.keys(PrimarySecondaryStatus).find(key => 
              getPrimarySecondaryStatusLabel(PrimarySecondaryStatus[key as keyof typeof PrimarySecondaryStatus]) === customer.prStatus
            ) as keyof typeof PrimarySecondaryStatus] : PrimarySecondaryStatus.INACTIVE : customer.prStatus,
          scStatus: typeof customer.scStatus === 'string' ? 
            Object.keys(PrimarySecondaryStatus).find(key => 
              getPrimarySecondaryStatusLabel(PrimarySecondaryStatus[key as keyof typeof PrimarySecondaryStatus]) === customer.scStatus
            ) ? PrimarySecondaryStatus[Object.keys(PrimarySecondaryStatus).find(key => 
              getPrimarySecondaryStatusLabel(PrimarySecondaryStatus[key as keyof typeof PrimarySecondaryStatus]) === customer.scStatus
            ) as keyof typeof PrimarySecondaryStatus] : PrimarySecondaryStatus.INACTIVE : customer.scStatus,
          billingStatus: typeof customer.billingStatus === 'string' ? 
            Object.keys(BillingStatus).find(key => 
              getBillingStatusLabel(BillingStatus[key as keyof typeof BillingStatus]) === customer.billingStatus
            ) ? BillingStatus[Object.keys(BillingStatus).find(key => 
              getBillingStatusLabel(BillingStatus[key as keyof typeof BillingStatus]) === customer.billingStatus
            ) as keyof typeof BillingStatus] : BillingStatus.UNBILLED : customer.billingStatus,
          paymentStatus: typeof customer.paymentStatus === 'string' ? 
            Object.keys(PaymentStatus).find(key => 
              getPaymentStatusLabel(PaymentStatus[key as keyof typeof PaymentStatus]) === customer.paymentStatus
            ) ? PaymentStatus[Object.keys(PaymentStatus).find(key => 
              getPaymentStatusLabel(PaymentStatus[key as keyof typeof PaymentStatus]) === customer.paymentStatus
            ) as keyof typeof PaymentStatus] : PaymentStatus.UNPAID : customer.paymentStatus,
          connectionStatus: typeof customer.connectionStatus === 'string' ? 
            Object.keys(ConnectionStatus).find(key => 
              getConnectionStatusLabel(ConnectionStatus[key as keyof typeof ConnectionStatus]) === customer.connectionStatus
            ) ? ConnectionStatus[Object.keys(ConnectionStatus).find(key => 
              getConnectionStatusLabel(ConnectionStatus[key as keyof typeof ConnectionStatus]) === customer.connectionStatus
            ) as keyof typeof ConnectionStatus] : ConnectionStatus.LOST : customer.connectionStatus,
          registrationDate: customer.registrationDate ? customer.registrationDate.split('T')[0] : new Date().toISOString().split('T')[0],
        });
      } else {
        // Reset form for create mode
        setFormData({
          name: '',
          phone: '',
          watchId: '',
          address: '',
          email: '',
          status: CustomerStatus.PENDING,
          prStatus: PrimarySecondaryStatus.INACTIVE,
          scStatus: PrimarySecondaryStatus.INACTIVE,
          billingStatus: BillingStatus.UNBILLED,
          paymentStatus: PaymentStatus.UNPAID,
          connectionStatus: ConnectionStatus.LOST,
          registrationDate: new Date().toISOString().split('T')[0],
        });
      }
      setErrors({});
    }
  }, [isOpen, customer, mode]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.watchId.trim()) {
      newErrors.watchId = 'Watch ID is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.registrationDate) {
      newErrors.registrationDate = 'Registration date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showWarning(
        'Validation Error',
        'Please check the form fields and correct any errors before submitting.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      let result: Customer;
      
      // Convert form data to API payload format
      const apiPayload: CustomerApiPayload = {
        name: formData.name,
        phone: formData.phone,
        watchId: formData.watchId,
        address: formData.address,
        email: formData.email,
        status: formData.status,
        prStatus: formData.prStatus,
        scStatus: formData.scStatus,
        billingStatus: formData.billingStatus,
        paymentStatus: formData.paymentStatus,
        connectionStatus: formData.connectionStatus,
        registrationDate: formData.registrationDate,
      };
      
      if (mode === 'create') {
        result = await customerApi.create(apiPayload);
        showSuccess(
          'Customer Created Successfully! 🎉',
          `${result.name} has been added to the system with ID: ${result.id}`,
          6000
        );
      } else {
        if (!customer?.id) {
          throw new Error('Customer ID is required for update');
        }
        result = await customerApi.update(customer.id, apiPayload);
        showSuccess(
          'Customer Updated Successfully! ✅',
          `${result.name}'s information has been updated successfully.`,
          5000
        );
      }

      onSuccess(result);
      onClose();
    } catch (error) {
      console.error('Error saving customer:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save customer';
      
      showError(
        mode === 'create' ? 'Failed to Create Customer' : 'Failed to Update Customer',
        errorMessage.includes('Network') 
          ? 'Unable to connect to the server. Please check your internet connection and try again.'
          : errorMessage.includes('validation') || errorMessage.includes('required')
          ? 'Please check all required fields and ensure the data is valid.'
          : errorMessage.includes('duplicate') || errorMessage.includes('unique')
          ? 'A customer with this information already exists. Please check the Watch ID or phone number.'
          : errorMessage,
        8000
      );
      
      setErrors({ submit: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-4xl bg-white rounded-lg shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-secondary-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-secondary-900">
                  {mode === 'create' ? 'Add New Customer' : 'Edit Customer'}
                </h2>
                <p className="text-sm text-secondary-600">
                  {mode === 'create' ? 'Create a new customer account' : 'Update customer information'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="p-2 text-secondary-400 hover:text-secondary-600 transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="bg-secondary-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-secondary-900 mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                        errors.name ? 'border-danger-300' : 'border-secondary-300'
                      }`}
                      placeholder="Enter customer name"
                      disabled={isSubmitting}
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-danger-600 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400" />
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.phone ? 'border-danger-300' : 'border-secondary-300'
                        }`}
                        placeholder="Enter phone number"
                        disabled={isSubmitting}
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1 text-sm text-danger-600 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400" />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.email ? 'border-danger-300' : 'border-secondary-300'
                        }`}
                        placeholder="Enter email address"
                        disabled={isSubmitting}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-danger-600 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Watch ID *
                    </label>
                    <input
                      type="text"
                      value={formData.watchId}
                      onChange={(e) => handleInputChange('watchId', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                        errors.watchId ? 'border-danger-300' : 'border-secondary-300'
                      }`}
                      placeholder="Enter watch ID"
                      disabled={isSubmitting}
                    />
                    {errors.watchId && (
                      <p className="mt-1 text-sm text-danger-600 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.watchId}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Address *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-secondary-400" />
                      <textarea
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        rows={3}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.address ? 'border-danger-300' : 'border-secondary-300'
                        }`}
                        placeholder="Enter customer address"
                        disabled={isSubmitting}
                      />
                    </div>
                    {errors.address && (
                      <p className="mt-1 text-sm text-danger-600 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.address}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Information */}
              <div className="bg-secondary-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-secondary-900 mb-4 flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Status Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Customer Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleInputChange('status', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={isSubmitting}
                    >
                      <option value={CustomerStatus.PENDING}>Pending</option>
                      <option value={CustomerStatus.ACTIVE}>Active</option>
                      <option value={CustomerStatus.SUSPENDED}>Suspended</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Billing Status
                    </label>
                    <select
                      value={formData.billingStatus}
                      onChange={(e) => handleInputChange('billingStatus', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={isSubmitting}
                    >
                      <option value={BillingStatus.UNBILLED}>Unbilled</option>
                      <option value={BillingStatus.BILLED}>Billed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Payment Status
                    </label>
                    <select
                      value={formData.paymentStatus}
                      onChange={(e) => handleInputChange('paymentStatus', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={isSubmitting}
                    >
                      <option value={PaymentStatus.UNPAID}>Unpaid</option>
                      <option value={PaymentStatus.PAID}>Paid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Connection Status
                    </label>
                    <select
                      value={formData.connectionStatus}
                      onChange={(e) => handleInputChange('connectionStatus', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={isSubmitting}
                    >
                      <option value={ConnectionStatus.CONNECTED}>Connected</option>
                      <option value={ConnectionStatus.LOST}>Lost</option>
                      <option value={ConnectionStatus.UNDER_WARNING}>Under Warning</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Primary Status
                    </label>
                    <select
                      value={formData.prStatus}
                      onChange={(e) => handleInputChange('prStatus', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={isSubmitting}
                    >
                      <option value={PrimarySecondaryStatus.INACTIVE}>Inactive</option>
                      <option value={PrimarySecondaryStatus.ACTIVE}>Active</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Secondary Status
                    </label>
                    <select
                      value={formData.scStatus}
                      onChange={(e) => handleInputChange('scStatus', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={isSubmitting}
                    >
                      <option value={PrimarySecondaryStatus.INACTIVE}>Inactive</option>
                      <option value={PrimarySecondaryStatus.ACTIVE}>Active</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Account Information */}
              <div className="bg-secondary-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-secondary-900 mb-4 flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Account Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Registration Date *
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-secondary-400" />
                      <input
                        type="date"
                        value={formData.registrationDate}
                        onChange={(e) => handleInputChange('registrationDate', e.target.value)}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.registrationDate ? 'border-danger-300' : 'border-secondary-300'
                        }`}
                        disabled={isSubmitting}
                      />
                    </div>
                    {errors.registrationDate && (
                      <p className="mt-1 text-sm text-danger-600 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.registrationDate}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Error */}
              {errors.submit && (
                <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <XCircle className="w-5 h-5 text-danger-600 mr-2" />
                    <p className="text-sm text-danger-600">{errors.submit}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end space-x-3 pt-6 border-t border-secondary-200 mt-6">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-secondary-700 bg-white border border-secondary-300 rounded-lg hover:bg-secondary-50 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors disabled:opacity-50 flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {mode === 'create' ? 'Creating...' : 'Updating...'}
                  </>
                ) : (
                  <>
                    {mode === 'create' ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Create Customer
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Update Customer
                      </>
                    )}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CustomerModal;
