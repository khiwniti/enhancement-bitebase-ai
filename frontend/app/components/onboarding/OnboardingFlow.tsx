"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  MapPin,
  Users,
  DollarSign,
  TrendingUp,
  Coffee,
  Pizza,
  Utensils,
  ChefHat,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Sparkles,
  Target,
  BarChart3,
} from "lucide-react";

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
}

interface OnboardingData {
  businessType: string;
  location: string;
  budget: string;
  goals: string[];
}

const businessTypes = [
  { id: "cafe", name: "Cafe & Coffee Shop", icon: Coffee, color: "from-amber-500 to-orange-600" },
  { id: "restaurant", name: "Restaurant", icon: Utensils, color: "from-blue-500 to-indigo-600" },
  { id: "fastfood", name: "Fast Food", icon: Pizza, color: "from-red-500 to-pink-600" },
  { id: "finedining", name: "Fine Dining", icon: ChefHat, color: "from-purple-500 to-violet-600" },
];

const budgetRanges = [
  { id: "startup", name: "Startup", range: "$10K - $50K", description: "Getting started" },
  { id: "small", name: "Small Business", range: "$50K - $200K", description: "Established local" },
  { id: "medium", name: "Medium Business", range: "$200K - $1M", description: "Multi-location" },
  { id: "enterprise", name: "Enterprise", range: "$1M+", description: "Large scale" },
];

const goals = [
  { id: "location", name: "Find Best Location", icon: MapPin, description: "Identify optimal spots" },
  { id: "competition", name: "Analyze Competition", icon: BarChart3, description: "Understand market" },
  { id: "pricing", name: "Optimize Pricing", icon: DollarSign, description: "Maximize revenue" },
  { id: "growth", name: "Plan Expansion", icon: TrendingUp, description: "Scale your business" },
  { id: "customers", name: "Understand Customers", icon: Users, description: "Target demographics" },
  { id: "menu", name: "Menu Optimization", icon: Target, description: "Perfect offerings" },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    businessType: "",
    location: "",
    budget: "",
    goals: [],
  });

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const toggleGoal = (goalId: string) => {
    setData(prev => ({
      ...prev,
      goals: prev.goals.includes(goalId)
        ? prev.goals.filter(g => g !== goalId)
        : [...prev.goals, goalId]
    }));
  };

  const canProceed = () => {
    switch (step) {
      case 1: return data.businessType !== "";
      case 2: return data.location !== "";
      case 3: return data.budget !== "";
      case 4: return data.goals.length > 0;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg"
          >
            <Sparkles className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to BiteBase Intelligence</h1>
          <p className="text-gray-600">Let's set up your restaurant market research dashboard</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Step {step} of {totalSteps}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Steps */}
        <Card className="card-modern">
          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              {/* Step 1: Business Type */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">What type of business are you planning?</h2>
                  <p className="text-gray-600 mb-6">Choose the category that best describes your restaurant concept</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {businessTypes.map((type) => (
                      <motion.div
                        key={type.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Card
                          className={`cursor-pointer transition-all duration-200 ${
                            data.businessType === type.id
                              ? "ring-2 ring-blue-500 bg-blue-50"
                              : "hover:shadow-md"
                          }`}
                          onClick={() => setData({ ...data, businessType: type.id })}
                        >
                          <CardContent className="p-6">
                            <div className="flex items-center space-x-4">
                              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${type.color} flex items-center justify-center`}>
                                <type.icon className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900">{type.name}</h3>
                                {data.businessType === type.id && (
                                  <CheckCircle className="w-5 h-5 text-blue-500 mt-1" />
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Location */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Where are you looking to open?</h2>
                  <p className="text-gray-600 mb-6">Enter a city, neighborhood, or specific address</p>
                  
                  <div className="space-y-4">
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="e.g., Downtown Seattle, WA"
                        value={data.location}
                        onChange={(e) => setData({ ...data, location: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <p className="text-sm text-gray-500">
                      💡 Tip: Be as specific as possible for better market analysis
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Budget */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">What's your investment budget?</h2>
                  <p className="text-gray-600 mb-6">This helps us tailor recommendations to your scale</p>
                  
                  <div className="space-y-3">
                    {budgetRanges.map((budget) => (
                      <motion.div
                        key={budget.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <Card
                          className={`cursor-pointer transition-all duration-200 ${
                            data.budget === budget.id
                              ? "ring-2 ring-blue-500 bg-blue-50"
                              : "hover:shadow-md"
                          }`}
                          onClick={() => setData({ ...data, budget: budget.id })}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold text-gray-900">{budget.name}</h3>
                                <p className="text-sm text-gray-600">{budget.description}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-gray-900">{budget.range}</p>
                                {data.budget === budget.id && (
                                  <CheckCircle className="w-5 h-5 text-blue-500 ml-auto mt-1" />
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 4: Goals */}
              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">What are your main goals?</h2>
                  <p className="text-gray-600 mb-6">Select all that apply - we'll customize your dashboard accordingly</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {goals.map((goal) => (
                      <motion.div
                        key={goal.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Card
                          className={`cursor-pointer transition-all duration-200 ${
                            data.goals.includes(goal.id)
                              ? "ring-2 ring-blue-500 bg-blue-50"
                              : "hover:shadow-md"
                          }`}
                          onClick={() => toggleGoal(goal.id)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center space-x-3">
                              <goal.icon className="w-5 h-5 text-blue-600" />
                              <div className="flex-1">
                                <h3 className="font-medium text-gray-900">{goal.name}</h3>
                                <p className="text-sm text-gray-600">{goal.description}</p>
                              </div>
                              {data.goals.includes(goal.id) && (
                                <CheckCircle className="w-5 h-5 text-blue-500" />
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                  
                  {data.goals.length > 0 && (
                    <div className="mt-4">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        {data.goals.length} goal{data.goals.length !== 1 ? 's' : ''} selected
                      </Badge>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 1}
            className="flex items-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 flex items-center"
          >
            {step === totalSteps ? "Complete Setup" : "Continue"}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
};
