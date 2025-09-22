/**
 * Core types and interfaces for the BiteBase AI Agent System
 */

import { z } from "zod";

// Base Agent Types
export interface AgentConfig {
  id: string;
  name: string;
  description: string;
  capabilities: string[];
  mcpServers: string[];
  maxRetries: number;
  timeout: number;
}

export interface AgentExecutionContext {
  sessionId: string;
  userId?: string;
  requestId: string;
  timestamp: Date;
  parameters: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface AgentExecutionResult {
  success: boolean;
  data?: any;
  error?: string;
  metadata?: Record<string, any>;
  executionTime: number;
  agentId: string;
}

// Task Management
export interface DelegationTask {
  id: string;
  type: string;
  priority: "low" | "medium" | "high" | "critical";
  assignedAgent: string;
  parameters: Record<string, any>;
  dependencies?: string[];
  status: "pending" | "in_progress" | "completed" | "failed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
  result?: AgentExecutionResult;
}

// Research Context Schema
export const ResearchContextSchema = z.object({
  sessionId: z.string(),
  restaurantType: z.string().optional(),
  cuisineType: z.string().optional(),
  location: z.object({
    address: z.string(),
    lat: z.number(),
    lng: z.number(),
    radius: z.number().default(1000), // meters
  }),
  budget: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
    currency: z.string().default("THB"),
  }).optional(),
  targetCustomers: z.array(z.string()).optional(),
  businessModel: z.enum(["dine_in", "delivery", "takeaway", "hybrid"]).default("hybrid"),
  analysisScope: z.array(z.enum(["product", "place", "price", "promotion"])).default(["product", "place", "price", "promotion"]),
  timeframe: z.object({
    start: z.date().optional(),
    end: z.date().optional(),
  }).optional(),
});

export type ResearchContext = z.infer<typeof ResearchContextSchema>;

// Agent State Schema
export const AgentStateSchema = z.object({
  sessionId: z.string(),
  currentStep: z.string(),
  researchContext: ResearchContextSchema,
  tasks: z.array(z.object({
    id: z.string(),
    type: z.string(),
    status: z.enum(["pending", "in_progress", "completed", "failed"]),
    assignedAgent: z.string(),
    result: z.any().optional(),
    error: z.string().optional(),
  })),
  results: z.record(z.string(), z.any()).default({}),
  errors: z.array(z.string()).default([]),
  metadata: z.record(z.string(), z.any()).default({}),
  progress: z.object({
    completed: z.number().default(0),
    total: z.number().default(0),
    percentage: z.number().default(0),
  }),
  status: z.enum(["initializing", "planning", "executing", "completed", "failed"]).default("initializing"),
});

export type AgentState = z.infer<typeof AgentStateSchema>;

// Specialized Agent Results
export interface ProductAnalysisResult {
  menuAnalysis: {
    popularDishes: Array<{
      name: string;
      category: string;
      avgPrice: number;
      popularity: number;
      profitability: number;
    }>;
    priceRanges: Record<string, { min: number; max: number; avg: number }>;
    seasonalTrends: Array<{
      period: string;
      trendingItems: string[];
      decliningItems: string[];
    }>;
  };
  competitorAnalysis: {
    directCompetitors: Array<{
      name: string;
      distance: number;
      priceRange: string;
      rating: number;
      specialties: string[];
    }>;
    marketGaps: string[];
    pricingOpportunities: string[];
  };
  recommendations: {
    menuSuggestions: string[];
    pricingStrategy: string;
    differentiationPoints: string[];
  };
}

export interface PlaceAnalysisResult {
  locationScoring: {
    overall: number;
    factors: {
      footTraffic: number;
      accessibility: number;
      competition: number;
      demographics: number;
      rentCost: number;
    };
  };
  competitorDensity: {
    within500m: number;
    within1km: number;
    within2km: number;
    saturationLevel: "low" | "medium" | "high";
  };
  demographics: {
    populationDensity: number;
    ageGroups: Record<string, number>;
    incomeLevel: "low" | "medium" | "high";
    lifestyle: string[];
  };
  accessibility: {
    walkingScore: number;
    drivingScore: number;
    publicTransportScore: number;
    parkingAvailability: "limited" | "moderate" | "abundant";
  };
  recommendations: {
    optimalLocations: Array<{
      address: string;
      score: number;
      reasons: string[];
    }>;
    locationStrategy: string;
    riskFactors: string[];
  };
}

export interface PriceAnalysisResult {
  revenueForecasting: {
    monthly: Array<{
      month: string;
      projected: number;
      confidence: number;
    }>;
    seasonal: Record<string, number>;
    breakEvenAnalysis: {
      fixedCosts: number;
      variableCosts: number;
      breakEvenPoint: number;
      timeToBreakEven: number;
    };
  };
  pricingOptimization: {
    optimalPricePoints: Record<string, number>;
    elasticityAnalysis: Record<string, number>;
    competitivePricing: Record<string, { min: number; max: number; recommended: number }>;
  };
  profitAnalysis: {
    grossMargin: number;
    netMargin: number;
    dishProfitability: Array<{
      dish: string;
      margin: number;
      volume: number;
      totalProfit: number;
    }>;
  };
  recommendations: {
    pricingStrategy: string;
    menuEngineering: string[];
    costOptimization: string[];
  };
}

export interface PromotionAnalysisResult {
  sentimentAnalysis: {
    overallSentiment: number;
    aspectSentiments: Record<string, number>;
    commonComplaints: string[];
    commonPraises: string[];
  };
  customerSegmentation: {
    segments: Array<{
      name: string;
      size: number;
      characteristics: string[];
      preferences: string[];
      spendingPattern: string;
    }>;
  };
  marketingOpportunities: {
    seasonalCampaigns: Array<{
      season: string;
      opportunity: string;
      expectedROI: number;
    }>;
    socialMediaStrategy: {
      platforms: string[];
      contentTypes: string[];
      postingFrequency: string;
    };
    promotionalStrategies: string[];
  };
  recommendations: {
    targetAudience: string;
    marketingChannels: string[];
    campaignIdeas: string[];
    budgetAllocation: Record<string, number>;
  };
}

// Comprehensive Analysis Result
export interface ComprehensiveAnalysisResult {
  sessionId: string;
  researchContext: ResearchContext;
  executionSummary: {
    totalExecutionTime: number;
    tasksCompleted: number;
    tasksTotal: number;
    successRate: number;
  };
  productAnalysis?: ProductAnalysisResult;
  placeAnalysis?: PlaceAnalysisResult;
  priceAnalysis?: PriceAnalysisResult;
  promotionAnalysis?: PromotionAnalysisResult;
  overallRecommendations: {
    viabilityScore: number;
    keySuccessFactors: string[];
    majorRisks: string[];
    actionPlan: Array<{
      phase: string;
      actions: string[];
      timeline: string;
      priority: "high" | "medium" | "low";
    }>;
  };
  generatedAt: Date;
}
