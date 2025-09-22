"use client";

import React, { useState, Suspense, lazy } from "react";
import LandingPage from "./LandingPage";
import { OptimizedLoading, LazyComponentWrapper, MapLoader } from "../ui/optimized-loading";
import { IntelligentPreloader, ResourceHints } from "../optimization/PerformanceOptimizer";

// Lazy load heavy components to improve initial load time
const LazyResearchWorkflow = lazy(() => import("./ResearchWorkflow"));
const LazyChatInterface = lazy(() => import("../chat/ChatInterface"));

// Use the full map component with proper lazy loading
const LazyMapComponent = lazy(() => import("../map/LazyMapComponent"));

type ViewType = "landing" | "research" | "chat";

const StudioApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>("landing");
  const [initialChatMessage, setInitialChatMessage] = useState<string>("");

  const navigateToResearch = () => {
    setInitialChatMessage(""); // Clear any initial message
    setCurrentView("research");
  };

  const navigateToChat = (message?: string) => {
    if (message) {
      setInitialChatMessage(message);
    }
    setCurrentView("chat");
  };

  const navigateToLanding = () => {
    setInitialChatMessage(""); // Clear any initial message
    setCurrentView("landing");
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case "landing":
        return (
          <LandingPage
            onNavigateToResearch={navigateToResearch}
            onNavigateToChat={navigateToChat}
          />
        );
      case "research":
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
              <div className="text-center">
                <OptimizedLoading type="pulse" size="lg" />
                <p className="mt-4 text-gray-600">Loading Research Workspace...</p>
              </div>
            </div>
          }>
            <LazyResearchWorkflow
              onNavigateBack={navigateToLanding}
              onNavigateToChat={navigateToChat}
            />
          </Suspense>
        );
      case "chat":
        return (
          <div className="min-h-screen bg-gray-900 dark:bg-gray-900">
            {/* Header for Chat */}
            <div className="border-b border-gray-700 bg-gray-800 dark:bg-gray-800 dark:border-gray-700">
              <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={navigateToLanding}
                      className="text-gray-400 hover:text-gray-100 hover:bg-gray-800 px-2 py-1 rounded flex items-center text-sm"
                    >
                      ← Back to Studio
                    </button>
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm">💬</span>
                      </div>
                      <div>
                        <h1 className="text-lg font-semibold text-gray-100">BiteBase Intelligence</h1>
                        <p className="text-sm text-gray-400">Restaurant Intelligence Chat with Map</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={navigateToResearch}
                      className="text-gray-400 hover:text-gray-100 border border-gray-600 hover:border-orange-500 hover:bg-gray-800 px-3 py-1 rounded text-sm"
                    >
                      Switch to Research
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Map and Chat Layout */}
            <div className="h-[calc(100vh-80px)] flex flex-col max-w-full mx-auto px-2 sm:px-3 overflow-hidden bg-gray-900 dark:bg-gray-900">
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-3 lg:gap-4 min-h-0 overflow-hidden p-4">
                {/* Map Component - Takes up 2/3 of the space */}
                <div className="lg:col-span-2 min-h-0 overflow-hidden">
                  <Suspense fallback={
                    <div className="w-full h-full bg-gray-800 dark:bg-gray-800 rounded-lg">
                      <MapLoader message="Loading interactive map..." />
                    </div>
                  }>
                    <LazyMapComponent />
                  </Suspense>
                </div>
                
                {/* Chat Interface - Takes up 1/3 of the space */}
                <div className="lg:col-span-1 min-h-0 overflow-hidden">
                  <Suspense fallback={
                    <div className="w-full h-full flex items-center justify-center bg-gray-800 dark:bg-gray-800 rounded-lg border border-gray-700">
                      <div className="text-center">
                        <OptimizedLoading type="bars" size="md" />
                        <p className="mt-2 text-sm text-gray-400">Loading Chat...</p>
                      </div>
                    </div>
                  }>
                    <LazyChatInterface initialMessage={initialChatMessage} />
                  </Suspense>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <LandingPage
            onNavigateToResearch={navigateToResearch}
            onNavigateToChat={navigateToChat}
          />
        );
    }
  };

  return (
    <div className="min-h-screen">
      <ResourceHints />
      <IntelligentPreloader />
      {renderCurrentView()}
    </div>
  );
};

export default StudioApp;