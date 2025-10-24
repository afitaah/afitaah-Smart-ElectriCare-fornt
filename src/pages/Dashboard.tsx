import React, { useEffect } from 'react';
import { 
  Users, 
  FileText, 
  DollarSign, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Dashboard: React.FC = () => {
  const { state, fetchDashboardStats, fetchNotifications } = useApp();

  useEffect(() => {
    fetchDashboardStats();
    fetchNotifications();
  }, [fetchDashboardStats, fetchNotifications]);

  const stats = state.dashboardStats;

  // Mock chart data
  const monthlyData = [
    { month: 'Jan', customers: 120, revenue: 24000 },
    { month: 'Feb', customers: 135, revenue: 27000 },
    { month: 'Mar', customers: 150, revenue: 30000 },
    { month: 'Apr', customers: 145, revenue: 29000 },
    { month: 'May', customers: 160, revenue: 32000 },
    { month: 'Jun', customers: 175, revenue: 35000 },
    { month: 'Jul', customers: 180, revenue: 36000 },
    { month: 'Aug', customers: 190, revenue: 38000 },
    { month: 'Sep', customers: 185, revenue: 37000 },
    { month: 'Oct', customers: 200, revenue: 40000 },
  ];

  const paymentStatusData = [
    { name: 'Paid', value: stats?.totalPaid || 0, color: '#22c55e' },
    { name: 'Unpaid', value: stats?.totalUnpaid || 0, color: '#ef4444' },
  ];

  const StatCard: React.FC<{
    title: string;
    value: number;
    icon: React.ReactNode;
    change?: number;
    changeType?: 'increase' | 'decrease';
    color?: string;
  }> = ({ title, value, icon, change, changeType, color = 'primary' }) => (
    <div className="bg-white rounded-lg border border-secondary-200 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-secondary-600">{title}</p>
          <p className="text-2xl font-bold text-secondary-900 mt-1">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center mt-2 text-sm ${
              changeType === 'increase' ? 'text-success-600' : 'text-danger-600'
            }`}>
              {changeType === 'increase' ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              <span>{Math.abs(change)}% from last month</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${
          color === 'primary' ? 'bg-primary-100 text-primary-600' :
          color === 'success' ? 'bg-success-100 text-success-600' :
          color === 'warning' ? 'bg-warning-100 text-warning-600' :
          color === 'danger' ? 'bg-danger-100 text-danger-600' :
          'bg-secondary-100 text-secondary-600'
        }`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const ActivityItem: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    time: string;
    type: 'success' | 'warning' | 'danger' | 'info';
  }> = ({ icon, title, description, time, type }) => (
    <div className="flex items-start space-x-3 p-4 hover:bg-secondary-50 rounded-lg transition-colors">
      <div className={`p-2 rounded-lg ${
        type === 'success' ? 'bg-success-100 text-success-600' :
        type === 'warning' ? 'bg-warning-100 text-warning-600' :
        type === 'danger' ? 'bg-danger-100 text-danger-600' :
        'bg-primary-100 text-primary-600'
      }`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-secondary-900">{title}</p>
        <p className="text-sm text-secondary-600 mt-1">{description}</p>
        <p className="text-xs text-secondary-400 mt-1">{time}</p>
      </div>
    </div>
  );

  if (state.loading.dashboard) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Dashboard</h1>
        <p className="text-secondary-600 mt-1">Overview of your Smart ElectriCare System</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Customers"
          value={stats?.totalCustomers || 0}
          icon={<Users className="w-6 h-6" />}
          change={12}
          changeType="increase"
          color="primary"
        />
        <StatCard
          title="Active Customers"
          value={stats?.activeCustomers || 0}
          icon={<CheckCircle className="w-6 h-6" />}
          change={8}
          changeType="increase"
          color="success"
        />
        <StatCard
          title="Suspended Customers"
          value={stats?.suspendedCustomers || 0}
          icon={<XCircle className="w-6 h-6" />}
          change={-2}
          changeType="decrease"
          color="danger"
        />
        <StatCard
          title="Lost Connections"
          value={stats?.lostConnections || 0}
          icon={<AlertTriangle className="w-6 h-6" />}
          change={-5}
          changeType="decrease"
          color="warning"
        />
      </div>

      {/* Billing Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Billed"
          value={stats?.totalBilled || 0}
          icon={<FileText className="w-6 h-6" />}
          color="primary"
        />
        <StatCard
          title="Unbilled"
          value={stats?.totalUnbilled || 0}
          icon={<Clock className="w-6 h-6" />}
          color="warning"
        />
        <StatCard
          title="Paid"
          value={stats?.totalPaid || 0}
          icon={<DollarSign className="w-6 h-6" />}
          color="success"
        />
        <StatCard
          title="Unpaid"
          value={stats?.totalUnpaid || 0}
          icon={<XCircle className="w-6 h-6" />}
          color="danger"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Growth Chart */}
        <div className="bg-white rounded-lg border border-secondary-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Customer Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="customers" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Status Chart */}
        <div className="bg-white rounded-lg border border-secondary-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">Payment Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={paymentStatusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Payments */}
        <div className="bg-white rounded-lg border border-secondary-200 shadow-sm">
          <div className="p-6 border-b border-secondary-200">
            <h3 className="text-lg font-semibold text-secondary-900">Recent Payments</h3>
          </div>
          <div className="divide-y divide-secondary-200">
            {stats?.recentPayments.slice(0, 5).map((payment) => (
              <ActivityItem
                key={payment.id}
                icon={<DollarSign className="w-4 h-4" />}
                title={`Payment from ${payment.customer?.name || 'Unknown Customer'}`}
                description={`$${(payment.amount || 0).toFixed(2)} via ${payment.paymentMethod}`}
                time={new Date(payment.paymentDate).toLocaleString()}
                type="success"
              />
            ))}
          </div>
        </div>

        {/* Recent Bills */}
        <div className="bg-white rounded-lg border border-secondary-200 shadow-sm">
          <div className="p-6 border-b border-secondary-200">
            <h3 className="text-lg font-semibold text-secondary-900">Recent Bills</h3>
          </div>
          <div className="divide-y divide-secondary-200">
            {stats?.recentBills.slice(0, 5).map((bill) => (
              <ActivityItem
                key={bill.id}
                icon={<FileText className="w-4 h-4" />}
                title={`Bill for ${bill.customer?.name || 'Unknown Customer'}`}
                description={`$${(bill.amount || 0).toFixed(2)} - ${bill.billingPeriod}`}
                time={new Date(bill.createdAt).toLocaleString()}
                type={bill.status === 'Paid' ? 'success' : bill.status === 'Overdue' ? 'danger' : 'warning'}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Alerts */}
      {stats?.alerts && stats.alerts.length > 0 && (
        <div className="bg-white rounded-lg border border-secondary-200 shadow-sm">
          <div className="p-6 border-b border-secondary-200">
            <h3 className="text-lg font-semibold text-secondary-900">Active Alerts</h3>
          </div>
          <div className="divide-y divide-secondary-200">
            {stats.alerts.slice(0, 3).map((alert) => (
              <ActivityItem
                key={alert.id}
                icon={
                  alert.type === 'danger' ? <AlertTriangle className="w-4 h-4" /> :
                  alert.type === 'warning' ? <AlertTriangle className="w-4 h-4" /> :
                  alert.type === 'success' ? <CheckCircle className="w-4 h-4" /> :
                  <Activity className="w-4 h-4" />
                }
                title={alert.title}
                description={alert.message}
                time={new Date(alert.timestamp).toLocaleString()}
                type={alert.type as 'success' | 'warning' | 'danger' | 'info'}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
