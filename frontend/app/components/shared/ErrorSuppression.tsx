'use client';

import { useEffect } from 'react';

export default function ErrorSuppression() {
  useEffect(() => {
    // Suppress MetaMask and browser extension errors in console
    const originalError = console.error;
    const originalWarn = console.warn;

    console.error = (...args) => {
      const message = args.join(' ');
      
      // Filter out MetaMask and browser extension errors
      if (
        message.includes('MetaMask') ||
        message.includes('chrome-extension') ||
        message.includes('Failed to connect to MetaMask') ||
        message.includes('extension not found')
      ) {
        return; // Suppress these errors
      }
      
      originalError.apply(console, args);
    };

    console.warn = (...args) => {
      const message = args.join(' ');
      
      // Filter out MetaMask and browser extension warnings
      if (
        message.includes('MetaMask') ||
        message.includes('chrome-extension') ||
        message.includes('Failed to connect to MetaMask') ||
        message.includes('extension not found')
      ) {
        return; // Suppress these warnings
      }
      
      originalWarn.apply(console, args);
    };

    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error = event.reason;
      
      if (
        error?.message?.includes('MetaMask') ||
        error?.message?.includes('chrome-extension') ||
        error?.message?.includes('Failed to connect to MetaMask') ||
        error?.message?.includes('extension not found')
      ) {
        event.preventDefault(); // Prevent the error from showing in console
        return;
      }
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    // Cleanup function
    return () => {
      console.error = originalError;
      console.warn = originalWarn;
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  return null; // This component doesn't render anything
}