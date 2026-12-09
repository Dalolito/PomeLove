'use client';

import { ReactNode } from 'react';
import Link from 'next/link';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
}

export default function BaseButtonComponent({
  children,
  onClick,
  href,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  className = '',
}: ButtonProps) {
  // Color variants configuration
  const variants = {
    primary: 'bg-red-500 hover:bg-red-600 text-white shadow-sm',
    secondary: 'bg-gray-500 hover:bg-gray-600 text-white shadow-sm',
    outline: 'border-2 border-red-500 text-red-500 hover:bg-red-50 bg-white',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
    success: 'bg-green-500 hover:bg-green-600 text-white shadow-sm',
  };

  // Size configurations with enhanced mobile support
  const sizes = {
    sm: 'px-3 py-2 text-sm min-h-[40px]',
    md: 'px-4 py-3 text-sm min-h-[44px]',
    lg: 'px-6 py-3 text-base min-h-[48px]',
    xl: 'px-6 py-4 text-lg min-h-[56px] sm:px-8 sm:min-h-[52px]', // Enhanced for mobile
  };

  // State-based classes
  const disabledClasses =
    disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

  const widthClasses = fullWidth ? 'w-full' : '';

  const isInactive = disabled || loading;

  const classes = ` ${variants[variant]} ${sizes[size]} ${disabledClasses} ${widthClasses} rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 active:scale-95 active:transform ${className} `;

  // inline-flex centering matches how a <button> lays out its content
  if (href && !isInactive) {
    return (
      <Link
        href={href}
        className={`inline-flex items-center justify-center ${classes}`}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isInactive}
      className={classes}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          <span>Loading...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
}
