import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  DollarSign,
  Calendar,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { rateApi } from '../utils/api';
import { Rate } from '../types';
import RateModal from '../components/RateModal';
import { useToastContext } from '../context/ToastContext';

const Rates: React.FC = () => {
  const [rates, setRates] = useState<Rate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedRate, setSelectedRate] = useState<Rate | null>(null);
  
  const { showSuccess, showError } = useToastContext();

  const fetchRates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await rateApi.getAll();
      setRates(data);
    } catch (err) {
      const errorMessage = 'Failed to fetch rates';
      setError(errorMessage);
      showError('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const handleCreateRate = () => {
    setModalMode('create');
    setSelectedRate(null);
    setIsModalOpen(true);
  };

  const handleEditRate = (rate: Rate) => {
    setModalMode('edit');
    setSelectedRate(rate);
    setIsModalOpen(true);
  };

  const handleDeleteRate = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this rate?')) {
      try {
        await rateApi.delete(id);
        await fetchRates();
        showSuccess('Rate Deleted', 'Rate has been deleted successfully');
      } catch (err) {
        const errorMessage = 'Failed to delete rate';
        setError(errorMessage);
        showError('Error', errorMessage);
      }
    }
  };

  const handleModalSuccess = (rate: Rate) => {
    fetchRates();
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedRate(null);
  };

  const filteredRates = rates.filter(rate =>
    rate.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rate.rateValue.toString().includes(searchQuery)
  );

  const activeRate = rates.find(rate => rate.isActive);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Electricity Rates</h1>
          <p className="text-secondary-600 mt-1">Manage electricity rates per kWh</p>
        </div>
        <button
          onClick={handleCreateRate}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Rate</span>
        </button>
      </div>

      {/* Active Rate Card */}
      {activeRate && (
        <div className="bg-success-50 border border-success-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-6 h-6 text-success-600" />
            <div>
              <h3 className="font-semibold text-success-900">Active Rate</h3>
              <p className="text-success-700">
                ${activeRate.rateValue.toFixed(2)} per kWh - {activeRate.description}
              </p>
              <p className="text-sm text-success-600">
                Effective from: {new Date(activeRate.effectiveDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-lg border border-secondary-200 p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search rates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
      </div>


      {/* Error Message */}
      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Rates Table */}
      <div className="bg-white rounded-lg border border-secondary-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Rate Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Effective Date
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
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredRates.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-secondary-500">
                    No rates found
                  </td>
                </tr>
              ) : (
                filteredRates.map((rate) => (
                  <tr key={rate.id} className="hover:bg-secondary-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 text-secondary-400 mr-2" />
                        <span className="text-sm font-medium text-secondary-900">
                          ${rate.rateValue.toFixed(2)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                      {rate.description || 'No description'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 text-secondary-400 mr-2" />
                        {new Date(rate.effectiveDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        rate.isActive 
                          ? 'bg-success-100 text-success-800' 
                          : 'bg-secondary-100 text-secondary-800'
                      }`}>
                        {rate.isActive ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Active
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 mr-1" />
                            Inactive
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditRate(rate)}
                          className="text-primary-600 hover:text-primary-900 transition-colors"
                          title="Edit rate"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRate(rate.id)}
                          className="text-danger-600 hover:text-danger-900 transition-colors disabled:opacity-50"
                          disabled={rate.isActive}
                          title={rate.isActive ? "Cannot delete active rate" : "Delete rate"}
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Rate Modal */}
      <RateModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        rate={selectedRate}
        mode={modalMode}
      />
    </div>
  );
};

export default Rates;
