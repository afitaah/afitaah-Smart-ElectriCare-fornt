import { 
  Customer, 
  Bill, 
  Payment, 
  User, 
  UserWithoutPassword,
  Notification, 
  DashboardStats,
  CustomerFilter,
  UserFilter,
  ConnectionLog,
  ActivityLog,
  Rate,
  LoginRequest,
  AuthResponse,
  RefreshTokenRequest
} from '../types';
import { getAccessToken, clearAuthData } from './auth';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper function to make API requests
const apiRequest = async <T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> => {
  const token = getAccessToken();
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Handle 401 Unauthorized and 403 Forbidden responses
    if (response.status === 401 || response.status === 403) {
      clearAuthData();
      window.dispatchEvent(new CustomEvent('auth:logout', { 
        detail: { 
          reason: response.status === 401 ? 'unauthorized' : 'forbidden',
          message: 'Your session has expired. Please log in again.'
        } 
      }));
      throw new Error('Authentication required');
    }
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    // Handle backend response format: { success, message, data } or direct response
    if (result && typeof result === 'object' && 'data' in result) {
      return result.data;
    }
    
    // For auth endpoints and other direct responses, return the full result
    return result;
  } catch (error) {
    console.error('API request failed:', error);
    
    // Handle network errors that might indicate server issues
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your connection and try again.');
    }
    
    throw error;
  }
};

// Auth API
export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    return response;
  },
  
  refreshToken: async (refreshToken: RefreshTokenRequest): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify(refreshToken),
    });
    
    return response;
  },
  
  logout: async (): Promise<void> => {
    await apiRequest<void>('/auth/logout', {
      method: 'POST',
    });
  },
  
  getCurrentUser: async (): Promise<{ success: boolean; user?: UserWithoutPassword; message: string }> => {
    const response = await apiRequest<{ success: boolean; user?: UserWithoutPassword; message: string }>('/auth/me');
    return response;
  }
};

// Customer API payload interface (matches backend expectations with numeric status values)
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

// Customer API
export const customerApi = {
  getAll: (filter?: CustomerFilter): Promise<Customer[]> => 
    apiRequest<Customer[]>(`/customers${filter ? `?${new URLSearchParams(filter as any)}` : ''}`),
  
  getAllWithParams: (params: URLSearchParams): Promise<Customer[]> => 
    apiRequest<Customer[]>(`/customers?${params.toString()}`),
  
  getFiltered: (filter: CustomerFilter): Promise<Customer[]> => 
    apiRequest<Customer[]>(`/customers?${new URLSearchParams(filter as any)}`),
  
  getById: (id: string): Promise<Customer> => 
    apiRequest<Customer>(`/customers/${id}`),
  
  create: (customer: CustomerApiPayload): Promise<Customer> => 
    apiRequest<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify(customer),
    }),
  
  update: (id: string, customer: Partial<CustomerApiPayload>): Promise<Customer> => 
    apiRequest<Customer>(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    }),
  
  delete: (id: string): Promise<void> => 
    apiRequest<void>(`/customers/${id}`, {
      method: 'DELETE',
    }),
};

// Bill API
export const billApi = {
  getAll: (): Promise<Bill[]> => 
    apiRequest<Bill[]>('/bills'),
  
  getAllWithParams: (params: URLSearchParams): Promise<Bill[]> => 
    apiRequest<Bill[]>(`/bills?${params.toString()}`),
  
  getById: (id: string): Promise<Bill> => 
    apiRequest<Bill>(`/bills/${id}`),
  
  getByCustomerId: (customerId: string): Promise<Bill[]> => 
    apiRequest<Bill[]>(`/bills/customer/${customerId}`),
  
  create: (bill: Omit<Bill, 'id' | '_id' | 'createdAt' | 'updatedAt' | '__v' | 'customer' | 'rate' | 'createdBy'>): Promise<Bill> => 
    apiRequest<Bill>('/bills', {
      method: 'POST',
      body: JSON.stringify(bill),
    }),
  
  update: (id: string, bill: Partial<Bill>): Promise<Bill> => 
    apiRequest<Bill>(`/bills/${id}`, {
      method: 'PUT',
      body: JSON.stringify(bill),
    }),
  
  delete: (id: string): Promise<void> => 
    apiRequest<void>(`/bills/${id}`, {
      method: 'DELETE',
    }),
};

// Payment API
export const paymentApi = {
  getAll: (): Promise<Payment[]> => 
    apiRequest<Payment[]>('/payments'),
  
  getById: (id: string): Promise<Payment> => 
    apiRequest<Payment>(`/payments/${id}`),
  
  getByCustomerId: (customerId: string): Promise<Payment[]> => 
    apiRequest<Payment[]>(`/payments/customer/${customerId}`),
  
  create: (payment: Omit<Payment, 'id' | '_id' | 'createdAt' | 'updatedAt' | '__v' | 'customer' | 'bill' | 'processedBy'>): Promise<Payment> => 
    apiRequest<Payment>('/payments', {
      method: 'POST',
      body: JSON.stringify(payment),
    }),
  
  update: (id: string, payment: Partial<Payment>): Promise<Payment> => 
    apiRequest<Payment>(`/payments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payment),
    }),
  
  delete: (id: string): Promise<void> => 
    apiRequest<void>(`/payments/${id}`, {
      method: 'DELETE',
    }),
};

// User API
export const userApi = {
  getAll: (filter?: UserFilter): Promise<UserWithoutPassword[]> => 
    apiRequest<UserWithoutPassword[]>(`/users${filter ? `?${new URLSearchParams(filter as any)}` : ''}`),
  
  getFiltered: (filter: UserFilter): Promise<UserWithoutPassword[]> => 
    apiRequest<UserWithoutPassword[]>(`/users?${new URLSearchParams(filter as any)}`),
  
  getById: (id: string): Promise<UserWithoutPassword> => 
    apiRequest<UserWithoutPassword>(`/users/${id}`),
  
  create: (user: Omit<User, 'id' | '_id' | 'createdAt' | 'updatedAt' | '__v' | 'password'>): Promise<UserWithoutPassword> => 
    apiRequest<UserWithoutPassword>('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    }),
  
  update: (id: string, user: Partial<User>): Promise<UserWithoutPassword> => 
    apiRequest<UserWithoutPassword>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(user),
    }),
  
  delete: (id: string): Promise<void> => 
    apiRequest<void>(`/users/${id}`, {
      method: 'DELETE',
    }),
};

// Notification API
export const notificationApi = {
  getAll: (): Promise<Notification[]> => 
    apiRequest<Notification[]>('/notifications'),
  
  getById: (id: string): Promise<Notification> => 
    apiRequest<Notification>(`/notifications/${id}`),
  
  create: (notification: Omit<Notification, 'id' | '_id' | 'createdAt' | 'updatedAt' | '__v' | 'customer' | 'user'>): Promise<Notification> => 
    apiRequest<Notification>('/notifications', {
      method: 'POST',
      body: JSON.stringify(notification),
    }),
  
  update: (id: string, notification: Partial<Notification>): Promise<Notification> => 
    apiRequest<Notification>(`/notifications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(notification),
    }),
  
  delete: (id: string): Promise<void> => 
    apiRequest<void>(`/notifications/${id}`, {
      method: 'DELETE',
    }),
  
  markAsRead: (id: string): Promise<Notification> => 
    apiRequest<Notification>(`/notifications/${id}/read`, {
      method: 'PUT',
    }),
  
  markAllAsRead: (): Promise<void> => 
    apiRequest<void>('/notifications/mark-all-read', {
      method: 'PUT',
    }),
};

// Rate API
export const rateApi = {
  getAll: (): Promise<Rate[]> => 
    apiRequest<Rate[]>('/rates'),
  
  getById: (id: string): Promise<Rate> => 
    apiRequest<Rate>(`/rates/${id}`),
  
  create: (rate: Omit<Rate, 'id' | '_id' | 'createdAt' | 'updatedAt' | '__v'>): Promise<Rate> => 
    apiRequest<Rate>('/rates', {
      method: 'POST',
      body: JSON.stringify(rate),
    }),
  
  update: (id: string, rate: Partial<Rate>): Promise<Rate> => 
    apiRequest<Rate>(`/rates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(rate),
    }),
  
  delete: (id: string): Promise<void> => 
    apiRequest<void>(`/rates/${id}`, {
      method: 'DELETE',
    }),
};

// Dashboard API
export const dashboardApi = {
  getStats: (): Promise<DashboardStats> => 
    apiRequest<DashboardStats>('/dashboard/stats'),
  
  getRecentActivity: (): Promise<ActivityLog[]> => 
    apiRequest<ActivityLog[]>('/dashboard/activity'),
  
  getRecentConnections: (): Promise<ConnectionLog[]> => 
    apiRequest<ConnectionLog[]>('/dashboard/connections'),
};

// Connection Log API
export const connectionLogApi = {
  getAll: (): Promise<ConnectionLog[]> => 
    apiRequest<ConnectionLog[]>('/connection-logs'),
  
  getById: (id: string): Promise<ConnectionLog> => 
    apiRequest<ConnectionLog>(`/connection-logs/${id}`),
  
  getByCustomerId: (customerId: string): Promise<ConnectionLog[]> => 
    apiRequest<ConnectionLog[]>(`/connection-logs/customer/${customerId}`),
  
  create: (log: Omit<ConnectionLog, 'id' | '_id' | 'createdAt' | 'updatedAt' | '__v'>): Promise<ConnectionLog> => 
    apiRequest<ConnectionLog>('/connection-logs', {
      method: 'POST',
      body: JSON.stringify(log),
    }),
  
  update: (id: string, log: Partial<ConnectionLog>): Promise<ConnectionLog> => 
    apiRequest<ConnectionLog>(`/connection-logs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(log),
    }),
  
  delete: (id: string): Promise<void> => 
    apiRequest<void>(`/connection-logs/${id}`, {
      method: 'DELETE',
    }),
};

// Activity Log API
export const activityLogApi = {
  getAll: (): Promise<ActivityLog[]> => 
    apiRequest<ActivityLog[]>('/activity-logs'),
  
  getById: (id: string): Promise<ActivityLog> => 
    apiRequest<ActivityLog>(`/activity-logs/${id}`),
  
  getByUserId: (userId: string): Promise<ActivityLog[]> => 
    apiRequest<ActivityLog[]>(`/activity-logs/user/${userId}`),
  
  getByCustomerId: (customerId: string): Promise<ActivityLog[]> => 
    apiRequest<ActivityLog[]>(`/activity-logs/customer/${customerId}`),
  
  create: (log: Omit<ActivityLog, 'id' | '_id' | 'createdAt' | 'updatedAt' | '__v'>): Promise<ActivityLog> => 
    apiRequest<ActivityLog>('/activity-logs', {
      method: 'POST',
      body: JSON.stringify(log),
    }),
  
  update: (id: string, log: Partial<ActivityLog>): Promise<ActivityLog> => 
    apiRequest<ActivityLog>(`/activity-logs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(log),
    }),
  
  delete: (id: string): Promise<void> => 
    apiRequest<void>(`/activity-logs/${id}`, {
      method: 'DELETE',
    }),
};