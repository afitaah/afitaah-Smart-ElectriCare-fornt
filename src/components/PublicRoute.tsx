import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface PublicRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ 
  children, 
  redirectTo = '/' 
}) => {
  const { state } = useAuth();

  // Show loading spinner while checking authentication
  if (state.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <div className="text-lg text-gray-600 mt-4">Loading...</div>
        </div>
      </div>
    );
  }

  // Redirect to dashboard if already authenticated
  if (state.isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Render public content (login page)
  return <>{children}</>;
};

export default PublicRoute;
