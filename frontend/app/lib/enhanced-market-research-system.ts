/**
 * Enhanced Market Research System - Main orchestration and integration
 * Comprehensive restaurant market research using LangGraph and MCP servers
 */

import { EnhancedSupervisorAgent } from "./agents/enhanced-supervisor-agent";
import { ProductAgent } from "./agents/product-agent";
import { PlaceAgent } from "./agents/place-agent";
import { PriceAgent } from "./agents/price-agent";
import { PromotionAgent } from "./agents/promotion-agent";
import { StatusManagementAgent } from "./agents/status-management-agent";
import { ReportGenerationAgent } from "./agents/report-generation-agent";
import { mcpManager } from "./mcp-manager";
import { ResearchContext, ComprehensiveAnalysisResult } from "./agents/types";

export interface EnhancedResearchRequest {
  location: {
    address: string;
    lat: number;
    lng: number;
    radius?: number;
  };
  restaurantType: string;
  cuisine: string;
  budget: {
    min: number;
    max: number;
  };
  targetCustomers: string[];
  businessModel: 'dine_in' | 'delivery' | 'takeaway' | 'hybrid';
  analysisDepth: 'basic' | 'comprehensive' | 'deep';
  priorityAreas?: ('product' | 'place' | 'price' | 'promotion')[];
  reportFormat?: 'pdf' | 'html' | 'json' | 'all';
  includeVisualizations?: boolean;
  marketingBudget?: number;
  propertyBudget?: {
    min: number;
    max: number;
  };
}

export interface EnhancedResearchResult {
  sessionId: string;
  request: EnhancedResearchRequest;
  analysisResult: ComprehensiveAnalysisResult;
  generatedReport: any;
  processingTime: number;
  confidence: number;
  status: 'completed' | 'partial' | 'failed';
  errors?: string[];
}

export class EnhancedMarketResearchSystem {
  private supervisorAgent: EnhancedSupervisorAgent;
  private productAgent: ProductAgent;
  private placeAgent: PlaceAgent;
  private priceAgent: PriceAgent;
  private promotionAgent: PromotionAgent;
  private statusAgent: StatusManagementAgent;
  private reportAgent: ReportGenerationAgent;
  private initialized: boolean = false;

  constructor() {
    // Initialize all agents
    this.supervisorAgent = new EnhancedSupervisorAgent();
    this.productAgent = new ProductAgent();
    this.placeAgent = new PlaceAgent();
    this.priceAgent = new PriceAgent();
    this.promotionAgent = new PromotionAgent();
    this.statusAgent = new StatusManagementAgent();
    this.reportAgent = new ReportGenerationAgent();
  }

  /**
   * Initialize the enhanced market research system
   */
  public async initialize(): Promise<void> {
    if (this.initialized) return;

    console.log("🚀 Initializing Enhanced Market Research System...");

    try {
      // Initialize MCP manager first
      await mcpManager.initialize();

      // Initialize all agents
      await Promise.all([
        this.supervisorAgent.initialize(),
        this.productAgent.initialize(),
        this.placeAgent.initialize(),
        this.priceAgent.initialize(),
        this.promotionAgent.initialize(),
        this.statusAgent.initialize(),
        this.reportAgent.initialize()
      ]);

      // Register specialized agents with supervisor
      this.supervisorAgent.registerSpecializedAgent('product', this.productAgent);
      this.supervisorAgent.registerSpecializedAgent('place', this.placeAgent);
      this.supervisorAgent.registerSpecializedAgent('price', this.priceAgent);
      this.supervisorAgent.registerSpecializedAgent('promotion', this.promotionAgent);

      this.initialized = true;
      console.log("✅ Enhanced Market Research System initialized successfully");

    } catch (error) {
      console.error("❌ Failed to initialize Enhanced Market Research System:", error);
      throw error;
    }
  }

  /**
   * Conduct comprehensive market research
   */
  public async conductResearch(request: EnhancedResearchRequest): Promise<EnhancedResearchResult> {
    if (!this.initialized) {
      await this.initialize();
    }

    const startTime = Date.now();
    console.log(`🔍 Starting comprehensive market research for ${request.location.address}`);

    try {
      // Create session
      const sessionId = await this.statusAgent.createSession();

      // Set up status monitoring
      const statusCallback = (update: any) => {
        console.log(`📡 Status Update: ${update.agentName} - ${update.message} (${update.progress}%)`);
      };
      const unsubscribe = await this.statusAgent.subscribeToSession(sessionId, statusCallback);

      // Convert request to research context
      const researchContext: ResearchContext = {
        location: request.location,
        restaurantType: request.restaurantType,
        targetCustomers: request.targetCustomers,
        analysisDepth: request.analysisDepth || 'comprehensive',
        priorityAreas: request.priorityAreas || ['product', 'place', 'price', 'promotion']
      };

      // Execute comprehensive analysis using supervisor agent
      const analysisResult = await this.supervisorAgent.executeTask(
        {
          id: `research_${sessionId}`,
          type: "comprehensive_research",
          priority: "high",
          assignedAgent: "enhanced-supervisor",
          parameters: { researchContext },
          status: "pending",
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          sessionId,
          requestId: `req_${Date.now()}`,
          timestamp: new Date(),
          parameters: { researchContext }
        }
      );

      // Generate comprehensive report
      const generatedReport = await this.reportAgent.executeTask(
        {
          id: `report_${sessionId}`,
          type: "report_generation",
          priority: "high",
          assignedAgent: "report-generation",
          parameters: {
            analysisResults: analysisResult,
            reportContext: {
              sessionId,
              reportType: 'detailed_analysis',
              format: request.reportFormat || 'html',
              includeVisualizations: request.includeVisualizations !== false,
              includeRawData: request.analysisDepth === 'deep'
            }
          },
          status: "pending",
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          sessionId,
          requestId: `report_req_${Date.now()}`,
          timestamp: new Date(),
          parameters: {}
        }
      );

      // Update session completion
      await this.statusAgent.updateSessionProgress(sessionId, 100, 'completed');

      // Clean up subscription
      unsubscribe();

      const processingTime = Date.now() - startTime;

      const result: EnhancedResearchResult = {
        sessionId,
        request,
        analysisResult,
        generatedReport,
        processingTime,
        confidence: analysisResult.confidence,
        status: 'completed'
      };

      console.log(`✅ Market research completed successfully in ${processingTime}ms`);
      return result;

    } catch (error) {
      console.error("❌ Market research failed:", error);
      
      return {
        sessionId: 'error',
        request,
        analysisResult: {} as ComprehensiveAnalysisResult,
        generatedReport: null,
        processingTime: Date.now() - startTime,
        confidence: 0,
        status: 'failed',
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }

  /**
   * Get system status and health
   */
  public async getSystemStatus(): Promise<any> {
    return {
      initialized: this.initialized,
      mcpServers: await mcpManager.getServerStatus(),
      agents: {
        supervisor: this.supervisorAgent.getStatus(),
        product: this.productAgent.getStatus(),
        place: this.placeAgent.getStatus(),
        price: this.priceAgent.getStatus(),
        promotion: this.promotionAgent.getStatus(),
        status: this.statusAgent.getStatus(),
        report: this.reportAgent.getStatus()
      },
      activeSessions: this.statusAgent ? await this.getActiveSessions() : []
    };
  }

  /**
   * Get active research sessions
   */
  private async getActiveSessions(): Promise<any[]> {
    // This would return active sessions from the status agent
    return [];
  }

  /**
   * Create a quick market assessment (lighter version)
   */
  public async quickAssessment(request: Partial<EnhancedResearchRequest>): Promise<any> {
    if (!this.initialized) {
      await this.initialize();
    }

    console.log("⚡ Conducting quick market assessment...");

    const quickRequest: EnhancedResearchRequest = {
      location: request.location!,
      restaurantType: request.restaurantType || 'general',
      cuisine: request.cuisine || 'thai',
      budget: request.budget || { min: 50000, max: 200000 },
      targetCustomers: request.targetCustomers || ['general'],
      businessModel: request.businessModel || 'hybrid',
      analysisDepth: 'basic',
      priorityAreas: ['place', 'price'], // Focus on key factors
      reportFormat: 'json',
      includeVisualizations: false
    };

    // Run simplified analysis
    const result = await this.conductResearch(quickRequest);
    
    return {
      locationScore: result.analysisResult.placeAnalysis?.locationScore || 0,
      competitorCount: result.analysisResult.placeAnalysis?.competitorCount || 0,
      estimatedRevenue: result.analysisResult.priceAnalysis?.estimatedRevenue || 0,
      breakEvenPeriod: result.analysisResult.priceAnalysis?.breakEvenPeriod || 0,
      overallRecommendation: this.generateQuickRecommendation(result),
      confidence: result.confidence,
      processingTime: result.processingTime
    };
  }

  /**
   * Generate quick recommendation based on analysis
   */
  private generateQuickRecommendation(result: EnhancedResearchResult): string {
    const locationScore = result.analysisResult.placeAnalysis?.locationScore || 0;
    const confidence = result.confidence;

    if (locationScore >= 8 && confidence >= 0.8) {
      return 'Highly Recommended - Excellent location with strong market potential';
    } else if (locationScore >= 6 && confidence >= 0.6) {
      return 'Recommended - Good location with moderate market potential';
    } else if (locationScore >= 4) {
      return 'Proceed with Caution - Location has challenges that need addressing';
    } else {
      return 'Not Recommended - Consider alternative locations';
    }
  }

  /**
   * Get available MCP servers and their capabilities
   */
  public async getMCPCapabilities(): Promise<any> {
    return await mcpManager.getAvailableCapabilities();
  }

  /**
   * Validate research request
   */
  public validateRequest(request: Partial<EnhancedResearchRequest>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!request.location) {
      errors.push('Location is required');
    } else {
      if (!request.location.address) errors.push('Location address is required');
      if (!request.location.lat || !request.location.lng) errors.push('Location coordinates are required');
    }

    if (!request.restaurantType) {
      errors.push('Restaurant type is required');
    }

    if (!request.cuisine) {
      errors.push('Cuisine type is required');
    }

    if (request.budget && (request.budget.min >= request.budget.max)) {
      errors.push('Budget minimum must be less than maximum');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Cleanup resources
   */
  public async cleanup(): Promise<void> {
    console.log("🧹 Cleaning up Enhanced Market Research System...");
    
    try {
      // Cleanup MCP connections
      await mcpManager.cleanup();
      
      // Reset initialization flag
      this.initialized = false;
      
      console.log("✅ Cleanup completed");
    } catch (error) {
      console.error("❌ Cleanup failed:", error);
    }
  }
}

// Export singleton instance
export const enhancedMarketResearchSystem = new EnhancedMarketResearchSystem();

// Export types for external use
export type {
  EnhancedResearchRequest,
  EnhancedResearchResult
};
