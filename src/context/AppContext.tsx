import React, { createContext, useContext, useReducer, ReactNode, useCallback, useMemo } from 'react';
import { 
  Customer, 
  Bill, 
  Payment, 
  User, 
  UserWithoutPassword,
  Notification, 
  DashboardStats,
  UserFilter,
  ConnectionLog,
  ActivityLog
} from '../types';
import { 
  customerApi, 
  billApi, 
  paymentApi, 
  userApi, 
  notificationApi, 
  dashboardApi,
  connectionLogApi,
  activityLogApi
} from '../utils/api';

// State Interface
interface AppState {
  customers: Customer[];
  bills: Bill[];
  payments: Payment[];
  users: UserWithoutPassword[];
  notifications: Notification[];
  dashboardStats: DashboardStats | null;
  loading: {
    customers: boolean;
    bills: boolean;
    payments: boolean;
    users: boolean;
    notifications: boolean;
    dashboard: boolean;
  };
  error: string | null;
  expandedRows: {
    customers: Set<string>;
    users: Set<string>;
  };
}

// Action Types
type AppAction =
  | { type: 'SET_LOADING'; payload: { key: keyof AppState['loading']; value: boolean } }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CUSTOMERS'; payload: Customer[] }
  | { type: 'SET_BILLS'; payload: Bill[] }
  | { type: 'SET_PAYMENTS'; payload: Payment[] }
  | { type: 'SET_USERS'; payload: UserWithoutPassword[] }
  | { type: 'SET_NOTIFICATIONS'; payload: Notification[] }
  | { type: 'SET_DASHBOARD_STATS'; payload: DashboardStats }
  | { type: 'UPDATE_CUSTOMER'; payload: Customer }
  | { type: 'UPDATE_USER'; payload: UserWithoutPassword }
  | { type: 'ADD_BILL'; payload: Bill }
  | { type: 'ADD_PAYMENT'; payload: Payment }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'TOGGLE_ROW_EXPANSION'; payload: { type: 'customers' | 'users'; id: string } }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string };

// Initial State
const initialState: AppState = {
  customers: [],
  bills: [],
  payments: [],
  users: [],
  notifications: [],
  dashboardStats: null,
  loading: {
    customers: false,
    bills: false,
    payments: false,
    users: false,
    notifications: false,
    dashboard: false,
  },
  error: null,
  expandedRows: {
    customers: new Set(),
    users: new Set(),
  },
};

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: {
          ...state.loading,
          [action.payload.key]: action.payload.value,
        },
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    case 'SET_CUSTOMERS':
      return {
        ...state,
        customers: action.payload,
      };
    case 'SET_BILLS':
      return {
        ...state,
        bills: action.payload,
      };
    case 'SET_PAYMENTS':
      return {
        ...state,
        payments: action.payload,
      };
    case 'SET_USERS':
      return {
        ...state,
        users: action.payload,
      };
    case 'SET_NOTIFICATIONS':
      return {
        ...state,
        notifications: action.payload,
      };
    case 'SET_DASHBOARD_STATS':
      return {
        ...state,
        dashboardStats: action.payload,
      };
    case 'UPDATE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.map(customer =>
          customer.id === action.payload.id ? action.payload : customer
        ),
      };
    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map(user =>
          user.id === action.payload.id ? action.payload : user
        ),
      };
    case 'ADD_BILL':
      return {
        ...state,
        bills: [...state.bills, action.payload],
      };
    case 'ADD_PAYMENT':
      return {
        ...state,
        payments: [...state.payments, action.payload],
      };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      };
    case 'TOGGLE_ROW_EXPANSION':
      const newExpandedRows = { ...state.expandedRows };
      const expandedSet = new Set(newExpandedRows[action.payload.type]);
      if (expandedSet.has(action.payload.id)) {
        expandedSet.delete(action.payload.id);
      } else {
        expandedSet.add(action.payload.id);
      }
      newExpandedRows[action.payload.type] = expandedSet;
      return {
        ...state,
        expandedRows: newExpandedRows,
      };
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload
            ? { ...notification, isRead: true }
            : notification
        ),
      };
    default:
      return state;
  }
};

// Context Interface
interface AppContextType {
  state: AppState;
  // Customer actions
  fetchCustomers: (params?: URLSearchParams) => Promise<void>;
  createCustomer: (customer: any) => Promise<void>;
  updateCustomer: (id: string, updates: any) => Promise<void>;
  getCustomerBills: (customerId: string) => Promise<Bill[]>;
  getCustomerPayments: (customerId: string) => Promise<Payment[]>;
  getCustomerConnectionLogs: (customerId: string) => Promise<ConnectionLog[]>;
  getCustomerActivityLogs: (customerId: string) => Promise<ActivityLog[]>;
  
  // Bill actions
  fetchBills: (params?: URLSearchParams) => Promise<void>;
  createBill: (bill: Omit<Bill, 'id'>) => Promise<void>;
  updateBill: (id: string, updates: Partial<Bill>) => Promise<void>;
  
  // Payment actions
  fetchPayments: () => Promise<void>;
  createPayment: (payment: Omit<Payment, 'id'>) => Promise<void>;
  
  // User actions
  fetchUsers: (filter?: UserFilter) => Promise<void>;
  updateUser: (id: string, updates: Partial<User>) => Promise<void>;
  getUserActivityLogs: (userId: string) => Promise<ActivityLog[]>;
  
  // Notification actions
  fetchNotifications: () => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
  createNotification: (notification: Omit<Notification, 'id'>) => Promise<void>;
  
  // Dashboard actions
  fetchDashboardStats: () => Promise<void>;
  
  // UI actions
  toggleRowExpansion: (type: 'customers' | 'users', id: string) => void;
}

// Context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider Component
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Customer actions
  const fetchCustomers = useCallback(async (params?: URLSearchParams) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { key: 'customers', value: true } });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const customers = params 
        ? await customerApi.getAllWithParams(params)
        : await customerApi.getAll();
      
      dispatch({ type: 'SET_CUSTOMERS', payload: customers });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch customers' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'customers', value: false } });
    }
  }, []);

  const createCustomer = useCallback(async (customer: any) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      const newCustomer = await customerApi.create(customer);
      dispatch({ type: 'UPDATE_CUSTOMER', payload: newCustomer });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create customer' });
    }
  }, []);

  const updateCustomer = useCallback(async (id: string, updates: any) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      const updatedCustomer = await customerApi.update(id, updates);
      dispatch({ type: 'UPDATE_CUSTOMER', payload: updatedCustomer });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update customer' });
    }
  }, []);

  const getCustomerBills = useCallback(async (customerId: string): Promise<Bill[]> => {
    try {
      return await billApi.getByCustomerId(customerId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch customer bills' });
      return [];
    }
  }, []);

  const getCustomerPayments = useCallback(async (customerId: string): Promise<Payment[]> => {
    try {
      return await paymentApi.getByCustomerId(customerId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch customer payments' });
      return [];
    }
  }, []);

  const getCustomerConnectionLogs = useCallback(async (customerId: string): Promise<ConnectionLog[]> => {
    try {
      return await connectionLogApi.getByCustomerId(customerId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch connection logs' });
      return [];
    }
  }, []);

  const getCustomerActivityLogs = useCallback(async (customerId: string): Promise<ActivityLog[]> => {
    try {
      return await activityLogApi.getByCustomerId(customerId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch customer activity logs' });
      return [];
    }
  }, []);

  // Bill actions
  const fetchBills = useCallback(async (params?: URLSearchParams) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { key: 'bills', value: true } });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const bills = params 
        ? await billApi.getAllWithParams(params)
        : await billApi.getAll();
      dispatch({ type: 'SET_BILLS', payload: bills });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch bills' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'bills', value: false } });
    }
  }, []);

  const createBill = useCallback(async (bill: Omit<Bill, 'id'>) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      const newBill = await billApi.create(bill);
      dispatch({ type: 'ADD_BILL', payload: newBill });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create bill' });
    }
  }, []);

  const updateBill = useCallback(async (id: string, updates: Partial<Bill>) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      await billApi.update(id, updates);
      await fetchBills(); // Refresh bills list
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update bill' });
    }
  }, [fetchBills]);

  // Payment actions
  const fetchPayments = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { key: 'payments', value: true } });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const payments = await paymentApi.getAll();
      dispatch({ type: 'SET_PAYMENTS', payload: payments });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch payments' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'payments', value: false } });
    }
  }, []);

  const createPayment = useCallback(async (payment: Omit<Payment, 'id'>) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      const newPayment = await paymentApi.create(payment);
      dispatch({ type: 'ADD_PAYMENT', payload: newPayment });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create payment' });
    }
  }, []);

  // User actions
  const fetchUsers = useCallback(async (filter?: UserFilter) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { key: 'users', value: true } });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const users = filter 
        ? await userApi.getFiltered(filter)
        : await userApi.getAll();
      
      dispatch({ type: 'SET_USERS', payload: users });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch users' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'users', value: false } });
    }
  }, []);

  const updateUser = useCallback(async (id: string, updates: Partial<User>) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      const updatedUser = await userApi.update(id, updates);
      dispatch({ type: 'UPDATE_USER', payload: updatedUser });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update user' });
    }
  }, []);

  const getUserActivityLogs = useCallback(async (userId: string): Promise<ActivityLog[]> => {
    try {
      return await activityLogApi.getByUserId(userId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch user activity logs' });
      return [];
    }
  }, []);

  // Notification actions
  const fetchNotifications = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { key: 'notifications', value: true } });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const notifications = await notificationApi.getAll();
      dispatch({ type: 'SET_NOTIFICATIONS', payload: notifications });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch notifications' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'notifications', value: false } });
    }
  }, []);

  const markNotificationAsRead = useCallback(async (id: string) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      await notificationApi.markAsRead(id);
      dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to mark notification as read' });
    }
  }, []);

  const markAllNotificationsAsRead = useCallback(async () => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      await notificationApi.markAllAsRead();
      await fetchNotifications(); // Refresh notifications
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to mark all notifications as read' });
    }
  }, [fetchNotifications]);

  const createNotification = useCallback(async (notification: Omit<Notification, 'id'>) => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      const newNotification = await notificationApi.create(notification);
      dispatch({ type: 'ADD_NOTIFICATION', payload: newNotification });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create notification' });
    }
  }, []);

  // Dashboard actions
  const fetchDashboardStats = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: { key: 'dashboard', value: true } });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const stats = await dashboardApi.getStats();
      dispatch({ type: 'SET_DASHBOARD_STATS', payload: stats });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch dashboard stats' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'dashboard', value: false } });
    }
  }, []);

  // UI actions
  const toggleRowExpansion = useCallback((type: 'customers' | 'users', id: string) => {
    dispatch({ type: 'TOGGLE_ROW_EXPANSION', payload: { type, id } });
  }, []);
  const contextValue: AppContextType = useMemo(() => ({
    state,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    getCustomerBills,
    getCustomerPayments,
    getCustomerConnectionLogs,
    getCustomerActivityLogs,
    fetchBills,
    createBill,
    updateBill,
    fetchPayments,
    createPayment,
    fetchUsers,
    updateUser,
    getUserActivityLogs,
    fetchNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    createNotification,
    fetchDashboardStats,
    toggleRowExpansion,
  }), [
    state,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    getCustomerBills,
    getCustomerPayments,
    getCustomerConnectionLogs,
    getCustomerActivityLogs,
    fetchBills,
    createBill,
    updateBill,
    fetchPayments,
    createPayment,
    fetchUsers,
    updateUser,
    getUserActivityLogs,
    fetchNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    createNotification,
    fetchDashboardStats,
    toggleRowExpansion,
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Hook to use the context
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
