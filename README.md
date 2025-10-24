# Smart ElectriCare System (SES) - Frontend

A comprehensive React.js frontend application for managing electrical connections, billing, and customer data with a modern, responsive interface.

## 🚀 Features

### Dashboard
- **Real-time Statistics**: Total customers, active/suspended customers, billing status, payment status
- **Visual Charts**: Customer growth trends and payment status distribution
- **Recent Activity**: Latest payments, bills, and system alerts
- **Quick Overview**: Key metrics and system health indicators

### Customer Management
- **Comprehensive Customer Table**: View all customers with key information
- **Expandable Rows**: Detailed customer information including:
  - Contact details and account information
  - Complete billing history
  - Payment history with methods and references
  - Connection logs and status changes
- **Advanced Filtering**: Filter by status, billing status, payment status, and connection status
- **Search Functionality**: Search by name, phone, watch ID, or email
- **Status Indicators**: Visual badges for different customer states

### User Management
- **Role-based Access**: Admin, Manager, Operator, and Viewer roles
- **Permission System**: Granular permissions for different resources and actions
- **Activity Tracking**: User activity logs with timestamps and IP addresses
- **Expandable User Details**: View permissions, activity history, and account information
- **User Status Management**: Active/inactive user states

### Billing System
- **Bill Overview**: All bills with customer information and amounts
- **Payment Tracking**: Track payment status (Paid, Unpaid, Overdue)
- **Summary Statistics**: Total amounts, paid amounts, and outstanding balances
- **Billing Period Management**: Organize bills by billing periods

### Notifications
- **System Alerts**: Real-time notifications for various system events
- **Priority Levels**: High, medium, and low priority notifications
- **Notification Types**: Info, success, warning, and danger notifications
- **Read/Unread Management**: Mark notifications as read or unread
- **Filtering Options**: Filter by type, priority, and read status

### Responsive Design
- **Mobile-First**: Optimized for mobile devices
- **Tablet Support**: Responsive layout for tablet screens
- **Desktop Experience**: Full-featured desktop interface
- **Collapsible Sidebar**: Space-efficient navigation

## 🛠️ Technology Stack

- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Lucide React** for icons
- **Recharts** for data visualization
- **React Context** for state management

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main layout wrapper
│   ├── Sidebar.tsx     # Navigation sidebar
│   └── Header.tsx      # Top header with search and notifications
├── pages/              # Page components
│   ├── Dashboard.tsx   # Main dashboard
│   ├── Customers.tsx   # Customer management
│   ├── Bills.tsx       # Billing management
│   ├── Users.tsx       # User management
│   └── Notifications.tsx # Notification center
├── context/            # React Context for state management
│   └── AppContext.tsx  # Global application state
├── types/              # TypeScript type definitions
│   └── index.ts        # All type definitions
├── data/               # Mock data
│   └── mockData.ts     # Sample data for testing
├── utils/              # Utility functions
│   └── mockApi.ts      # Mock API service
└── App.tsx             # Main application component
```

## 🎨 Design System

### Color Palette
- **Primary**: Blue tones for main actions and highlights
- **Success**: Green for positive states and confirmations
- **Warning**: Yellow/Orange for caution and pending states
- **Danger**: Red for errors and critical alerts
- **Secondary**: Gray tones for neutral elements

### Typography
- **Font Family**: Inter (Google Fonts)
- **Font Weights**: 300, 400, 500, 600, 700
- **Responsive Sizing**: Scales appropriately across devices

### Components
- **Consistent Spacing**: 4px base unit system
- **Rounded Corners**: 8px for cards, 4px for buttons
- **Shadows**: Subtle shadows for depth and hierarchy
- **Hover States**: Smooth transitions for interactive elements

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ses-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## 📊 Mock Data

The application uses comprehensive mock data to simulate a real backend:

- **5 Sample Customers** with different statuses and billing information
- **4 Sample Bills** with various payment states
- **3 Sample Payments** with different payment methods
- **3 Sample Users** with different roles and permissions
- **4 Sample Notifications** with different types and priorities

## 🔧 Customization

### Adding New Pages
1. Create a new component in `src/pages/`
2. Add the route to `App.tsx`
3. Add navigation item to `Sidebar.tsx`

### Modifying Mock Data
1. Update data in `src/data/mockData.ts`
2. Modify API functions in `src/utils/mockApi.ts`
3. Update types in `src/types/index.ts` if needed

### Styling Changes
1. Modify `tailwind.config.js` for theme changes
2. Update component styles using Tailwind classes
3. Add custom CSS in `src/index.css` if needed

## 🔄 State Management

The application uses React Context for state management with the following features:

- **Centralized State**: All application state in one place
- **Type Safety**: Full TypeScript support
- **Async Actions**: Handles loading states and errors
- **Optimistic Updates**: Immediate UI updates with rollback on errors
- **Expandable Rows**: Manages expanded state for tables

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🎯 Key Features Implemented

✅ **Dashboard with Statistics and Charts**
✅ **Expandable Customer Table with Detailed Information**
✅ **User Management with Roles and Permissions**
✅ **Billing System with Payment Tracking**
✅ **Notification Center with Filtering**
✅ **Responsive Design for All Devices**
✅ **Mock API Integration**
✅ **Consistent Design System**
✅ **TypeScript Support**
✅ **Modern React Patterns**

## 🔮 Future Enhancements

- **Real Backend Integration**: Replace mock API with actual backend
- **Authentication**: User login and session management
- **Data Export**: Export customer and billing data
- **Advanced Reporting**: More detailed analytics and reports
- **Real-time Updates**: WebSocket integration for live updates
- **Mobile App**: React Native version for mobile devices

## 📄 License

This project is part of the Smart ElectriCare System and is intended for internal use.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support and questions, please contact the development team or create an issue in the repository.