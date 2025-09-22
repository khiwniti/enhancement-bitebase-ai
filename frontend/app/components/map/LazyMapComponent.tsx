"use client";

import { Suspense, lazy } from 'react';
import { LoadingSpinner } from '../ui/loading-spinner';

const MapLoadingFallback = () => (
  <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
    <div className="text-center">
      <LoadingSpinner />
      <p className="mt-2 text-sm text-gray-600">Loading map...</p>
    </div>
  </div>
);

// Dynamically import the map component for better performance
const DynamicMapComponent = lazy(() => import('./MapComponent'));

interface LazyMapProps {
  children?: React.ReactNode;
  [key: string]: any;
}

export const LazyMapComponent: React.FC<LazyMapProps> = ({ children, ...props }) => {
  return (
    <Suspense fallback={<MapLoadingFallback />}>
      <DynamicMapComponent {...props}>
        {children}
      </DynamicMapComponent>
    </Suspense>
  );
};

export default LazyMapComponent;