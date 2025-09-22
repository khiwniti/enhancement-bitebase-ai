"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface OptimizedLoadingProps {
  type?: 'spinner' | 'skeleton' | 'pulse' | 'bars' | 'map';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  message?: string;
}

// Fast, lightweight loading spinner
export const SpinnerLoader: React.FC<OptimizedLoadingProps> = ({ 
  size = 'md', 
  className 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };

  return (
    <div className={cn("animate-spin rounded-full border-2 border-gray-300 border-t-blue-600", sizeClasses[size], className)} />
  );
};

// Skeleton loader for content
export const SkeletonLoader: React.FC<OptimizedLoadingProps> = ({ 
  className 
}) => (
  <div className={cn("animate-pulse bg-gray-200 rounded", className)} />
);

// Pulse loader for cards/sections
export const PulseLoader: React.FC<OptimizedLoadingProps> = ({ 
  className 
}) => (
  <div className={cn("animate-pulse space-y-3", className)}>
    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
    <div className="space-y-2">
      <div className="h-4 bg-gray-200 rounded"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
    </div>
  </div>
);

// Bars loader for data loading
export const BarsLoader: React.FC<OptimizedLoadingProps> = ({ 
  size = 'md', 
  className 
}) => {
  const barCount = size === 'sm' ? 3 : size === 'lg' ? 5 : 4;
  const barHeight = size === 'sm' ? 'h-3' : size === 'lg' ? 'h-5' : 'h-4';
  
  return (
    <div className={cn("flex items-end space-x-1", className)}>
      {Array.from({ length: barCount }, (_, i) => (
        <div
          key={i}
          className={cn(
            "bg-blue-500 rounded-sm animate-pulse w-1",
            barHeight
          )}
          style={{
            animationDelay: `${i * 0.1}s`,
            animationDuration: '0.6s'
          }}
        />
      ))}
    </div>
  );
};

// Map-specific loader
export const MapLoader: React.FC<OptimizedLoadingProps> = ({ 
  className,
  message = "Loading map..."
}) => (
  <div className={cn("flex flex-col items-center justify-center space-y-4 p-8", className)}>
    <div className="relative">
      <div className="w-16 h-16 border-4 border-blue-200 rounded-lg animate-pulse"></div>
      <div className="absolute inset-2 bg-blue-500 rounded opacity-50 animate-ping"></div>
      <div className="absolute inset-4 bg-white rounded-sm flex items-center justify-center">
        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>
    </div>
    <div className="text-center">
      <p className="text-sm font-medium text-gray-700">{message}</p>
      <div className="flex justify-center mt-2">
        <BarsLoader size="sm" />
      </div>
    </div>
  </div>
);

// Main optimized loading component with type selection
export const OptimizedLoading: React.FC<OptimizedLoadingProps> = ({ 
  type = 'spinner',
  size = 'md',
  className,
  message
}) => {
  switch (type) {
    case 'skeleton':
      return <SkeletonLoader className={className} />;
    case 'pulse':
      return <PulseLoader className={className} />;
    case 'bars':
      return <BarsLoader size={size} className={className} />;
    case 'map':
      return <MapLoader className={className} message={message} />;
    default:
      return <SpinnerLoader size={size} className={className} />;
  }
};

// Lazy component wrapper with optimized loading
export const LazyComponentWrapper: React.FC<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
  type?: OptimizedLoadingProps['type'];
  message?: string;
}> = ({ 
  children, 
  fallback,
  type = 'spinner',
  message 
}) => {
  const defaultFallback = (
    <div className="flex items-center justify-center min-h-[200px]">
      <OptimizedLoading type={type} message={message} />
    </div>
  );

  return (
    <React.Suspense fallback={fallback || defaultFallback}>
      {children}
    </React.Suspense>
  );
};

export default OptimizedLoading;