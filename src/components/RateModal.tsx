import React, { useState, useEffect } from 'react';
import { X, DollarSign, Calendar, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { Rate } from '../types';
import { rateApi } from '../utils/api';
import { useToastContext } from '../context/ToastContext';

interface RateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (rate: Rate) => void;
  rate?: Rate | null; // null for create mode, Rate object for edit mode
  mode: 'create' | 'edit';
}

interface FormData {
  rateValue: string;
  description: string;
  effectiveDate: string;
  isActive: boolean;
}

interface FormErrors {
  [key: string]: string;
}

const RateModal: React.FC<RateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  rate,
  mode
}) => {
  const [formData, setFormData] = useState<FormData>({
    rateValue: '',
    description: '',
    effectiveDate: '',
    isActive: false
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showSuccess, showError, showWarning } = useToastContext();

  // Initialize form data when modal opens or rate changes
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && rate) {
        setFormData({
          rateValue: rate.rateValue.toString(),
          description: rate.description || '',
          effectiveDate: rate.effectiveDate ? rate.effectiveDate.split('T')[0] : '',
          isActive: rate.isActive
        });
      } else {
        // Reset form for create mode
        setFormData({
          rateValue: '',
          description: '',
          effectiveDate: new Date().toISOString().split('T')[0],
          isActive: false
        });
      }
      setErrors({});
    }
  }, [isOpen, rate, mode]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.rateValue.trim()) {
      newErrors.rateValue = 'Rate value is required';
    } else {
      const rateValue = parseFloat(formData.rateValue);
      if (isNaN(rateValue) || rateValue <= 0) {
        newErrors.rateValue = 'Rate value must be a positive number';
      } else if (rateValue > 1000) {
        newErrors.rateValue = 'Rate value seems too high. Please verify the amount.';
      }
    }

    if (!formData.effectiveDate) {
      newErrors.effectiveDate = 'Effective date is required';
    } else {
      const selectedDate = new Date(formData.effectiveDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // For create mode, don't allow past dates
      // For edit mode, allow past dates if it's the original date or if the rate is not active
      if (mode === 'create' && selectedDate < today) {
        newErrors.effectiveDate = 'Effective date cannot be in the past';
      } else if (mode === 'edit' && selectedDate < today) {
        // Allow past dates for existing rates, but warn if it's not the original date
        const originalDate = rate?.effectiveDate ? new Date(rate.effectiveDate.split('T')[0]) : null;
        if (!originalDate || selectedDate.getTime() !== originalDate.getTime()) {
          // Only show warning for active rates with changed past dates
          if (formData.isActive) {
            newErrors.effectiveDate = 'Warning: Setting an active rate with a past effective date may cause billing issues';
          }
        }
      }
    }

    if (formData.description && formData.description.length > 200) {
      newErrors.description = 'Description must be less than 200 characters';
    }

    setErrors(newErrors);
    
    // Check if there are any blocking errors (not warnings)
    const hasBlockingErrors = Object.values(newErrors).some(error => 
      error && !error.toLowerCase().includes('warning')
    );
    
    return !hasBlockingErrors;
  };

  const handleInputChange = (field: keyof FormData, value: string | boolean) => {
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
      let result: Rate;
      
      // Convert form data to API payload format
      const apiPayload = {
        rateValue: parseFloat(formData.rateValue),
        description: formData.description.trim() || undefined,
        effectiveDate: formData.effectiveDate,
        isActive: formData.isActive,
      };
      
      if (mode === 'create') {
        result = await rateApi.create(apiPayload);
        showSuccess(
          'Rate Created Successfully! 🎉',
          `New rate of $${result.rateValue.toFixed(2)} per kWh has been added to the system with ID: ${result.id}`,
          6000
        );
      } else {
        if (!rate?.id) {
          throw new Error('Rate ID is required for update');
        }
        result = await rateApi.update(rate.id, apiPayload);
        showSuccess(
          'Rate Updated Successfully! ✅',
          `Rate information has been updated successfully. New rate: $${result.rateValue.toFixed(2)} per kWh`,
          5000
        );
      }

      onSuccess(result);
      onClose();
    } catch (error) {
      console.error('Error saving rate:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save rate';
      
      showError(
        mode === 'create' ? 'Failed to Create Rate' : 'Failed to Update Rate',
        errorMessage.includes('Network') 
          ? 'Unable to connect to the server. Please check your internet connection and try again.'
          : errorMessage.includes('validation') || errorMessage.includes('required')
          ? 'Please check all required fields and ensure the data is valid.'
          : errorMessage.includes('duplicate') || errorMessage.includes('unique')
          ? 'A rate with this information already exists. Please check the rate value and effective date.'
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
        <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-secondary-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-secondary-900">
                  {mode === 'create' ? 'Add New Rate' : 'Edit Rate'}
                </h2>
                <p className="text-sm text-secondary-600">
                  {mode === 'create' ? 'Create a new electricity rate' : 'Update rate information'}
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
              {/* Rate Information */}
              <div className="bg-secondary-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-secondary-900 mb-4 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Rate Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Rate Value ($ per kWh) *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-secondary-500 text-sm">$</span>
                      </div>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="1000"
                        value={formData.rateValue}
                        onChange={(e) => handleInputChange('rateValue', e.target.value)}
                        className={`w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.rateValue ? 'border-danger-300' : 'border-secondary-300'
                        }`}
                        placeholder="0.00"
                        disabled={isSubmitting}
                      />
                    </div>
                    {errors.rateValue && (
                      <p className="mt-1 text-sm text-danger-600 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.rateValue}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Effective Date *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Calendar className="w-4 h-4 text-secondary-400" />
                      </div>
                      <input
                        type="date"
                        value={formData.effectiveDate}
                        onChange={(e) => handleInputChange('effectiveDate', e.target.value)}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.effectiveDate 
                            ? errors.effectiveDate.toLowerCase().includes('warning')
                              ? 'border-warning-300'
                              : 'border-danger-300'
                            : 'border-secondary-300'
                        }`}
                        disabled={isSubmitting}
                      />
                    </div>
                    {errors.effectiveDate && (
                      <p className={`mt-1 text-sm flex items-center ${
                        errors.effectiveDate.toLowerCase().includes('warning') 
                          ? 'text-warning-600' 
                          : 'text-danger-600'
                      }`}>
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.effectiveDate}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-secondary-700 mb-1">
                    Description
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FileText className="w-4 h-4 text-secondary-400" />
                    </div>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                        errors.description ? 'border-danger-300' : 'border-secondary-300'
                      }`}
                      placeholder="e.g., Standard electricity rate for residential customers"
                      maxLength={200}
                      disabled={isSubmitting}
                    />
                  </div>
                  {errors.description && (
                    <p className="mt-1 text-sm text-danger-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.description}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-secondary-500">
                    {formData.description.length}/200 characters
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={formData.isActive}
                      onChange={(e) => handleInputChange('isActive', e.target.checked)}
                      className="w-4 h-4 text-primary-600 border-secondary-300 rounded focus:ring-primary-500"
                      disabled={isSubmitting}
                    />
                    <label htmlFor="isActive" className="text-sm font-medium text-secondary-700">
                      Set as active rate
                    </label>
                  </div>
                  <p className="mt-1 text-xs text-secondary-500">
                    Only one rate can be active at a time. Setting this as active will deactivate other rates.
                  </p>
                </div>
              </div>

              {/* Submit Error */}
              {errors.submit && (
                <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <AlertCircle className="w-5 h-5 text-danger-600 mr-2" />
                    <p className="text-sm text-danger-700">{errors.submit}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-secondary-200">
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
                        Create Rate
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Update Rate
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

export default RateModal;
