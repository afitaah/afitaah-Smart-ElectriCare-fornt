import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronRight, 
  Eye, 
  Edit, 
  Mail, 
  Calendar,
  Shield,
  Activity,
  CheckCircle,
  XCircle,
  User,
  Building
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserWithoutPassword as UserType, UserFilter, Permission, ActivityLog } from '../types';

const Users: React.FC = () => {
  const { state, fetchUsers, getUserActivityLogs, toggleRowExpansion } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<UserFilter>({});
  const [showFilters, setShowFilters] = useState(false);
  const [expandedUserData, setExpandedUserData] = useState<{
    [userId: string]: {
      activityLogs: ActivityLog[];
      loading: boolean;
    }
  }>({});

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    const filter: UserFilter = {
      search: searchQuery || undefined,
      ...filters
    };
    fetchUsers(filter);
  }, [searchQuery, filters, fetchUsers]);

  const handleFilterChange = (key: keyof UserFilter, value: string | boolean) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
  };

  const loadUserDetails = async (userId: string) => {
    if (expandedUserData[userId]) return;

    setExpandedUserData(prev => ({
      ...prev,
      [userId]: { activityLogs: [], loading: true }
    }));

    try {
      const activityLogs = await getUserActivityLogs(userId);
      setExpandedUserData(prev => ({
        ...prev,
        [userId]: { activityLogs, loading: false }
      }));
    } catch (error) {
      setExpandedUserData(prev => ({
        ...prev,
        [userId]: { activityLogs: [], loading: false }
      }));
    }
  };

  const toggleExpansion = (userId: string) => {
    toggleRowExpansion('users', userId);
    if (!state.expandedRows.users.has(userId)) {
      loadUserDetails(userId);
    }
  };

  const getRoleBadge = (role: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    switch (role) {
      case 'Admin':
        return `${baseClasses} bg-danger-100 text-danger-800`;
      case 'Manager':
        return `${baseClasses} bg-warning-100 text-warning-800`;
      case 'Operator':
        return `${baseClasses} bg-primary-100 text-primary-800`;
      case 'Viewer':
        return `${baseClasses} bg-secondary-100 text-secondary-800`;
      default:
        return `${baseClasses} bg-secondary-100 text-secondary-800`;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Admin':
        return <Shield className="w-3 h-3 mr-1" />;
      case 'Manager':
        return <User className="w-3 h-3 mr-1" />;
      case 'Operator':
        return <Activity className="w-3 h-3 mr-1" />;
      case 'Viewer':
        return <Eye className="w-3 h-3 mr-1" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (isActive: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    if (isActive === 'Active') {
      return `${baseClasses} bg-success-100 text-success-800`;
    } else {
      return `${baseClasses} bg-danger-100 text-danger-800`;
    }
  };

  const getStatusIcon = (isActive: string) => {
    if (isActive === 'Active') {
      return <CheckCircle className="w-3 h-3 mr-1" />;
    } else {
      return <XCircle className="w-3 h-3 mr-1" />;
    }
  };

  const getPermissionBadge = (permission: Permission) => {
    const baseClasses = "inline-flex items-center px-2 py-1 rounded text-xs font-medium";
    
    if (permission.granted) {
      return `${baseClasses} bg-success-100 text-success-800`;
    } else {
      return `${baseClasses} bg-secondary-100 text-secondary-600`;
    }
  };

  const ExpandedRow: React.FC<{ user: UserType }> = ({ user }) => {
    const userData = expandedUserData[user.id];
    const isExpanded = state.expandedRows.users.has(user.id);

    if (!isExpanded) return null;

    return (
      <tr className="bg-secondary-50">
        <td colSpan={6} className="px-6 py-4">
          {userData?.loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* User Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg p-4 border border-secondary-200">
                  <h4 className="font-semibold text-secondary-900 mb-3 flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-secondary-400" />
                      <span>{user.email}</span>
                    </div>
                    {user.department && (
                      <div className="flex items-center">
                        <Building className="w-4 h-4 mr-2 text-secondary-400" />
                        <span>{user.department}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border border-secondary-200">
                  <h4 className="font-semibold text-secondary-900 mb-3 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Account Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-secondary-500">Created:</span>
                      <span className="ml-2">{new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                    {user.lastLogin && (
                      <div>
                        <span className="text-secondary-500">Last Login:</span>
                        <span className="ml-2">{new Date(user.lastLogin).toLocaleString()}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-secondary-500">Status:</span>
                      <span className="ml-2">
                        <span className={getStatusBadge(user.isActive)}>
                          {getStatusIcon(user.isActive)}
                          {user.isActive}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border border-secondary-200">
                  <h4 className="font-semibold text-secondary-900 mb-3 flex items-center">
                    <Shield className="w-4 h-4 mr-2" />
                    Role Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-secondary-500">Role:</span>
                      <span className="ml-2">
                        <span className={getRoleBadge(user.role)}>
                          {getRoleIcon(user.role)}
                          {user.role}
                        </span>
                      </span>
                    </div>
                    <div>
                      <span className="text-secondary-500">Permissions:</span>
                      <span className="ml-2">{user.permissions.filter(p => p.granted).length} granted</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Permissions */}
              <div className="bg-white rounded-lg border border-secondary-200">
                <div className="p-4 border-b border-secondary-200">
                  <h4 className="font-semibold text-secondary-900 flex items-center">
                    <Shield className="w-4 h-4 mr-2" />
                    Permissions
                  </h4>
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {user.permissions.map((permission) => (
                      <div key={permission.id} className="flex items-center justify-between p-3 border border-secondary-200 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-secondary-900">{permission.name}</p>
                          <p className="text-xs text-secondary-500">{permission.resource} - {permission.action}</p>
                        </div>
                        <span className={getPermissionBadge(permission)}>
                          {permission.granted ? 'Granted' : 'Denied'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Activity Logs */}
              {userData?.activityLogs && userData.activityLogs.length > 0 && (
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
                          <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                            IP Address
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-secondary-200">
                        {userData.activityLogs.map((log) => (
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
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                              {log.ipAddress || '-'}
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
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Users</h1>
        <p className="text-secondary-600 mt-1">Manage user accounts, roles, and permissions</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-secondary-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 rounded-lg hover:bg-secondary-50 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>

            {(Object.keys(filters).length > 0 || searchQuery) && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm text-secondary-600 hover:text-secondary-800 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-secondary-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Role</label>
                <select
                  value={filters.role || ''}
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">All Roles</option>
                  <option value="Admin">Admin</option>
                  <option value="Manager">Manager</option>
                  <option value="Operator">Operator</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Status</label>
                <select
                  value={filters.isActive === undefined ? '' : filters.isActive.toString()}
                  onChange={(e) => handleFilterChange('isActive', e.target.value === 'true')}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">All Statuses</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-secondary-200 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Last Login
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {state.loading.users ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                  </td>
                </tr>
              ) : state.users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-secondary-500">
                    No users found
                  </td>
                </tr>
              ) : (
                state.users.map((user: UserType) => (
                  <React.Fragment key={user.id}>
                    <tr className="hover:bg-secondary-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-secondary-900">{user.username}</div>
                          <div className="text-sm text-secondary-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getRoleBadge(user.role)}>
                          {getRoleIcon(user.role)}
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                        {user.department || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getStatusBadge(user.isActive)}>
                          {getStatusIcon(user.isActive)}
                          {user.isActive}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => toggleExpansion(user.id)}
                            className="text-primary-600 hover:text-primary-900 transition-colors"
                          >
                            {state.expandedRows.users.has(user.id) ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                          <button className="text-secondary-600 hover:text-secondary-900 transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="text-secondary-600 hover:text-secondary-900 transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    <ExpandedRow user={user} />
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Users;
