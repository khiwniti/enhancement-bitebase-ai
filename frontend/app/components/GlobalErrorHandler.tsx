"use client";

import { useEffect } from "react";

export function GlobalErrorHandler() {
  useEffect(() => {
    // Handle unhandled promise rejections (like MetaMask errors)
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error = event.reason;
      
      // Filter out MetaMask related errors
      if (error?.message?.includes("MetaMask") || 
          error?.message?.includes("Failed to connect to MetaMask") ||
          error?.stack?.includes("metamask") ||
          error?.stack?.includes("chrome-extension")) {
        console.warn("MetaMask error ignored:", error.message);
        event.preventDefault(); // Prevent the error from being shown
        return;
      }
      
      // Log other errors normally
      console.error("Unhandled promise rejection:", error);
    };

    // Handle runtime errors
    const handleError = (event: ErrorEvent) => {
      const error = event.error;
      
      // Filter out MetaMask related errors
      if (error?.message?.includes("MetaMask") || 
          error?.message?.includes("Failed to connect to MetaMask") ||
          error?.stack?.includes("metamask") ||
          error?.stack?.includes("chrome-extension")) {
        console.warn("MetaMask error ignored:", error.message);
        event.preventDefault(); // Prevent the error from being shown
        return;
      }
      
      // Log other errors normally
      console.error("Runtime error:", error);
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("error", handleError);

    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      window.removeEventListener("error", handleError);
    };
  }, []);

  return null; // This component doesn't render anything
}