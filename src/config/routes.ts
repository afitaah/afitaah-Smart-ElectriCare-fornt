export interface RouteConfig {
  path: string;
  component: string; // Component name instead of JSX element
  requireAuth: boolean;
  title: string;
  description?: string;
  roles?: string[];
}

// Define all routes with their authentication requirements
export const routes: RouteConfig[] = [
  {
    path: '/login',
    component: 'Login',
    requireAuth: false,
    title: 'Login',
    description: 'User authentication'
  },
  {
    path: '/',
    component: 'Dashboard',
    requireAuth: true,
    title: 'Dashboard',
    description: 'System overview and statistics'
  },
  {
    path: '/customers',
    component: 'Customers',
    requireAuth: true,
    title: 'Customers',
    description: 'Customer management'
  },
  {
    path: '/bills',
    component: 'Bills',
    requireAuth: true,
    title: 'Bills',
    description: 'Billing management'
  },
  {
    path: '/users',
    component: 'Users',
    requireAuth: true,
    title: 'Users',
    description: 'User management',
    roles: ['admin', 'manager']
  },
  {
    path: '/notifications',
    component: 'Notifications',
    requireAuth: true,
    title: 'Notifications',
    description: 'System notifications'
  },
  {
    path: '/rates',
    component: 'Rates',
    requireAuth: true,
    title: 'Rates',
    description: 'Electricity rates management',
    roles: ['admin', 'manager']
  }
];

// Get route by path
export const getRouteByPath = (path: string): RouteConfig | undefined => {
  return routes.find(route => route.path === path);
};

// Get all protected routes
export const getProtectedRoutes = (): RouteConfig[] => {
  return routes.filter(route => route.requireAuth);
};

// Get all public routes
export const getPublicRoutes = (): RouteConfig[] => {
  return routes.filter(route => !route.requireAuth);
};

// Check if route requires authentication
export const isRouteProtected = (path: string): boolean => {
  const route = getRouteByPath(path);
  return route ? route.requireAuth : true; // Default to protected if route not found
};

// Check if user has access to route based on role
export const hasRouteAccess = (path: string, userRole?: string): boolean => {
  const route = getRouteByPath(path);
  if (!route) return false;
  
  if (!route.requireAuth) return true;
  if (!route.roles || route.roles.length === 0) return true;
  if (!userRole) return false;
  
  return route.roles.includes(userRole);
};
