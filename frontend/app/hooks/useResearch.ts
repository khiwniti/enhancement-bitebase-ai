"use client";

import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

export interface ResearchRequest {
  restaurantType?: string;
  cuisineType?: string;
  location: {
    address: string;
    lat: number;
    lng: number;
    radius?: number;
  };
  budget?: {
    min?: number;
    max?: number;
    currency?: string;
  };
  targetCustomers?: string[];
  businessModel?: "dine_in" | "delivery" | "takeaway" | "hybrid";
  analysisScope?: ("product" | "place" | "price" | "promotion")[];
}

export interface ResearchSession {
  sessionId: string;
  status: "running" | "completed" | "failed" | "cancelled";
  progress: {
    completed: number;
    total: number;
    percentage: number;
  };
  currentStep: string;
  startTime: number;
  endTime?: number;
  executionTime: number;
  error?: string;
  result?: any;
}

export interface UseResearchReturn {
  // State
  isLoading: boolean;
  error: string | null;
  currentSession: ResearchSession | null;
  
  // Actions
  startResearch: (request: ResearchRequest) => Promise<string | null>;
  getSessionStatus: (sessionId: string) => Promise<ResearchSession | null>;
  cancelSession: (sessionId: string) => Promise<boolean>;
  clearError: () => void;
  
  // Polling
  startPolling: (sessionId: string, interval?: number) => void;
  stopPolling: () => void;
}

export function useResearch(): UseResearchReturn {
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentSession, setCurrentSession] = useState<ResearchSession | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  /**
   * Start a new research session
   */
  const startResearch = useCallback(async (request: ResearchRequest): Promise<string | null> => {
    if (!isAuthenticated) {
      setError("Authentication required");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to start research");
      }

      if (data.success) {
        console.log(`🚀 Research started: ${data.sessionId}`);
        return data.sessionId;
      } else {
        throw new Error(data.error || "Unknown error");
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to start research";
      setError(errorMessage);
      console.error("Start research error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  /**
   * Get session status
   */
  const getSessionStatus = useCallback(async (sessionId: string): Promise<ResearchSession | null> => {
    try {
      const response = await fetch(`/api/research/${sessionId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get session status");
      }

      if (data.success) {
        return data.data as ResearchSession;
      } else {
        throw new Error(data.error || "Unknown error");
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to get session status";
      setError(errorMessage);
      console.error("Get session status error:", err);
      return null;
    }
  }, []);

  /**
   * Cancel a research session
   */
  const cancelSession = useCallback(async (sessionId: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/research/${sessionId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to cancel session");
      }

      if (data.success) {
        console.log(`🛑 Research cancelled: ${sessionId}`);
        
        // Update current session if it matches
        if (currentSession?.sessionId === sessionId) {
          setCurrentSession(prev => prev ? { ...prev, status: "cancelled" } : null);
        }
        
        return true;
      } else {
        throw new Error(data.error || "Unknown error");
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to cancel session";
      setError(errorMessage);
      console.error("Cancel session error:", err);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [currentSession]);

  /**
   * Start polling for session updates
   */
  const startPolling = useCallback((sessionId: string, interval: number = 2000) => {
    // Clear existing polling
    if (pollingInterval) {
      clearInterval(pollingInterval);
    }

    const poll = async () => {
      const session = await getSessionStatus(sessionId);
      if (session) {
        setCurrentSession(session);
        
        // Stop polling if session is complete
        if (session.status === "completed" || session.status === "failed" || session.status === "cancelled") {
          stopPolling();
        }
      }
    };

    // Initial poll
    poll();

    // Set up interval
    const intervalId = setInterval(poll, interval);
    setPollingInterval(intervalId);
  }, [getSessionStatus, pollingInterval]);

  /**
   * Stop polling
   */
  const stopPolling = useCallback(() => {
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
  }, [pollingInterval]);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  return {
    // State
    isLoading,
    error,
    currentSession,
    
    // Actions
    startResearch,
    getSessionStatus,
    cancelSession,
    clearError,
    
    // Polling
    startPolling,
    stopPolling,
  };
}
