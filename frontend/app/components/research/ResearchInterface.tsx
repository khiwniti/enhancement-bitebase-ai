"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useResearch, ResearchRequest } from "@/hooks/useResearch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AuthModal } from "@/components/auth/AuthModal";
import {
  MapPin,
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Play,
  Square,
  Loader2,
} from "lucide-react";

export const ResearchInterface: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const {
    isLoading,
    error,
    currentSession,
    startResearch,
    cancelSession,
    startPolling,
    stopPolling,
    clearError,
  } = useResearch();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [researchForm, setResearchForm] = useState<ResearchRequest>({
    location: {
      address: "",
      lat: 13.7563,
      lng: 100.5018,
      radius: 1000,
    },
    cuisineType: "",
    restaurantType: "",
    businessModel: "hybrid",
    analysisScope: ["product", "place", "price", "promotion"],
  });

  // Handle authentication success
  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    // Force a small delay to ensure the auth context updates
    setTimeout(() => {
      // The isAuthenticated state should now be updated
    }, 200);
  };

  // Handle form submission
  const handleStartResearch = async () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    if (!researchForm.location.address) {
      alert("Please enter a location address");
      return;
    }

    const sessionId = await startResearch(researchForm);
    if (sessionId) {
      startPolling(sessionId);
    }
  };

  // Handle cancel research
  const handleCancelResearch = async () => {
    if (currentSession?.sessionId) {
      const success = await cancelSession(currentSession.sessionId);
      if (success) {
        stopPolling();
      }
    }
  };

  // Update form data
  const updateForm = (field: string, value: any) => {
    setResearchForm(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Update location
  const updateLocation = (field: string, value: any) => {
    setResearchForm(prev => ({
      ...prev,
      location: {
        ...prev.location,
        [field]: value,
      },
    }));
  };

  // Format execution time
  const formatExecutionTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    }
    return `${remainingSeconds}s`;
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "running": return "bg-blue-500";
      case "completed": return "bg-green-500";
      case "failed": return "bg-red-500";
      case "cancelled": return "bg-gray-500";
      default: return "bg-gray-400";
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running": return <Loader2 className="w-4 h-4 animate-spin" />;
      case "completed": return <CheckCircle className="w-4 h-4" />;
      case "failed": return <XCircle className="w-4 h-4" />;
      case "cancelled": return <Square className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            BiteBase AI Research
          </h1>
          <p className="text-lg text-gray-600">
            Comprehensive market intelligence for restaurant entrepreneurs
          </p>
          {user && (
            <p className="text-sm text-gray-500 mt-2">
              Welcome back, {user.name || user.email}
            </p>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center text-red-700">
                <XCircle className="w-5 h-5 mr-2" />
                <span>{error}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearError}
                  className="ml-auto text-red-600 hover:text-red-800"
                >
                  Dismiss
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Research Form */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Research Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location Address *
              </label>
              <Input
                placeholder="e.g., Sukhumvit Road, Bangkok"
                value={researchForm.location.address}
                onChange={(e) => updateLocation("address", e.target.value)}
                disabled={currentSession?.status === "running"}
              />
            </div>

            {/* Restaurant Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cuisine Type
                </label>
                <Input
                  placeholder="e.g., Thai, Italian, Japanese"
                  value={researchForm.cuisineType || ""}
                  onChange={(e) => updateForm("cuisineType", e.target.value)}
                  disabled={currentSession?.status === "running"}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Restaurant Type
                </label>
                <Input
                  placeholder="e.g., Casual Dining, Fast Food"
                  value={researchForm.restaurantType || ""}
                  onChange={(e) => updateForm("restaurantType", e.target.value)}
                  disabled={currentSession?.status === "running"}
                />
              </div>
            </div>

            {/* Analysis Scope */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Analysis Scope
              </label>
              <div className="flex flex-wrap gap-2">
                {["product", "place", "price", "promotion"].map((scope) => (
                  <Badge
                    key={scope}
                    variant={researchForm.analysisScope?.includes(scope as any) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      if (currentSession?.status === "running") return;
                      
                      const currentScope = researchForm.analysisScope || [];
                      const newScope = currentScope.includes(scope as any)
                        ? currentScope.filter(s => s !== scope)
                        : [...currentScope, scope as any];
                      updateForm("analysisScope", newScope);
                    }}
                  >
                    {scope.charAt(0).toUpperCase() + scope.slice(1)}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              {!currentSession || currentSession.status !== "running" ? (
                <Button
                  onClick={handleStartResearch}
                  disabled={isLoading || !researchForm.location.address}
                  className="flex items-center"
                >
                  <Play className="w-4 h-4 mr-2" />
                  {isLoading ? "Starting..." : "Start Research"}
                </Button>
              ) : (
                <Button
                  onClick={handleCancelResearch}
                  variant="destructive"
                  className="flex items-center"
                >
                  <Square className="w-4 h-4 mr-2" />
                  Cancel Research
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Research Status */}
        {currentSession && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="w-5 h-5 mr-2" />
                  Research Status
                </div>
                <Badge className={getStatusColor(currentSession.status)}>
                  <div className="flex items-center text-white">
                    {getStatusIcon(currentSession.status)}
                    <span className="ml-1 capitalize">{currentSession.status}</span>
                  </div>
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Progress */}
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Progress: {currentSession.progress.completed}/{currentSession.progress.total} tasks</span>
                  <span>{currentSession.progress.percentage}%</span>
                </div>
                <Progress value={currentSession.progress.percentage} className="w-full" />
              </div>

              {/* Current Step */}
              <div>
                <span className="text-sm font-medium text-gray-700">Current Step: </span>
                <span className="text-sm text-gray-600 capitalize">
                  {currentSession.currentStep.replace(/_/g, " ")}
                </span>
              </div>

              {/* Execution Time */}
              <div>
                <span className="text-sm font-medium text-gray-700">Execution Time: </span>
                <span className="text-sm text-gray-600">
                  {formatExecutionTime(currentSession.executionTime)}
                </span>
              </div>

              {/* Session ID */}
              <div>
                <span className="text-sm font-medium text-gray-700">Session ID: </span>
                <span className="text-sm text-gray-600 font-mono">
                  {currentSession.sessionId}
                </span>
              </div>

              {/* Error */}
              {currentSession.error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-center text-red-700">
                    <XCircle className="w-4 h-4 mr-2" />
                    <span className="text-sm">{currentSession.error}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {currentSession?.status === "completed" && currentSession.result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                Research Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-md">
                <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                  {JSON.stringify(currentSession.result, null, 2)}
                </pre>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
};
