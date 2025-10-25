import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  duration?: number;
  onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ id, type, title, message, duration = 5000, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleClose = useCallback(() => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose(id);
    }, 300); // Match animation duration
  }, [id, onClose]);

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), 100);
    
    // Auto-close timer
    const autoCloseTimer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => {
      clearTimeout(timer);
      clearTimeout(autoCloseTimer);
    };
  }, [duration, handleClose]);

  const getToastStyles = () => {
    const baseStyles = "relative overflow-hidden rounded-lg shadow-lg border-l-4 transform transition-all duration-300 ease-in-out";
    
    if (isLeaving) {
      return `${baseStyles} translate-x-full opacity-0 scale-95`;
    }
    
    if (isVisible) {
      return `${baseStyles} translate-x-0 opacity-100 scale-100`;
    }
    
    return `${baseStyles} translate-x-full opacity-0 scale-95`;
  };

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          container: 'bg-white border-l-success-500',
          icon: 'text-success-500',
          iconBg: 'bg-success-100',
          title: 'text-success-900',
          message: 'text-success-700'
        };
      case 'error':
        return {
          container: 'bg-white border-l-danger-500',
          icon: 'text-danger-500',
          iconBg: 'bg-danger-100',
          title: 'text-danger-900',
          message: 'text-danger-700'
        };
      case 'warning':
        return {
          container: 'bg-white border-l-warning-500',
          icon: 'text-warning-500',
          iconBg: 'bg-warning-100',
          title: 'text-warning-900',
          message: 'text-warning-700'
        };
      case 'info':
        return {
          container: 'bg-white border-l-primary-500',
          icon: 'text-primary-500',
          iconBg: 'bg-primary-100',
          title: 'text-primary-900',
          message: 'text-primary-700'
        };
      default:
        return {
          container: 'bg-white border-l-secondary-500',
          icon: 'text-secondary-500',
          iconBg: 'bg-secondary-100',
          title: 'text-secondary-900',
          message: 'text-secondary-700'
        };
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-6 h-6" />;
      case 'error':
        return <XCircle className="w-6 h-6" />;
      case 'warning':
        return <AlertCircle className="w-6 h-6" />;
      case 'info':
        return <Info className="w-6 h-6" />;
      default:
        return <Info className="w-6 h-6" />;
    }
  };

  const styles = getTypeStyles();

  return (
    <div className={getToastStyles()}>
      <div className={`${styles.container} p-4 max-w-sm w-full`}>
        <div className="flex items-start">
          {/* Icon */}
          <div className={`${styles.iconBg} rounded-full p-2 mr-3 flex-shrink-0`}>
            <div className={styles.icon}>
              {getIcon()}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h4 className={`${styles.title} text-sm font-semibold mb-1`}>
              {title}
            </h4>
            <p className={`${styles.message} text-sm leading-relaxed`}>
              {message}
            </p>
          </div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="ml-3 flex-shrink-0 p-1 rounded-full hover:bg-secondary-100 transition-colors"
          >
            <X className="w-4 h-4 text-secondary-500 hover:text-secondary-700" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary-200">
          <div 
            className={`h-full transition-all ease-linear animate-shrink ${
              type === 'success' ? 'bg-success-500' :
              type === 'error' ? 'bg-danger-500' :
              type === 'warning' ? 'bg-warning-500' :
              'bg-primary-500'
            }`}
            style={{
              animationDuration: `${duration}ms`
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Toast;
