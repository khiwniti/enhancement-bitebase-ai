"use client";

import React, { useEffect, useState } from 'react';

// Performance utilities for optimized loading
export class PerformanceOptimizer {
  private static loadedComponents = new Set<string>();
  private static preloadCache = new Map<string, Promise<any>>();
  
  // Preload components when user is likely to need them
  static preloadComponent(componentName: string, importFn: () => Promise<any>) {
    if (this.loadedComponents.has(componentName) || this.preloadCache.has(componentName)) {
      return this.preloadCache.get(componentName);
    }
    
    const preloadPromise = importFn().then(component => {
      this.loadedComponents.add(componentName);
      return component;
    });
    
    this.preloadCache.set(componentName, preloadPromise);
    return preloadPromise;
  }
  
  // Preload critical resources on page load
  static preloadCriticalResources() {
    // Preload map component when user loads landing page
    setTimeout(() => {
      this.preloadComponent('MapComponent', () => import('@/components/map/MapComponent'));
    }, 1000);
    
    // Preload chat interface after 2 seconds
    setTimeout(() => {
      this.preloadComponent('ChatInterface', () => import('@/components/chat/ChatInterface'));
    }, 2000);
    
    // Preload research workflow after 3 seconds
    setTimeout(() => {
      this.preloadComponent('ResearchWorkflow', () => import('@/components/landing/ResearchWorkflow'));
    }, 3000);
  }
  
  // Check if component is already loaded
  static isComponentLoaded(componentName: string): boolean {
    return this.loadedComponents.has(componentName);
  }
  
  // Clear cache (useful for development)
  static clearCache() {
    this.loadedComponents.clear();
    this.preloadCache.clear();
  }
}

// Hook for performance monitoring
export function usePerformanceMonitor(componentName: string) {
  const [loadTime, setLoadTime] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const startTime = performance.now();
    
    // Simulate component load completion
    const timer = setTimeout(() => {
      const endTime = performance.now();
      setLoadTime(endTime - startTime);
      setIsLoading(false);
      
      // Log performance in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`🚀 ${componentName} loaded in ${(endTime - startTime).toFixed(2)}ms`);
      }
    }, 100);
    
    return () => clearTimeout(timer);
  }, [componentName]);
  
  return { loadTime, isLoading };
}

// Component for intelligent preloading based on user behavior
export const IntelligentPreloader: React.FC = () => {
  useEffect(() => {
    // Start preloading critical resources
    PerformanceOptimizer.preloadCriticalResources();
    
    // Preload on user interaction hints
    const handleMouseEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Preload chat interface when user hovers over chat buttons
      if (target.textContent?.includes('Chat') || target.textContent?.includes('AI')) {
        PerformanceOptimizer.preloadComponent('ChatInterface', () => import('@/components/chat/ChatInterface'));
      }
      
      // Preload research when user hovers over research/map related elements
      if (target.textContent?.includes('Research') || target.textContent?.includes('Map')) {
        PerformanceOptimizer.preloadComponent('ResearchWorkflow', () => import('@/components/landing/ResearchWorkflow'));
        PerformanceOptimizer.preloadComponent('MapComponent', () => import('@/components/map/MapComponent'));
      }
    };
    
    // Preload on scroll (user is engaged)
    let scrollTimeout: NodeJS.Timeout;
    const handleScroll = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        if (window.scrollY > 100) { // User has scrolled down, they're engaged
          PerformanceOptimizer.preloadComponent('ChatInterface', () => import('@/components/chat/ChatInterface'));
          PerformanceOptimizer.preloadComponent('ResearchWorkflow', () => import('@/components/landing/ResearchWorkflow'));
        }
      }, 150);
    };
    
    // Preload based on network conditions
    const connection = (navigator as any).connection;
    if (connection && connection.effectiveType === '4g') {
      // Good connection, preload more aggressively
      setTimeout(() => {
        PerformanceOptimizer.preloadComponent('MapComponent', () => import('@/components/map/MapComponent'));
        PerformanceOptimizer.preloadComponent('ReportGenerator', () => import('@/components/reports/ReportGenerator'));
      }, 500);
    }
    
    document.addEventListener('mouseenter', handleMouseEnter, true);
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      document.removeEventListener('mouseenter', handleMouseEnter, true);
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);
  
  return null; // This component doesn't render anything
};

// Critical resource hints for the document head
export const ResourceHints: React.FC = () => {
  useEffect(() => {
    // Add preload hints for critical assets
    const preloadMapboxCSS = document.createElement('link');
    preloadMapboxCSS.rel = 'preload';
    preloadMapboxCSS.href = 'https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css';
    preloadMapboxCSS.as = 'style';
    document.head.appendChild(preloadMapboxCSS);
    
    // Preload critical fonts
    const preloadFont = document.createElement('link');
    preloadFont.rel = 'preload';
    preloadFont.href = '/fonts/inter-var.woff2';
    preloadFont.as = 'font';
    preloadFont.type = 'font/woff2';
    preloadFont.crossOrigin = 'anonymous';
    document.head.appendChild(preloadFont);
    
    // DNS prefetch for external services
    const dnsPrefetch = (hostname: string) => {
      const link = document.createElement('link');
      link.rel = 'dns-prefetch';
      link.href = hostname;
      document.head.appendChild(link);
    };
    
    dnsPrefetch('//api.mapbox.com');
    dnsPrefetch('//fonts.googleapis.com');
    dnsPrefetch('//images.unsplash.com');
    
    return () => {
      // Cleanup is not necessary for these optimizations
    };
  }, []);
  
  return null;
};

export default PerformanceOptimizer;