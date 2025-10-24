import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  UserCheck, 
  Bell, 
  ChevronDown,
  Home,
  UserCog,
  Settings,
  ChevronRight,
  DollarSign
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobile?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  path?: string;
  children?: MenuItem[
    
  ];
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-5 h-5" />,
    path: '/'
  },
  {
    id: 'customers',
    label: 'Customers',
    icon: <Users className="w-5 h-5" />,
    path: '/customers'
    // Future sub-menus can be added here:
    // children: [
    //   { id: 'customer-reports', label: 'Reports', path: '/customers/reports' },
    //   { id: 'customer-analytics', label: 'Analytics', path: '/customers/analytics' }
    // ]
  },
  {
    id: 'bills',
    label: 'Bills',
    icon: <FileText className="w-5 h-5" />,
    path: '/bills'
    // Future sub-menus can be added here:
    // children: [
    //   { id: 'bill-templates', label: 'Templates', path: '/bills/templates' },
    //   { id: 'bill-reports', label: 'Reports', path: '/bills/reports' }
    // ]
  },
  {
    id: 'users',
    label: 'Users',
    icon: <UserCheck className="w-5 h-5" />,
    path: '/users'
    // Future sub-menus can be added here:
    // children: [
    //   { id: 'user-roles', label: 'Roles', path: '/users/roles' },
    //   { id: 'user-permissions', label: 'Permissions', path: '/users/permissions' },
    //   { id: 'user-activity', label: 'Activity Logs', path: '/users/activity' }
    // ]
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: <Bell className="w-5 h-5" />,
    path: '/notifications'
  },
  {
    id: 'rates',
    label: 'Rates',
    icon: <DollarSign className="w-5 h-5" />,
    path: '/rates'
  }
];

const Sidebar: React.FC<SidebarProps> = ({ 
  isCollapsed, 
  onToggle, 
  isMobile = false, 
  isOpen = false, 
  onClose 
}) => {
  const location = useLocation();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const isActive = (path?: string) => {
    if (!path) return false;
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isChildActive = (children?: MenuItem[]) => {
    if (!children) return false;
    return children.some(child => isActive(child.path));
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const active = isActive(item.path) || isChildActive(item.children);
    const childActive = isChildActive(item.children);

    const handleClick = () => {
      if (isMobile && onClose) {
        onClose();
      }
    };

    return (
      <div key={item.id}>
        {hasChildren ? (
          <button
            onClick={() => toggleExpanded(item.id)}
            className={`
              w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors
              ${level === 0 ? 'text-secondary-700 hover:text-primary-600 hover:bg-primary-50' : 'text-secondary-600 hover:text-secondary-800 hover:bg-secondary-50'}
              ${childActive ? 'text-primary-600 bg-primary-50' : ''}
              ${(isCollapsed && !isMobile) ? 'justify-center' : ''}
            `}
          >
            <div className="flex items-center space-x-3">
              {item.icon && (
                <span className={`${active ? 'text-primary-600' : ''}`}>
                  {item.icon}
                </span>
              )}
              {(!isCollapsed || isMobile) && (
                <span>{item.label}</span>
              )}
            </div>
            {(!isCollapsed || isMobile) && (
              <span className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                <ChevronRight className="w-4 h-4" />
              </span>
            )}
          </button>
        ) : (
          <Link
            to={item.path || '#'}
            onClick={handleClick}
            className={`
              flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors
              ${level === 0 ? 'text-secondary-700 hover:text-primary-600 hover:bg-primary-50' : 'text-secondary-600 hover:text-secondary-800 hover:bg-secondary-50'}
              ${active ? 'text-primary-600 bg-primary-50' : ''}
              ${(isCollapsed && !isMobile) ? 'justify-center' : ''}
            `}
          >
            {item.icon && (
              <span className={`${active ? 'text-primary-600' : ''}`}>
                {item.icon}
              </span>
            )}
            {(!isCollapsed || isMobile) && (
              <span>{item.label}</span>
            )}
          </Link>
        )}

        {hasChildren && isExpanded && (!isCollapsed || isMobile) && (
          <div className="ml-6 mt-1 space-y-1">
            {item.children!.map(child => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`
      bg-white border-r border-secondary-200 transition-all duration-300 flex flex-col
      ${isMobile 
        ? `fixed inset-y-0 left-0 z-50 w-64 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'}`
        : `${isCollapsed ? 'w-16' : 'w-64'}`
      }
    `}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-secondary-200">
        {(!isCollapsed || isMobile) && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-secondary-900">SES</h1>
              <p className="text-xs text-secondary-500">Smart ElectriCare</p>
            </div>
          </div>
        )}
        {isCollapsed && !isMobile && (
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center mx-auto">
            <Home className="w-5 h-5 text-white" />
          </div>
        )}
        
        {/* Toggle Button - Hidden on mobile */}
        {!isMobile && (
          <button
            onClick={onToggle}
            className="p-1 rounded-lg hover:bg-secondary-100 transition-colors"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-secondary-600" />
            ) : (
              <ChevronDown className="w-4 h-4 text-secondary-600" />
            )}
          </button>
        )}
        
        {/* Close Button - Only on mobile */}
        {isMobile && onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-secondary-100 transition-colors"
          >
            <ChevronDown className="w-4 h-4 text-secondary-600" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map(item => renderMenuItem(item))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-secondary-200">
        {(!isCollapsed || isMobile) ? (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-secondary-200 rounded-full flex items-center justify-center">
              <UserCog className="w-4 h-4 text-secondary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-secondary-900 truncate">Admin User</p>
              <p className="text-xs text-secondary-500 truncate">admin@ses.com</p>
            </div>
            <button className="p-1 rounded-lg hover:bg-secondary-100 transition-colors">
              <Settings className="w-4 h-4 text-secondary-600" />
            </button>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 bg-secondary-200 rounded-full flex items-center justify-center">
              <UserCog className="w-4 h-4 text-secondary-600" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
