"use client";

import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Filter out MetaMask errors
    if (error.message?.includes("MetaMask") || 
        error.message?.includes("Failed to connect to MetaMask") ||
        error.stack?.includes("metamask") ||
        error.stack?.includes("chrome-extension")) {
      console.warn("MetaMask error ignored:", error.message);
      return { hasError: false }; // Don't show error UI for MetaMask issues
    }
    
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Filter out MetaMask errors from being logged
    if (!error.message?.includes("MetaMask") && 
        !error.message?.includes("Failed to connect to MetaMask") &&
        !error.stack?.includes("metamask") &&
        !error.stack?.includes("chrome-extension")) {
      console.error("App error:", error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
          <div className="text-center p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Something went wrong
            </h2>
            <p className="text-gray-600 mb-4">
              An unexpected error occurred. Please refresh the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}