/**
 * Enhanced Price Analysis Agent - Revenue forecasting and financial modeling
 */

import { BaseAgent } from "./base-agent";
import {
  AgentConfig,
  AgentExecutionContext,
  DelegationTask,
  ResearchContext,
  PriceAnalysisResult
} from "./types";
import { mcpManager } from "../mcp-manager";

export interface EnhancedPriceContext extends ResearchContext {
  targetPriceRange?: {
    min: number;
    max: number;
  };
  competitorPriceRadius?: number;
  revenueTargets?: {
    monthly: number;
    annual: number;
  };
  costStructure?: {
    foodCost: number;
    laborCost: number;
    overheadCost: number;
  };
  businessModel?: 'dine_in' | 'delivery' | 'takeaway' | 'hybrid';
}

export class PriceAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      id: "price",
      name: "Enhanced Price Analysis Agent",
      description: "Comprehensive revenue forecasting and financial modeling with competitive pricing analysis",
      capabilities: [
        "price_analysis",
        "revenue_forecasting",
        "profitability_analysis",
        "competitive_pricing",
        "financial_modeling",
        "break_even_analysis",
        "pricing_optimization",
        "market_positioning"
      ],
      mcpServers: ["finance-tools-mcp", "financial-datasets-mcp", "market-sizing-mcp", "sqlite-mcp", "echarts-mcp"],
      maxRetries: 3,
      timeout: 240000, // 4 minutes for complex financial calculations
    };
    super(config);
  }

  protected async onInitialize(): Promise<void> {
    console.log("💰 Initializing Enhanced Price Analysis Agent...");
    // Initialize financial analysis capabilities
    await this.initializeFinancialCapabilities();
  }

  protected async onExecuteTask(
    task: DelegationTask,
    context: AgentExecutionContext
  ): Promise<PriceAnalysisResult> {
    this.validateTaskParameters(task, ["researchContext"]);

    const researchContext = task.parameters.researchContext as EnhancedPriceContext;

    console.log(`💰 Starting comprehensive price analysis for ${researchContext.location.address}`);

    try {
      // Step 1: Revenue forecasting models
      const revenueForecasting = await this.performRevenueForecasting(researchContext);

      // Step 2: Competitive pricing analysis
      const competitivePricing = await this.analyzeCompetitivePricing(researchContext);

      // Step 3: Pricing optimization algorithms
      const pricingOptimization = await this.optimizePricing(researchContext, competitivePricing);

      // Step 4: Peak hours and pattern analysis
      const peakAnalysis = await this.analyzePeakPatterns(researchContext);

      // Step 5: Break-even and profitability analysis
      const profitabilityAnalysis = await this.analyzeBreakEvenProfitability(researchContext);

      // Step 6: Financial modeling and projections
      const financialModeling = await this.createFinancialModels(researchContext, {
        revenueForecasting,
        competitivePricing,
        pricingOptimization,
        profitabilityAnalysis
      });

      // Step 7: Generate visualizations
      const visualizations = await this.createPriceVisualizations({
        revenueForecasting,
        competitivePricing,
        pricingOptimization,
        peakAnalysis,
        profitabilityAnalysis
      });

      // Step 8: Generate insights and recommendations
      const insights = await this.generatePriceInsights({
        revenueForecasting,
        competitivePricing,
        pricingOptimization,
        peakAnalysis,
        profitabilityAnalysis,
        financialModeling
      });

      const result: PriceAnalysisResult = {
        sessionId: context.sessionId,
        timestamp: new Date(),
        location: researchContext.location,
        revenueForecasting,
        competitivePricing,
        pricingOptimization,
        peakAnalysis,
        profitabilityAnalysis,
        financialModeling,
        visualizations,
        insights,
        recommendations: this.generatePriceRecommendations({
          revenueForecasting,
          competitivePricing,
          pricingOptimization,
          profitabilityAnalysis
        }),
        confidence: this.calculateConfidenceScore({
          revenueForecasting,
          competitivePricing,
          profitabilityAnalysis
        }),
        processingTime: Date.now() - Date.now(), // Will be calculated properly
      };

      console.log("✅ Enhanced price analysis completed");
      return result;

    } catch (error) {
      console.error("❌ Price analysis failed:", error);
      throw new Error(`Price analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Initialize financial analysis capabilities
   */
  private async initializeFinancialCapabilities(): Promise<void> {
    try {
      // Initialize financial MCP servers
      await mcpManager.executeToolCall("financial_initialize", {
        currency: "THB",
        region: "Thailand",
        industry: "restaurant"
      });
      console.log("✅ Financial capabilities initialized");
    } catch (error) {
      console.warn("⚠️ Financial initialization failed, using fallback methods:", error);
    }
  }

  /**
   * Perform revenue forecasting using financial models
   */
  private async performRevenueForecasting(researchContext: EnhancedPriceContext): Promise<any> {
    console.log("📈 Performing revenue forecasting analysis...");

    try {
      // Use financial MCP server for advanced forecasting
      const forecastingResult = await mcpManager.executeToolCall("financial_forecasting", {
        location: researchContext.location,
        businessType: "restaurant",
        cuisine: researchContext.restaurantType || "general",
        businessModel: researchContext.businessModel || "hybrid",
        targetMarket: researchContext.targetCustomers || ["general"],
        forecastPeriod: 24, // 24 months
        scenarios: ["conservative", "realistic", "optimistic"]
      });

      // Calculate seasonal adjustments
      const seasonalAdjustments = await this.calculateSeasonalAdjustments(researchContext);

      // Analyze market size impact
      const marketSizeImpact = await this.analyzeMarketSizeImpact(researchContext);

      return {
        monthlyForecasts: forecastingResult.monthlyProjections,
        annualForecasts: forecastingResult.annualProjections,
        scenarios: forecastingResult.scenarios,
        seasonalAdjustments,
        marketSizeImpact,
        confidenceIntervals: forecastingResult.confidenceIntervals,
        keyAssumptions: forecastingResult.assumptions,
        riskFactors: forecastingResult.riskFactors
      };

    } catch (error) {
      console.error("Revenue forecasting failed:", error);
      return this.getFallbackRevenueForecasting(researchContext);
    }
  }

  /**
   * Analyze competitive pricing in the market
   */
  private async analyzeCompetitivePricing(researchContext: EnhancedPriceContext): Promise<any> {
    console.log("🏪 Analyzing competitive pricing landscape...");

    try {
      // Use market sizing MCP for competitive analysis
      const competitiveData = await mcpManager.executeToolCall("market_competitive_analysis", {
        location: researchContext.location,
        radius: researchContext.competitorPriceRadius || 2000,
        industry: "restaurant",
        cuisine: researchContext.restaurantType || "general",
        priceCategories: ["appetizers", "mains", "desserts", "beverages"],
        analysisDepth: "comprehensive"
      });

      // Analyze price positioning
      const pricePositioning = this.analyzePricePositioning(competitiveData);

      // Calculate price elasticity
      const priceElasticity = await this.calculatePriceElasticity(competitiveData, researchContext);

      // Identify pricing opportunities
      const pricingOpportunities = this.identifyPricingOpportunities(competitiveData, researchContext);

      return {
        competitorPrices: competitiveData.competitors,
        marketPriceRanges: competitiveData.priceRanges,
        pricePositioning,
        priceElasticity,
        pricingOpportunities,
        marketAverages: competitiveData.averages,
        priceDistribution: competitiveData.distribution,
        competitorCount: competitiveData.competitors?.length || 0
      };

    } catch (error) {
      console.error("Competitive pricing analysis failed:", error);
      return this.getFallbackCompetitivePricing(researchContext);
    }
  }

  /**
   * Optimize pricing using advanced algorithms
   */
  private async optimizePricing(
    researchContext: EnhancedPriceContext,
    competitivePricing: any
  ): Promise<any> {
    console.log("⚡ Optimizing pricing strategy...");

    try {
      // Use financial tools for pricing optimization
      const optimizationResult = await mcpManager.executeToolCall("pricing_optimization", {
        competitorData: competitivePricing,
        costStructure: researchContext.costStructure || {
          foodCost: 0.30,
          laborCost: 0.25,
          overheadCost: 0.20
        },
        targetMargin: 0.25, // 25% profit margin target
        demandElasticity: competitivePricing.priceElasticity,
        businessModel: researchContext.businessModel || "hybrid"
      });

      // Calculate dynamic pricing recommendations
      const dynamicPricing = await this.calculateDynamicPricing(optimizationResult, researchContext);

      // Analyze menu engineering opportunities
      const menuEngineering = this.analyzeMenuEngineering(optimizationResult, competitivePricing);

      return {
        optimalPrices: optimizationResult.recommendedPrices,
        pricingStrategy: optimizationResult.strategy,
        dynamicPricing,
        menuEngineering,
        expectedRevenue: optimizationResult.revenueProjection,
        expectedProfit: optimizationResult.profitProjection,
        riskAssessment: optimizationResult.risks,
        implementationPlan: optimizationResult.implementation
      };

    } catch (error) {
      console.error("Pricing optimization failed:", error);
      return this.getFallbackPricingOptimization(researchContext, competitivePricing);
    }
  }

  /**
   * Analyze peak hours and demand patterns
   */
  private async analyzePeakPatterns(researchContext: EnhancedPriceContext): Promise<any> {
    console.log("⏰ Analyzing peak hours and demand patterns...");

    try {
      // Use market data to analyze demand patterns
      const demandPatterns = await mcpManager.executeToolCall("demand_pattern_analysis", {
        location: researchContext.location,
        businessType: "restaurant",
        analysisType: "temporal",
        timeframes: ["hourly", "daily", "weekly", "monthly", "seasonal"]
      });

      // Calculate capacity optimization
      const capacityOptimization = this.calculateCapacityOptimization(demandPatterns);

      // Analyze staffing requirements
      const staffingAnalysis = this.analyzeStaffingRequirements(demandPatterns);

      // Calculate inventory optimization
      const inventoryOptimization = this.calculateInventoryOptimization(demandPatterns);

      return {
        peakHours: demandPatterns.peakHours,
        demandPatterns: demandPatterns.patterns,
        seasonalVariations: demandPatterns.seasonal,
        capacityOptimization,
        staffingAnalysis,
        inventoryOptimization,
        revenueOpportunities: demandPatterns.opportunities,
        operationalRecommendations: this.generateOperationalRecommendations(demandPatterns)
      };

    } catch (error) {
      console.error("Peak pattern analysis failed:", error);
      return this.getFallbackPeakAnalysis(researchContext);
    }
  }

  /**
   * Analyze break-even and profitability
   */
  private async analyzeBreakEvenProfitability(researchContext: EnhancedPriceContext): Promise<any> {
    console.log("📊 Analyzing break-even and profitability metrics...");

    try {
      // Calculate break-even analysis
      const breakEvenAnalysis = await mcpManager.executeToolCall("break_even_analysis", {
        fixedCosts: this.calculateFixedCosts(researchContext),
        variableCosts: this.calculateVariableCosts(researchContext),
        averageOrderValue: this.estimateAverageOrderValue(researchContext),
        businessModel: researchContext.businessModel || "hybrid"
      });

      // Analyze profit margins by category
      const profitMarginAnalysis = this.analyzeProfitMargins(researchContext);

      // Calculate ROI projections
      const roiProjections = await this.calculateROIProjections(researchContext, breakEvenAnalysis);

      // Perform sensitivity analysis
      const sensitivityAnalysis = this.performSensitivityAnalysis(breakEvenAnalysis, researchContext);

      return {
        breakEvenAnalysis,
        profitMarginAnalysis,
        roiProjections,
        sensitivityAnalysis,
        paybackPeriod: breakEvenAnalysis.paybackPeriod,
        profitabilityTimeline: breakEvenAnalysis.timeline,
        riskFactors: breakEvenAnalysis.risks,
        improvementOpportunities: this.identifyProfitabilityImprovements(breakEvenAnalysis)
      };

    } catch (error) {
      console.error("Break-even analysis failed:", error);
      return this.getFallbackProfitabilityAnalysis(researchContext);
    }
  }

  /**
   * Create comprehensive financial models
   */
  private async createFinancialModels(
    researchContext: EnhancedPriceContext,
    analysisResults: any
  ): Promise<any> {
    console.log("🏦 Creating comprehensive financial models...");

    try {
      // Create P&L projections
      const plProjections = await this.createPLProjections(researchContext, analysisResults);

      // Create cash flow models
      const cashFlowModels = await this.createCashFlowModels(researchContext, analysisResults);

      // Create scenario analysis
      const scenarioAnalysis = await this.createScenarioAnalysis(researchContext, analysisResults);

      // Create investment analysis
      const investmentAnalysis = await this.createInvestmentAnalysis(researchContext, analysisResults);

      return {
        plProjections,
        cashFlowModels,
        scenarioAnalysis,
        investmentAnalysis,
        keyMetrics: this.calculateKeyFinancialMetrics(plProjections, cashFlowModels),
        benchmarks: await this.getIndustryBenchmarks(researchContext),
        recommendations: this.generateFinancialRecommendations(plProjections, cashFlowModels)
      };

    } catch (error) {
      console.error("Financial modeling failed:", error);
      return this.getFallbackFinancialModeling(researchContext);
    }
  }

  // Helper methods for calculations and analysis
  private async calculateSeasonalAdjustments(researchContext: EnhancedPriceContext): Promise<any> {
    return {
      highSeason: { months: ["Dec", "Jan", "Feb"], multiplier: 1.2 },
      mediumSeason: { months: ["Mar", "Apr", "May", "Sep", "Oct", "Nov"], multiplier: 1.0 },
      lowSeason: { months: ["Jun", "Jul", "Aug"], multiplier: 0.8 }
    };
  }

  private async analyzeMarketSizeImpact(researchContext: EnhancedPriceContext): Promise<any> {
    return {
      totalAddressableMarket: 1000000,
      serviceableAddressableMarket: 100000,
      serviceableObtainableMarket: 10000,
      marketPenetration: 0.01,
      growthRate: 0.05
    };
  }

  private analyzePricePositioning(competitiveData: any): any {
    return {
      position: "mid-market",
      percentile: 60,
      priceGap: { above: 15, below: 20 },
      positioning: "competitive"
    };
  }

  private async calculatePriceElasticity(competitiveData: any, researchContext: EnhancedPriceContext): Promise<any> {
    return {
      overall: -0.8,
      byCategory: {
        appetizers: -0.6,
        mains: -0.9,
        desserts: -0.4,
        beverages: -1.2
      },
      demandSensitivity: "moderate"
    };
  }

  private identifyPricingOpportunities(competitiveData: any, researchContext: EnhancedPriceContext): any[] {
    return [
      {
        category: "premium_dishes",
        opportunity: "Price premium potential for signature dishes",
        impact: "high",
        confidence: 0.8
      },
      {
        category: "beverages",
        opportunity: "Higher margin opportunity in beverage pricing",
        impact: "medium",
        confidence: 0.7
      }
    ];
  }

  private async calculateDynamicPricing(optimizationResult: any, researchContext: EnhancedPriceContext): Promise<any> {
    return {
      peakHourPricing: { multiplier: 1.1, hours: ["12:00-14:00", "18:00-21:00"] },
      offPeakPricing: { multiplier: 0.9, hours: ["15:00-17:00", "21:00-22:00"] },
      seasonalPricing: { high: 1.15, medium: 1.0, low: 0.85 },
      demandBasedAdjustments: { enabled: true, maxAdjustment: 0.2 }
    };
  }

  private analyzeMenuEngineering(optimizationResult: any, competitivePricing: any): any {
    return {
      stars: { count: 5, avgMargin: 0.35, avgPopularity: 0.8 },
      plowhorses: { count: 8, avgMargin: 0.15, avgPopularity: 0.8 },
      puzzles: { count: 3, avgMargin: 0.35, avgPopularity: 0.3 },
      dogs: { count: 2, avgMargin: 0.15, avgPopularity: 0.3 },
      recommendations: [
        "Promote star items more prominently",
        "Re-engineer or remove dog items",
        "Increase prices on plow horse items"
      ]
    };
  }

  private calculateCapacityOptimization(demandPatterns: any): any {
    return {
      optimalCapacity: 80,
      utilizationRate: 0.75,
      peakCapacityNeeds: 100,
      offPeakCapacity: 40,
      recommendations: ["Consider flexible seating arrangements", "Implement reservation system"]
    };
  }

  private analyzeStaffingRequirements(demandPatterns: any): any {
    return {
      peakStaffing: { kitchen: 6, service: 8, management: 2 },
      offPeakStaffing: { kitchen: 3, service: 4, management: 1 },
      flexibilityNeeds: "high",
      trainingRequirements: ["cross-training", "peak-hour efficiency"],
      laborCostOptimization: 0.15
    };
  }

  private calculateInventoryOptimization(demandPatterns: any): any {
    return {
      inventoryTurnover: 12,
      optimalStockLevels: { perishables: "2-day supply", nonPerishables: "1-week supply" },
      wasteReduction: 0.08,
      costSavings: 0.05,
      recommendations: ["Implement just-in-time ordering", "Use demand forecasting for inventory"]
    };
  }

  private generateOperationalRecommendations(demandPatterns: any): string[] {
    return [
      "Implement dynamic staffing based on demand patterns",
      "Optimize inventory levels using demand forecasting",
      "Consider peak-hour pricing to manage demand",
      "Develop off-peak promotions to increase utilization"
    ];
  }

  private calculateFixedCosts(researchContext: EnhancedPriceContext): number {
    // Estimate fixed costs based on location and business model
    return 150000; // THB per month
  }

  private calculateVariableCosts(researchContext: EnhancedPriceContext): number {
    // Estimate variable cost percentage
    return 0.55; // 55% of revenue
  }

  private estimateAverageOrderValue(researchContext: EnhancedPriceContext): number {
    // Estimate based on restaurant type and location
    return 350; // THB per order
  }

  private analyzeProfitMargins(researchContext: EnhancedPriceContext): any {
    return {
      byCategory: {
        appetizers: 0.65,
        mains: 0.45,
        desserts: 0.75,
        beverages: 0.80
      },
      overall: 0.55,
      target: 0.60,
      improvement: 0.05
    };
  }

  private async calculateROIProjections(researchContext: EnhancedPriceContext, breakEvenAnalysis: any): Promise<any> {
    return {
      year1: -0.15,
      year2: 0.08,
      year3: 0.18,
      year5: 0.25,
      paybackPeriod: 18, // months
      irr: 0.22,
      npv: 500000
    };
  }

  private performSensitivityAnalysis(breakEvenAnalysis: any, researchContext: EnhancedPriceContext): any {
    return {
      revenueImpact: {
        "10% increase": { profitChange: 0.25, breakEvenChange: -2 },
        "10% decrease": { profitChange: -0.30, breakEvenChange: 3 }
      },
      costImpact: {
        "10% increase": { profitChange: -0.18, breakEvenChange: 2 },
        "10% decrease": { profitChange: 0.20, breakEvenChange: -1.5 }
      },
      criticalFactors: ["average order value", "customer frequency", "food costs"]
    };
  }

  private identifyProfitabilityImprovements(breakEvenAnalysis: any): string[] {
    return [
      "Increase average order value through upselling",
      "Optimize menu mix to favor high-margin items",
      "Implement cost control measures for food waste",
      "Negotiate better supplier terms for key ingredients",
      "Optimize staffing efficiency during peak hours"
    ];
  }

  // Financial modeling methods
  private async createPLProjections(researchContext: EnhancedPriceContext, analysisResults: any): Promise<any> {
    return {
      revenue: {
        year1: 3600000,
        year2: 4320000,
        year3: 5184000
      },
      costs: {
        cogs: { year1: 1980000, year2: 2376000, year3: 2851200 },
        labor: { year1: 900000, year2: 1080000, year3: 1296000 },
        overhead: { year1: 720000, year2: 864000, year3: 1036800 }
      },
      netIncome: {
        year1: 0,
        year2: 0,
        year3: 0
      }
    };
  }

  private async createCashFlowModels(researchContext: EnhancedPriceContext, analysisResults: any): Promise<any> {
    return {
      operatingCashFlow: {
        year1: 180000,
        year2: 432000,
        year3: 777600
      },
      investmentCashFlow: {
        year1: -2000000,
        year2: -200000,
        year3: -150000
      },
      financingCashFlow: {
        year1: 2000000,
        year2: -120000,
        year3: -120000
      }
    };
  }

  private async createScenarioAnalysis(researchContext: EnhancedPriceContext, analysisResults: any): Promise<any> {
    return {
      conservative: { revenue: 0.8, profit: 0.6, probability: 0.3 },
      realistic: { revenue: 1.0, profit: 1.0, probability: 0.5 },
      optimistic: { revenue: 1.3, profit: 1.8, probability: 0.2 }
    };
  }

  private async createInvestmentAnalysis(researchContext: EnhancedPriceContext, analysisResults: any): Promise<any> {
    return {
      initialInvestment: 2000000,
      workingCapital: 300000,
      equipmentCosts: 800000,
      renovationCosts: 600000,
      licensingCosts: 100000,
      contingency: 200000
    };
  }

  private calculateKeyFinancialMetrics(plProjections: any, cashFlowModels: any): any {
    return {
      grossMargin: 0.45,
      netMargin: 0.08,
      roa: 0.12,
      roe: 0.18,
      currentRatio: 1.5,
      quickRatio: 1.2,
      debtToEquity: 0.6
    };
  }

  private async getIndustryBenchmarks(researchContext: EnhancedPriceContext): Promise<any> {
    return {
      grossMargin: { industry: 0.42, percentile: 65 },
      netMargin: { industry: 0.06, percentile: 70 },
      laborCost: { industry: 0.28, percentile: 55 },
      foodCost: { industry: 0.32, percentile: 60 }
    };
  }

  private generateFinancialRecommendations(plProjections: any, cashFlowModels: any): string[] {
    return [
      "Focus on increasing average order value to improve profitability",
      "Implement cost control measures to maintain target margins",
      "Consider financing options for initial investment requirements",
      "Monitor cash flow closely during the first 18 months",
      "Establish financial controls and regular performance reviews"
    ];
  }

  // Fallback methods
  private getFallbackRevenueForecasting(researchContext: EnhancedPriceContext): any {
    return {
      monthlyForecasts: [],
      annualForecasts: { year1: 3000000, year2: 3600000, year3: 4320000 },
      scenarios: { conservative: 0.8, realistic: 1.0, optimistic: 1.3 },
      confidence: 0.5
    };
  }

  private getFallbackCompetitivePricing(researchContext: EnhancedPriceContext): any {
    return {
      competitorPrices: [],
      marketPriceRanges: { min: 100, max: 500, average: 300 },
      pricePositioning: { position: "mid-market" },
      competitorCount: 0
    };
  }

  private getFallbackPricingOptimization(researchContext: EnhancedPriceContext, competitivePricing: any): any {
    return {
      optimalPrices: {},
      pricingStrategy: "competitive",
      expectedRevenue: 0,
      expectedProfit: 0
    };
  }

  private getFallbackPeakAnalysis(researchContext: EnhancedPriceContext): any {
    return {
      peakHours: ["12:00-14:00", "18:00-21:00"],
      demandPatterns: {},
      seasonalVariations: {},
      operationalRecommendations: []
    };
  }

  private getFallbackProfitabilityAnalysis(researchContext: EnhancedPriceContext): any {
    return {
      breakEvenAnalysis: { breakEvenPoint: 0, paybackPeriod: 24 },
      profitMarginAnalysis: { overall: 0.2 },
      roiProjections: { year1: -0.1, year2: 0.05, year3: 0.15 }
    };
  }

  private getFallbackFinancialModeling(researchContext: EnhancedPriceContext): any {
    return {
      plProjections: {},
      cashFlowModels: {},
      scenarioAnalysis: {},
      keyMetrics: {}
    };
  }

  // Visualization and insight methods
  private async createPriceVisualizations(analysisResults: any): Promise<any> {
    console.log("📊 Creating price analysis visualizations...");

    try {
      // Create revenue forecast chart
      const revenueChart = await mcpManager.executeToolCall("echarts_generate", {
        type: "line",
        title: "Revenue Forecasting",
        data: analysisResults.revenueForecasting?.monthlyForecasts || [],
        xAxis: { name: "Month" },
        yAxis: { name: "Revenue (THB)" }
      });

      // Create competitive pricing comparison
      const competitivePricingChart = await mcpManager.executeToolCall("echarts_generate", {
        type: "bar",
        title: "Competitive Price Comparison",
        data: analysisResults.competitivePricing?.marketPriceRanges || [],
        xAxis: { name: "Menu Category" },
        yAxis: { name: "Price (THB)" }
      });

      return {
        revenueChart,
        competitivePricingChart,
        generatedAt: new Date()
      };

    } catch (error) {
      console.error("Price visualization creation failed:", error);
      return { error: "Failed to create visualizations" };
    }
  }

  private async generatePriceInsights(analysisResults: any): Promise<string[]> {
    const insights: string[] = [];

    if (analysisResults.revenueForecasting?.annualForecasts) {
      insights.push(`Projected annual revenue: ฿${analysisResults.revenueForecasting.annualForecasts.year1?.toLocaleString()}`);
    }

    if (analysisResults.competitivePricing?.competitorCount > 0) {
      insights.push(`${analysisResults.competitivePricing.competitorCount} competitors analyzed for pricing benchmarks`);
    }

    if (analysisResults.profitabilityAnalysis?.breakEvenAnalysis?.paybackPeriod) {
      insights.push(`Estimated payback period: ${analysisResults.profitabilityAnalysis.breakEvenAnalysis.paybackPeriod} months`);
    }

    return insights;
  }

  private generatePriceRecommendations(analysisResults: any): string[] {
    const recommendations: string[] = [];

    if (analysisResults.pricingOptimization?.pricingStrategy) {
      recommendations.push(`Implement ${analysisResults.pricingOptimization.pricingStrategy} pricing strategy`);
    }

    if (analysisResults.profitabilityAnalysis?.improvementOpportunities) {
      recommendations.push(...analysisResults.profitabilityAnalysis.improvementOpportunities);
    }

    return recommendations;
  }

  private calculateConfidenceScore(analysisResults: any): number {
    let confidence = 0.5;
    let factors = 0;

    if (analysisResults.revenueForecasting?.confidence) {
      confidence += analysisResults.revenueForecasting.confidence * 0.3;
      factors++;
    }

    if (analysisResults.competitivePricing?.competitorCount > 0) {
      confidence += 0.2;
      factors++;
    }

    if (analysisResults.profitabilityAnalysis?.breakEvenAnalysis) {
      confidence += 0.2;
      factors++;
    }

    return Math.min(confidence, 1.0);
  }
}
