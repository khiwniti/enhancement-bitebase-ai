/**
 * Deep Agent Integration - Connects deep agents with BiteBase AI
 * Provides seamless integration between deep agent system and existing architecture
 */

import { EnhancedMarketResearchAgent, MarketResearchResult } from "./enhanced-market-research-agent";
import { DeepResearchContext } from "./deep-agent-state";
import { BaseAgent } from "./base-agent";
import { ProductAgent } from "./product-agent";
import { PlaceAgent } from "./place-agent";
import { PriceAgent } from "./price-agent";
import { PromotionAgent } from "./promotion-agent";

export interface DeepAgentConfig {
  openaiApiKey: string;
  modelName?: string;
  enableLogging?: boolean;
}

export interface BiteBaseResearchRequest {
  restaurantType: string;
  cuisine: string;
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  businessModel: "fast_casual" | "fine_dining" | "quick_service" | "cafe" | "food_truck" | "delivery_only";
  budget: {
    min: number;
    max: number;
    currency: string;
  };
  priorityAreas: ("product" | "place" | "price" | "promotion")[];
  analysisDepth: "basic" | "standard" | "comprehensive";
  targetCustomers?: string[];
  timeline?: string;
  specialRequirements?: string[];
}

/**
 * Deep Agent Integration Manager
 * Orchestrates deep agent workflows within BiteBase AI ecosystem
 */
export class DeepAgentIntegration {
  private config: DeepAgentConfig;
  private agentRegistry: Map<string, BaseAgent>;
  private researchAgent: EnhancedMarketResearchAgent;

  constructor(config: DeepAgentConfig) {
    this.config = config;
    this.agentRegistry = new Map();
    
    // Initialize specialized agents
    this.initializeAgentRegistry();
    
    // Create enhanced research agent
    this.researchAgent = new EnhancedMarketResearchAgent(
      config.openaiApiKey,
      this.agentRegistry,
      config.modelName
    );

    if (config.enableLogging) {
      console.log("🤖 Deep Agent Integration initialized");
      console.log(`📋 Registered agents: ${Array.from(this.agentRegistry.keys()).join(', ')}`);
    }
  }

  /**
   * Initialize the agent registry with specialized agents
   */
  private initializeAgentRegistry(): void {
    // Register specialized agents
    this.agentRegistry.set("product", new ProductAgent());
    this.agentRegistry.set("place", new PlaceAgent());
    this.agentRegistry.set("price", new PriceAgent());
    this.agentRegistry.set("promotion", new PromotionAgent());

    if (this.config.enableLogging) {
      console.log(`✅ Initialized ${this.agentRegistry.size} specialized agents`);
    }
  }

  /**
   * Execute comprehensive market research using deep agents
   */
  async executeMarketResearch(request: BiteBaseResearchRequest): Promise<MarketResearchResult> {
    const startTime = Date.now();
    
    if (this.config.enableLogging) {
      console.log("🚀 Starting Deep Agent Market Research");
      console.log(`📍 Location: ${request.location.address}`);
      console.log(`🍽️ Restaurant: ${request.restaurantType} - ${request.cuisine}`);
      console.log(`📊 Analysis Depth: ${request.analysisDepth}`);
      console.log(`🎯 Priority Areas: ${request.priorityAreas.join(', ')}`);
    }

    try {
      // Convert request to deep research context
      const researchContext = this.convertToResearchContext(request);
      
      // Execute research using enhanced agent
      const result = await this.researchAgent.executeResearch(researchContext);
      
      const executionTime = Date.now() - startTime;
      
      if (this.config.enableLogging) {
        console.log("✅ Market research completed successfully");
        console.log(`⏱️ Total execution time: ${executionTime}ms`);
        console.log(`📁 Files generated: ${Object.keys(result.files).length}`);
        console.log(`📈 Progress: ${result.progress}%`);
        console.log(`💡 Key insights: ${result.findings.keyInsights.length}`);
        console.log(`📋 Recommendations: ${result.findings.recommendations.length}`);
      }

      return result;
    } catch (error) {
      console.error("❌ Deep agent market research failed:", error);
      throw error;
    }
  }

  /**
   * Convert BiteBase request to deep research context
   */
  private convertToResearchContext(request: BiteBaseResearchRequest): DeepResearchContext {
    return {
      sessionId: `session_${Date.now()}`,
      restaurantType: request.restaurantType,
      cuisine: request.cuisine,
      location: {
        address: request.location.address,
        lat: request.location.coordinates?.lat || 0,
        lng: request.location.coordinates?.lng || 0,
        radius: 5, // Default 5km radius
      },
      businessModel: this.mapBusinessModel(request.businessModel),
      budget: request.budget,
      priorityAreas: request.priorityAreas,
      analysisDepth: this.mapAnalysisDepth(request.analysisDepth),
      targetCustomers: request.targetCustomers || [
        "Local residents",
        "Office workers",
        "Tourists",
        "Students",
        "Families"
      ],
      mcpServers: [
        "tavily",
        "puppeteer",
        "github",
        "context7"
      ],
      timeframe: {
        start: new Date(),
        end: new Date(Date.now() + (6 * 30 * 24 * 60 * 60 * 1000)), // 6 months from now
      },
    };
  }

  /**
   * Get available agents and their capabilities
   */
  getAgentCapabilities(): Record<string, string[]> {
    const capabilities: Record<string, string[]> = {};
    
    // Convert to array first to avoid iteration issues
    const agents = Array.from(this.agentRegistry.entries());
    for (const [agentType, agent] of agents) {
      // Get agent capabilities or use defaults
      if ('getCapabilities' in agent && typeof agent.getCapabilities === 'function') {
        capabilities[agentType] = agent.getCapabilities();
      } else {
        // Default capabilities based on agent type
        capabilities[agentType] = this.getDefaultCapabilities(agentType);
      }
    }
    
    return capabilities;
  }

  /**
   * Get default capabilities for agent types
   */
  private getDefaultCapabilities(agentType: string): string[] {
    const defaultCapabilities: Record<string, string[]> = {
      product: [
        "Menu analysis",
        "Pricing research", 
        "Competitive analysis",
        "Product positioning"
      ],
      place: [
        "Location analysis",
        "Demographics research",
        "Foot traffic analysis", 
        "Market penetration"
      ],
      price: [
        "Pricing optimization",
        "Revenue forecasting",
        "Cost analysis",
        "Financial modeling"
      ],
      promotion: [
        "Marketing analysis",
        "Customer sentiment",
        "Promotional strategies",
        "Brand positioning"
      ],
    };
    
    return defaultCapabilities[agentType] || ["General analysis"];
  }

  /**
   * Map business model from request to deep agent format
   */
  private mapBusinessModel(businessModel: string): "dine_in" | "delivery" | "takeaway" | "hybrid" {
    const mapping: Record<string, "dine_in" | "delivery" | "takeaway" | "hybrid"> = {
      "fast_casual": "hybrid",
      "fine_dining": "dine_in",
      "quick_service": "takeaway",
      "cafe": "hybrid",
      "food_truck": "takeaway",
      "delivery_only": "delivery",
    };
    
    return mapping[businessModel] || "hybrid";
  }

  /**
   * Map analysis depth from request to deep agent format
   */
  private mapAnalysisDepth(analysisDepth: string): "basic" | "comprehensive" | "deep" {
    const mapping: Record<string, "basic" | "comprehensive" | "deep"> = {
      "basic": "basic",
      "standard": "comprehensive",
      "comprehensive": "deep",
    };
    
    return mapping[analysisDepth] || "comprehensive";
  }

  /**
   * Validate research request
   */
  validateRequest(request: BiteBaseResearchRequest): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required fields validation
    if (!request.restaurantType) errors.push("Restaurant type is required");
    if (!request.cuisine) errors.push("Cuisine is required");
    if (!request.location?.address) errors.push("Location address is required");
    if (!request.businessModel) errors.push("Business model is required");
    if (!request.budget?.min || !request.budget?.max) errors.push("Budget range is required");
    if (!request.priorityAreas?.length) errors.push("At least one priority area is required");
    if (!request.analysisDepth) errors.push("Analysis depth is required");

    // Business logic validation
    if (request.budget?.min >= request.budget?.max) {
      errors.push("Budget minimum must be less than maximum");
    }

    if (request.priorityAreas?.length > 4) {
      errors.push("Maximum 4 priority areas allowed");
    }

    const validPriorityAreas = ["product", "place", "price", "promotion"];
    const invalidAreas = request.priorityAreas?.filter(area => !validPriorityAreas.includes(area));
    if (invalidAreas?.length) {
      errors.push(`Invalid priority areas: ${invalidAreas.join(', ')}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Create a demo research request for testing
   */
  static createDemoRequest(): BiteBaseResearchRequest {
    return {
      restaurantType: "Fast Casual Italian",
      cuisine: "Italian",
      location: {
        address: "123 Main Street, Downtown",
        city: "San Francisco",
        state: "California",
        country: "United States",
        coordinates: {
          lat: 37.7749,
          lng: -122.4194,
        },
      },
      businessModel: "fast_casual",
      budget: {
        min: 150000,
        max: 300000,
        currency: "USD",
      },
      priorityAreas: ["product", "place", "price", "promotion"],
      analysisDepth: "comprehensive",
      targetCustomers: [
        "Young professionals",
        "Local residents",
        "Lunch crowd",
        "Dinner families",
      ],
      timeline: "6 months",
      specialRequirements: [
        "Sustainable ingredients focus",
        "Quick service model",
        "Delivery optimization",
      ],
    };
  }

  /**
   * Generate summary report from research results
   */
  generateSummaryReport(result: MarketResearchResult): string {
    const { findings, researchContext, executionTime, progress } = result;

    const report = `
# BiteBase AI Market Research Report

## Executive Summary
${findings.executiveSummary}

## Restaurant Concept
- **Type**: ${researchContext.restaurantType}
- **Cuisine**: ${researchContext.cuisine}
- **Location**: ${researchContext.location.address}
- **Business Model**: ${researchContext.businessModel}
- **Budget Range**: ${researchContext.budget.currency} ${researchContext.budget.min.toLocaleString()} - ${researchContext.budget.max.toLocaleString()}

## Key Insights
${findings.keyInsights.map(insight => `- ${insight}`).join('\n')}

## Strategic Recommendations
${findings.recommendations.map(rec => `- ${rec}`).join('\n')}

## Risk Assessment
${findings.riskAssessment.map(risk => `- ${risk}`).join('\n')}

## Implementation Plan
${findings.implementationPlan.map(step => `- ${step}`).join('\n')}

## Research Metrics
- **Analysis Depth**: ${researchContext.analysisDepth}
- **Priority Areas**: ${researchContext.priorityAreas.join(', ')}
- **Execution Time**: ${(executionTime / 1000).toFixed(2)} seconds
- **Completion**: ${progress}%
- **Files Generated**: ${Object.keys(result.files).length}

---
*Generated by BiteBase AI Deep Agent System*
    `.trim();

    return report;
  }

  /**
   * Export research data for external analysis
   */
  exportResearchData(result: MarketResearchResult): {
    metadata: object;
    findings: object;
    rawFiles: Record<string, string>;
    analytics: object;
  } {
    return {
      metadata: {
        sessionId: result.sessionId,
        researchContext: result.researchContext,
        executionTime: result.executionTime,
        progress: result.progress,
        success: result.success,
        timestamp: new Date().toISOString(),
      },
      findings: result.findings,
      rawFiles: result.files,
      analytics: {
        insightCount: result.findings.keyInsights.length,
        recommendationCount: result.findings.recommendations.length,
        riskCount: result.findings.riskAssessment.length,
        implementationSteps: result.findings.implementationPlan.length,
        fileCount: Object.keys(result.files).length,
        avgFileSize: Object.values(result.files).reduce((sum, content) => sum + content.length, 0) / Object.keys(result.files).length,
      },
    };
  }
}
