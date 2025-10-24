// Customer Types
export interface Customer {
  _id: string;
  id: string;
  name: string;
  phone: string;
  watchId: string;
  status: string; // Will be transformed from numeric to string by backend
  prStatus: string; // Will be transformed from numeric to string by backend
  scStatus: string; // Will be transformed from numeric to string by backend
  billingStatus: string; // Will be transformed from numeric to string by backend
  paymentStatus: string; // Will be transformed from numeric to string by backend
  connectionStatus: string; // Will be transformed from numeric to string by backend
  address: string;
  email?: string;
  registrationDate: string;
  lastPaymentDate?: string;
  totalAmount: number;
  outstandingAmount: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// Rate Types
export interface Rate {
  _id: string;
  id: string;
  rateValue: number;
  description?: string;
  isActive: boolean;
  effectiveDate: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// Bill Types
export interface Bill {
  _id: string;
  id: string;
  customer_id: string;
  amount: number;
  dueDate: string;
  status: string; // Will be transformed from numeric to string by backend
  billingPeriod: string;
  usageKwh: number; // Changed from consumption to usageKwh
  rate_id: string; // Foreign key to Rate model
  watchId: number; // Watch ID as per requirements
  createdAt: string;
  paidAt?: string;
  created_by: string;
  updatedAt: string;
  __v: number;
  // Populated fields from $lookup
  customer: Customer;
  rate: Rate;
  createdBy: User;
}

// Payment Types
export interface Payment {
  _id: string;
  id: string;
  customer_id: string;
  bill_id: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string; // Will be transformed from numeric to string by backend
  reference: string;
  status: string; // Will be transformed from numeric to string by backend
  processed_by?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  // Populated fields from $lookup
  customer: Customer;
  bill: Bill;
  processedBy?: User;
}

// User Types
export interface User {
  _id: string;
  id: string;
  username: string;
  email: string;
  password: string;
  role: string; // Will be transformed from numeric to string by backend
  permissions: Permission[];
  isActive: string; // Will be transformed from numeric to string by backend
  lastLogin?: string;
  createdAt: string;
  department?: string;
  updatedAt: string;
  __v: number;
}

// User without password (for API responses)
export interface UserWithoutPassword {
  _id: string;
  id: string;
  username: string;
  email: string;
  role: string; // Will be transformed from numeric to string by backend
  permissions: Permission[];
  isActive: string; // Will be transformed from numeric to string by backend
  lastLogin?: string;
  createdAt: string;
  department?: string;
  updatedAt: string;
  __v: number;
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string; // Will be transformed from numeric to string by backend
  granted: boolean;
}

// Notification Types
export interface Notification {
  _id: string;
  id: string;
  type: string; // Will be transformed from numeric to string by backend
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  customer_id?: string;
  user_id?: string;
  priority: string; // Will be transformed from numeric to string by backend
  createdAt: string;
  updatedAt: string;
  __v: number;
  // Populated fields from $lookup
  customer?: Customer;
  user?: User;
}

// Dashboard Stats Types
export interface DashboardStats {
  totalCustomers: number;
  activeCustomers: number;
  suspendedCustomers: number;
  totalBilled: number;
  totalUnbilled: number;
  totalPaid: number;
  totalUnpaid: number;
  lostConnections: number;
  underWarning: number;
  recentPayments: Payment[];
  recentBills: Bill[];
  alerts: Notification[];
}

// Filter Types
export interface CustomerFilter {
  status?: string;
  billingStatus?: string;
  paymentStatus?: string;
  connectionStatus?: string;
  search?: string;
}

export interface UserFilter {
  role?: string;
  isActive?: boolean;
  search?: string;
}

// Table Row Expansion Types
export interface ExpandedCustomerData {
  billingHistory: Bill[];
  paymentHistory: Payment[];
  connectionHistory: ConnectionLog[];
}

export interface ExpandedUserData {
  permissions: Permission[];
  activityLog: ActivityLog[];
  recentActions: string[];
}

export interface ConnectionLog {
  id: string;
  customerId: string;
  action: string; // Will be transformed from numeric to string by backend
  timestamp: string;
  reason?: string;
  operatorId?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  timestamp: string;
  ipAddress?: string;
  details?: string;
}

// Auth Types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: UserWithoutPassword;
  message: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}