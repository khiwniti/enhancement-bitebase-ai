// Performance Optimization Utilities for BiteBase Intelligence

import { lazy } from 'react';
import dynamic from 'next/dynamic';

// Lazy Loading Components
export const LazyComponents = {
  // Map Components (Heavy)
  MapComponent: lazy(() => import('@/components/map/MapComponent')),
  MapCanvas: lazy(() => import('@/components/map/MapCanvas')),
  
  // Chart Components
  AnalyticsChart: lazy(() => import('@/components/charts/AnalyticsChart')),
  CompetitorChart: lazy(() => import('@/components/charts/CompetitorChart')),
  
  // Report Components
  ReportGenerator: lazy(() => import('@/components/reports/ReportGenerator')),
  ReportViewer: lazy(() => import('@/components/reports/ReportViewer')),
  
  // Auth Components
  AuthModal: lazy(() => import('@/components/auth/AuthModal')),
  OnboardingFlow: lazy(() => import('@/components/onboarding/OnboardingFlow')),
};

// Dynamic Components with SSR disabled for client-only features
export const DynamicComponents = {
  MapComponent: dynamic(() => import('@/components/map/MapComponent'), {
    ssr: false,
    loading: () => {
      return {
        type: 'div',
        props: {
          className: 'w-full h-96 bg-gray-100 animate-pulse rounded-lg'
        }
      };
    }
  }),
};

// Performance Monitoring
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startTiming(label: string): void {
    this.metrics.set(label, performance.now());
  }

  endTiming(label: string): number {
    const startTime = this.metrics.get(label);
    if (!startTime) return 0;
    
    const duration = performance.now() - startTime;
    this.metrics.delete(label);
    
    // Log performance in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`⚡ ${label}: ${duration.toFixed(2)}ms`);
    }
    
    return duration;
  }

  measureAsync<T>(label: string, fn: () => Promise<T>): Promise<T> {
    this.startTiming(label);
    return fn().finally(() => {
      this.endTiming(label);
    });
  }
}

// Cache Management
export class CacheManager {
  private static cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  static set(key: string, data: any, ttl: number = 300000): void { // 5 minutes default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  static get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  static clear(): void {
    this.cache.clear();
  }

  static size(): number {
    return this.cache.size;
  }
}

// Image Optimization
export const imageOptimization = {
  // Optimized image props for Next.js Image component
  getOptimizedProps: (src: string, alt: string) => ({
    src,
    alt,
    loading: 'lazy' as const,
    placeholder: 'blur' as const,
    blurDataURL: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q==',
    quality: 85,
    sizes: '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  }),

  // Generate responsive image sizes
  generateSizes: (breakpoints: { mobile: number; tablet: number; desktop: number }) => 
    `(max-width: ${breakpoints.mobile}px) 100vw, (max-width: ${breakpoints.tablet}px) 50vw, ${breakpoints.desktop}px`,
};

// Bundle Analysis
export const bundleOptimization = {
  // Check if component should be loaded
  shouldLoadComponent: (componentName: string): boolean => {
    // Skip heavy components on slow connections
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
        const heavyComponents = ['MapComponent', 'AnalyticsChart', 'ReportGenerator'];
        return !heavyComponents.includes(componentName);
      }
    }
    return true;
  },

  // Preload critical resources
  preloadCriticalResources: () => {
    if (typeof window !== 'undefined') {
      // Preload critical fonts
      const fontLink = document.createElement('link');
      fontLink.rel = 'preload';
      fontLink.href = '/fonts/inter-var.woff2';
      fontLink.as = 'font';
      fontLink.type = 'font/woff2';
      fontLink.crossOrigin = 'anonymous';
      document.head.appendChild(fontLink);

      // Preload critical CSS
      const cssLink = document.createElement('link');
      cssLink.rel = 'preload';
      cssLink.href = '/styles/critical.css';
      cssLink.as = 'style';
      document.head.appendChild(cssLink);
    }
  },
};

// Memory Management
export const memoryOptimization = {
  // Cleanup function for components
  cleanup: () => {
    // Clear caches
    CacheManager.clear();
    
    // Clear any global state if needed
    if (typeof window !== 'undefined') {
      // Clear any window-level caches
      delete (window as any).__BITEBASE_CACHE__;
    }
  },

  // Monitor memory usage
  getMemoryUsage: () => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: Math.round(memory.usedJSHeapSize / 1048576), // MB
        total: Math.round(memory.totalJSHeapSize / 1048576), // MB
        limit: Math.round(memory.jsHeapSizeLimit / 1048576), // MB
      };
    }
    return null;
  },
};

// Network Optimization
export const networkOptimization = {
  // Check connection quality
  getConnectionQuality: (): 'fast' | 'slow' | 'offline' => {
    if (!navigator.onLine) return 'offline';
    
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      const effectiveType = connection.effectiveType;
      
      if (effectiveType === '4g' || effectiveType === '3g') return 'fast';
      return 'slow';
    }
    
    return 'fast'; // Default assumption
  },

  // Adaptive loading based on connection
  getLoadingStrategy: () => {
    const quality = networkOptimization.getConnectionQuality();
    
    return {
      enableAnimations: quality === 'fast',
      enableHeavyComponents: quality === 'fast',
      imageQuality: quality === 'fast' ? 85 : 60,
      enablePreloading: quality === 'fast',
      chunkSize: quality === 'fast' ? 'large' : 'small',
    };
  },
};

// Performance Hooks
export const usePerformanceOptimization = () => {
  const monitor = PerformanceMonitor.getInstance();
  const strategy = networkOptimization.getLoadingStrategy();
  
  return {
    monitor,
    strategy,
    cache: CacheManager,
    shouldLoadComponent: bundleOptimization.shouldLoadComponent,
    memoryUsage: memoryOptimization.getMemoryUsage(),
  };
};

// Export performance utilities
export const performance = {
  monitor: PerformanceMonitor.getInstance(),
  cache: CacheManager,
  image: imageOptimization,
  bundle: bundleOptimization,
  memory: memoryOptimization,
  network: networkOptimization,
};
