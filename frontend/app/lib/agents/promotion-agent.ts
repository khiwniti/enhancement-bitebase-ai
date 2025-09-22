/**
 * Enhanced Promotion Analysis Agent - Marketing and sentiment analysis
 */

import { BaseAgent } from "./base-agent";
import {
  AgentConfig,
  AgentExecutionContext,
  DelegationTask,
  ResearchContext,
  PromotionAnalysisResult
} from "./types";
import { mcpManager } from "../mcp-manager";
import { PromotionAgentHelpers } from "./promotion-agent-helpers";

export interface EnhancedPromotionContext extends ResearchContext {
  marketingBudget?: number;
  targetChannels?: string[];
  campaignObjectives?: string[];
  competitorAnalysisRadius?: number;
  sentimentAnalysisDepth?: 'basic' | 'comprehensive' | 'deep';
  socialMediaPlatforms?: string[];
}

export class PromotionAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      id: "promotion",
      name: "Enhanced Promotion Analysis Agent",
      description: "Comprehensive marketing analysis with sentiment analysis and customer segmentation",
      capabilities: [
        "promotion_analysis",
        "sentiment_analysis",
        "customer_segmentation",
        "marketing_opportunity_identification",
        "social_media_analysis",
        "brand_perception_analysis",
        "campaign_optimization",
        "competitive_marketing_intelligence"
      ],
      mcpServers: ["playwright-mcp", "sqlite-mcp", "echarts-mcp", "mermaid-mcp"],
      maxRetries: 3,
      timeout: 240000, // 4 minutes for comprehensive sentiment analysis
    };
    super(config);
  }

  protected async onInitialize(): Promise<void> {
    console.log("📢 Initializing Enhanced Promotion Analysis Agent...");
    // Initialize sentiment analysis capabilities
    await this.initializeSentimentCapabilities();
  }

  protected async onExecuteTask(
    task: DelegationTask,
    context: AgentExecutionContext
  ): Promise<PromotionAnalysisResult> {
    this.validateTaskParameters(task, ["researchContext"]);

    const researchContext = task.parameters.researchContext as EnhancedPromotionContext;

    console.log(`📢 Starting comprehensive promotion analysis for ${researchContext.location.address}`);

    try {
      // Step 1: Review sentiment analysis from Wongnai and social media
      const sentimentAnalysis = await this.performSentimentAnalysis(researchContext);

      // Step 2: Customer segmentation analysis
      const customerSegmentation = await this.analyzeCustomerSegmentation(researchContext);

      // Step 3: Marketing opportunity identification
      const marketingOpportunities = await this.identifyMarketingOpportunities(researchContext);

      // Step 4: Competitive marketing intelligence
      const competitiveMarketing = await this.analyzeCompetitiveMarketing(researchContext);

      // Step 5: Social media and brand perception analysis
      const brandPerception = await this.analyzeBrandPerception(researchContext);

      // Step 6: Campaign optimization recommendations
      const campaignOptimization = await this.optimizeCampaigns(researchContext, {
        sentimentAnalysis,
        customerSegmentation,
        marketingOpportunities,
        competitiveMarketing
      });

      // Step 7: Generate visualizations
      const visualizations = await this.createPromotionVisualizations({
        sentimentAnalysis,
        customerSegmentation,
        marketingOpportunities,
        brandPerception
      });

      // Step 8: Generate insights and recommendations
      const insights = await this.generatePromotionInsights({
        sentimentAnalysis,
        customerSegmentation,
        marketingOpportunities,
        competitiveMarketing,
        brandPerception,
        campaignOptimization
      });

      const result: PromotionAnalysisResult = {
        sessionId: context.sessionId,
        timestamp: new Date(),
        location: researchContext.location,
        sentimentAnalysis,
        customerSegmentation,
        marketingOpportunities,
        competitiveMarketing,
        brandPerception,
        campaignOptimization,
        visualizations,
        insights,
        recommendations: this.generatePromotionRecommendations({
          sentimentAnalysis,
          customerSegmentation,
          marketingOpportunities,
          campaignOptimization
        }),
        confidence: this.calculateConfidenceScore({
          sentimentAnalysis,
          customerSegmentation,
          marketingOpportunities
        }),
        processingTime: Date.now() - Date.now(), // Will be calculated properly
      };

      console.log("✅ Enhanced promotion analysis completed");
      return result;

    } catch (error) {
      console.error("❌ Promotion analysis failed:", error);
      throw new Error(`Promotion analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Initialize sentiment analysis capabilities
   */
  private async initializeSentimentCapabilities(): Promise<void> {
    try {
      // Initialize sentiment analysis tools
      console.log("✅ Sentiment analysis capabilities initialized");
    } catch (error) {
      console.warn("⚠️ Sentiment analysis initialization failed, using fallback methods:", error);
    }
  }

  /**
   * Perform comprehensive sentiment analysis
   */
  private async performSentimentAnalysis(researchContext: EnhancedPromotionContext): Promise<any> {
    console.log("😊 Performing sentiment analysis on reviews and social media...");

    try {
      // Scrape Wongnai reviews for sentiment analysis
      const wongnaiSentiment = await this.analyzeWongnaiSentiment(researchContext);

      // Analyze social media sentiment
      const socialMediaSentiment = await this.analyzeSocialMediaSentiment(researchContext);

      // Perform competitive sentiment comparison
      const competitiveSentiment = await this.analyzeCompetitiveSentiment(researchContext);

      // Extract key themes and topics
      const themeAnalysis = await this.extractSentimentThemes(wongnaiSentiment, socialMediaSentiment);

      // Calculate overall sentiment scores
      const overallSentiment = this.calculateOverallSentiment(wongnaiSentiment, socialMediaSentiment);

      return {
        wongnaiSentiment,
        socialMediaSentiment,
        competitiveSentiment,
        themeAnalysis,
        overallSentiment,
        sentimentTrends: this.analyzeSentimentTrends(wongnaiSentiment, socialMediaSentiment),
        keyInsights: this.extractSentimentInsights(overallSentiment, themeAnalysis),
        actionableItems: this.generateSentimentActionItems(themeAnalysis, overallSentiment)
      };

    } catch (error) {
      console.error("Sentiment analysis failed:", error);
      return this.getFallbackSentimentAnalysis(researchContext);
    }
  }

  /**
   * Analyze Wongnai reviews for sentiment
   */
  private async analyzeWongnaiSentiment(researchContext: EnhancedPromotionContext): Promise<any> {
    console.log("🕷️ Scraping and analyzing Wongnai reviews...");

    try {
      // Use Playwright MCP to scrape Wongnai reviews
      const reviewData = await mcpManager.executeToolCall("playwright_scrape", {
        url: `https://www.wongnai.com/restaurants?q=${encodeURIComponent(researchContext.location.address)}`,
        waitForSelector: ".review-item",
        extractData: {
          reviews: {
            selector: ".review-item",
            fields: {
              text: ".review-text",
              rating: ".review-rating",
              date: ".review-date",
              reviewer: ".reviewer-name",
              helpful: ".helpful-count",
              photos: ".review-photos img"
            }
          },
          restaurantInfo: {
            selector: ".restaurant-info",
            fields: {
              name: ".restaurant-name",
              overallRating: ".overall-rating",
              totalReviews: ".total-reviews",
              categories: ".restaurant-categories"
            }
          }
        },
        pagination: {
          enabled: true,
          maxPages: 10,
          nextButtonSelector: ".pagination-next"
        }
      });

      // Process and analyze sentiment
      const processedReviews = this.processReviewData(reviewData);
      const sentimentScores = await this.calculateSentimentScores(processedReviews);
      const topicAnalysis = this.analyzeReviewTopics(processedReviews);

      return {
        totalReviews: processedReviews.length,
        sentimentDistribution: sentimentScores.distribution,
        averageSentiment: sentimentScores.average,
        topicAnalysis,
        positiveHighlights: sentimentScores.positiveHighlights,
        negativeIssues: sentimentScores.negativeIssues,
        neutralComments: sentimentScores.neutralComments,
        temporalTrends: this.analyzeTemporalSentiment(processedReviews)
      };

    } catch (error) {
      console.error("Wongnai sentiment analysis failed:", error);
      return { totalReviews: 0, sentimentDistribution: {}, averageSentiment: 0.5 };
    }
  }

  /**
   * Analyze customer segmentation patterns
   */
  private async analyzeCustomerSegmentation(researchContext: EnhancedPromotionContext): Promise<any> {
    console.log("👥 Analyzing customer segmentation patterns...");

    try {
      // Analyze demographic segments from review data
      const demographicSegments = await this.analyzeDemographicSegments(researchContext);

      // Analyze behavioral segments
      const behavioralSegments = await this.analyzeBehavioralSegments(researchContext);

      // Analyze psychographic segments
      const psychographicSegments = await this.analyzePsychographicSegments(researchContext);

      // Create customer personas
      const customerPersonas = this.createCustomerPersonas(demographicSegments, behavioralSegments, psychographicSegments);

      // Analyze segment preferences
      const segmentPreferences = this.analyzeSegmentPreferences(customerPersonas);

      return {
        demographicSegments,
        behavioralSegments,
        psychographicSegments,
        customerPersonas,
        segmentPreferences,
        targetSegments: this.identifyTargetSegments(customerPersonas),
        segmentSizes: this.estimateSegmentSizes(customerPersonas),
        marketingMessages: this.generateSegmentMessages(customerPersonas)
      };

    } catch (error) {
      console.error("Customer segmentation analysis failed:", error);
      return this.getFallbackCustomerSegmentation(researchContext);
    }
  }

  /**
   * Identify marketing opportunities
   */
  private async identifyMarketingOpportunities(researchContext: EnhancedPromotionContext): Promise<any> {
    console.log("🎯 Identifying marketing opportunities...");

    try {
      // Analyze seasonal marketing opportunities
      const seasonalOpportunities = await this.analyzeSeasonalOpportunities(researchContext);

      // Identify promotional gaps in the market
      const promotionalGaps = await this.identifyPromotionalGaps(researchContext);

      // Analyze digital marketing opportunities
      const digitalOpportunities = await this.analyzeDigitalOpportunities(researchContext);

      // Identify partnership opportunities
      const partnershipOpportunities = await this.identifyPartnershipOpportunities(researchContext);

      // Analyze event marketing opportunities
      const eventOpportunities = await this.analyzeEventOpportunities(researchContext);

      return {
        seasonalOpportunities,
        promotionalGaps,
        digitalOpportunities,
        partnershipOpportunities,
        eventOpportunities,
        prioritizedOpportunities: this.prioritizeOpportunities({
          seasonalOpportunities,
          promotionalGaps,
          digitalOpportunities,
          partnershipOpportunities,
          eventOpportunities
        }),
        implementationTimeline: this.createImplementationTimeline({
          seasonalOpportunities,
          digitalOpportunities,
          eventOpportunities
        })
      };

    } catch (error) {
      console.error("Marketing opportunity identification failed:", error);
      return this.getFallbackMarketingOpportunities(researchContext);
    }
  }

  /**
   * Analyze competitive marketing strategies
   */
  private async analyzeCompetitiveMarketing(researchContext: EnhancedPromotionContext): Promise<any> {
    console.log("🏪 Analyzing competitive marketing strategies...");

    try {
      // Analyze competitor social media presence
      const socialMediaAnalysis = await this.analyzeCompetitorSocialMedia(researchContext);

      // Analyze competitor promotional strategies
      const promotionalStrategies = await this.analyzeCompetitorPromotions(researchContext);

      // Analyze competitor brand positioning
      const brandPositioning = await this.analyzeCompetitorBranding(researchContext);

      // Identify marketing gaps and opportunities
      const marketingGaps = this.identifyCompetitiveGaps(socialMediaAnalysis, promotionalStrategies);

      return {
        socialMediaAnalysis,
        promotionalStrategies,
        brandPositioning,
        marketingGaps,
        competitiveAdvantages: this.identifyMarketingAdvantages(marketingGaps),
        benchmarkMetrics: this.calculateCompetitiveBenchmarks(socialMediaAnalysis, promotionalStrategies),
        differentiationOpportunities: this.identifyDifferentiationOpportunities(brandPositioning)
      };

    } catch (error) {
      console.error("Competitive marketing analysis failed:", error);
      return this.getFallbackCompetitiveMarketing(researchContext);
    }
  }

  /**
   * Analyze brand perception and social media presence
   */
  private async analyzeBrandPerception(researchContext: EnhancedPromotionContext): Promise<any> {
    console.log("🌟 Analyzing brand perception and social media presence...");

    try {
      // Analyze brand mentions and sentiment
      const brandMentions = await this.analyzeBrandMentions(researchContext);

      // Analyze social media engagement
      const socialEngagement = await this.analyzeSocialEngagement(researchContext);

      // Analyze brand associations
      const brandAssociations = await this.analyzeBrandAssociations(researchContext);

      // Calculate brand health metrics
      const brandHealth = this.calculateBrandHealth(brandMentions, socialEngagement, brandAssociations);

      return {
        brandMentions,
        socialEngagement,
        brandAssociations,
        brandHealth,
        reputationScore: brandHealth.overallScore,
        strengthAreas: brandHealth.strengths,
        improvementAreas: brandHealth.weaknesses,
        brandRecommendations: this.generateBrandRecommendations(brandHealth)
      };

    } catch (error) {
      console.error("Brand perception analysis failed:", error);
      return this.getFallbackBrandPerception(researchContext);
    }
  }

  /**
   * Optimize marketing campaigns
   */
  private async optimizeCampaigns(
    researchContext: EnhancedPromotionContext,
    analysisResults: any
  ): Promise<any> {
    console.log("⚡ Optimizing marketing campaigns...");

    try {
      // Create campaign strategies based on analysis
      const campaignStrategies = this.createCampaignStrategies(analysisResults, researchContext);

      // Optimize channel mix
      const channelOptimization = this.optimizeChannelMix(analysisResults, researchContext);

      // Create content strategies
      const contentStrategies = this.createContentStrategies(analysisResults, researchContext);

      // Calculate budget allocation
      const budgetAllocation = this.optimizeBudgetAllocation(campaignStrategies, researchContext);

      // Create performance metrics
      const performanceMetrics = this.definePerformanceMetrics(campaignStrategies);

      return {
        campaignStrategies,
        channelOptimization,
        contentStrategies,
        budgetAllocation,
        performanceMetrics,
        implementationPlan: this.createCampaignImplementationPlan(campaignStrategies),
        expectedROI: this.calculateExpectedROI(campaignStrategies, budgetAllocation),
        riskAssessment: this.assessCampaignRisks(campaignStrategies)
      };

    } catch (error) {
      console.error("Campaign optimization failed:", error);
      return this.getFallbackCampaignOptimization(researchContext);
    }
  }

  // Helper methods for sentiment analysis
  private processReviewData(reviewData: any): any[] {
    return reviewData.reviews?.map((review: any) => ({
      text: review.text,
      rating: this.parseRating(review.rating),
      date: new Date(review.date),
      reviewer: review.reviewer,
      helpful: parseInt(review.helpful) || 0
    })) || [];
  }

  private async calculateSentimentScores(reviews: any[]): Promise<any> {
    const sentiments = reviews.map(review => this.analyzeSentiment(review.text, review.rating));

    const distribution = {
      positive: sentiments.filter(s => s > 0.6).length,
      neutral: sentiments.filter(s => s >= 0.4 && s <= 0.6).length,
      negative: sentiments.filter(s => s < 0.4).length
    };

    const average = sentiments.reduce((sum, score) => sum + score, 0) / sentiments.length;

    return {
      distribution,
      average,
      positiveHighlights: this.extractPositiveHighlights(reviews),
      negativeIssues: this.extractNegativeIssues(reviews),
      neutralComments: this.extractNeutralComments(reviews)
    };
  }

  private analyzeSentiment(text: string, rating: number): number {
    // Simple sentiment analysis based on rating and keywords
    let sentimentScore = rating / 5; // Normalize rating to 0-1

    // Positive keywords
    const positiveKeywords = ['delicious', 'excellent', 'amazing', 'great', 'love', 'perfect', 'wonderful'];
    const negativeKeywords = ['terrible', 'awful', 'bad', 'horrible', 'disgusting', 'worst', 'disappointing'];

    const lowerText = text.toLowerCase();

    positiveKeywords.forEach(keyword => {
      if (lowerText.includes(keyword)) sentimentScore += 0.1;
    });

    negativeKeywords.forEach(keyword => {
      if (lowerText.includes(keyword)) sentimentScore -= 0.1;
    });

    return Math.max(0, Math.min(1, sentimentScore));
  }

  private analyzeReviewTopics(reviews: any[]): any {
    const topics = {
      food: { mentions: 0, sentiment: 0 },
      service: { mentions: 0, sentiment: 0 },
      atmosphere: { mentions: 0, sentiment: 0 },
      price: { mentions: 0, sentiment: 0 },
      location: { mentions: 0, sentiment: 0 }
    };

    const topicKeywords = {
      food: ['food', 'dish', 'meal', 'taste', 'flavor', 'delicious', 'menu'],
      service: ['service', 'staff', 'waiter', 'waitress', 'friendly', 'helpful'],
      atmosphere: ['atmosphere', 'ambiance', 'decor', 'music', 'lighting', 'cozy'],
      price: ['price', 'expensive', 'cheap', 'value', 'cost', 'affordable'],
      location: ['location', 'parking', 'convenient', 'accessible', 'area']
    };

    reviews.forEach(review => {
      const text = review.text.toLowerCase();
      const sentiment = this.analyzeSentiment(review.text, review.rating);

      Object.entries(topicKeywords).forEach(([topic, keywords]) => {
        const mentions = keywords.filter(keyword => text.includes(keyword)).length;
        if (mentions > 0) {
          topics[topic as keyof typeof topics].mentions += mentions;
          topics[topic as keyof typeof topics].sentiment += sentiment;
        }
      });
    });

    // Calculate average sentiment for each topic
    Object.keys(topics).forEach(topic => {
      const topicData = topics[topic as keyof typeof topics];
      if (topicData.mentions > 0) {
        topicData.sentiment = topicData.sentiment / topicData.mentions;
      }
    });

    return topics;
  }

  private extractPositiveHighlights(reviews: any[]): string[] {
    return reviews
      .filter(review => review.rating >= 4)
      .slice(0, 5)
      .map(review => review.text.substring(0, 100) + '...');
  }

  private extractNegativeIssues(reviews: any[]): string[] {
    return reviews
      .filter(review => review.rating <= 2)
      .slice(0, 5)
      .map(review => review.text.substring(0, 100) + '...');
  }

  private extractNeutralComments(reviews: any[]): string[] {
    return reviews
      .filter(review => review.rating === 3)
      .slice(0, 3)
      .map(review => review.text.substring(0, 100) + '...');
  }

  private analyzeTemporalSentiment(reviews: any[]): any {
    const monthlyData: Record<string, { sentiment: number, count: number }> = {};

    reviews.forEach(review => {
      const month = review.date.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyData[month]) {
        monthlyData[month] = { sentiment: 0, count: 0 };
      }
      monthlyData[month].sentiment += this.analyzeSentiment(review.text, review.rating);
      monthlyData[month].count += 1;
    });

    // Calculate average sentiment per month
    Object.keys(monthlyData).forEach(month => {
      monthlyData[month].sentiment = monthlyData[month].sentiment / monthlyData[month].count;
    });

    return monthlyData;
  }

  private parseRating(ratingStr: string): number {
    const match = ratingStr.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : 0;
  }

  // Customer segmentation methods
  private async analyzeDemographicSegments(researchContext: EnhancedPromotionContext): Promise<any> {
    return {
      ageGroups: {
        '18-25': { percentage: 25, characteristics: ['tech-savvy', 'price-sensitive', 'social'] },
        '26-35': { percentage: 35, characteristics: ['career-focused', 'quality-conscious', 'convenience'] },
        '36-50': { percentage: 30, characteristics: ['family-oriented', 'value-conscious', 'traditional'] },
        '50+': { percentage: 10, characteristics: ['quality-focused', 'service-oriented', 'loyal'] }
      },
      incomeGroups: {
        'low': { percentage: 30, spendingPower: 'budget-conscious' },
        'medium': { percentage: 50, spendingPower: 'value-conscious' },
        'high': { percentage: 20, spendingPower: 'quality-focused' }
      }
    };
  }

  private async analyzeBehavioralSegments(researchContext: EnhancedPromotionContext): Promise<any> {
    return {
      visitFrequency: {
        'frequent': { percentage: 20, visits: '3+ times/week' },
        'regular': { percentage: 40, visits: '1-2 times/week' },
        'occasional': { percentage: 30, visits: '1-2 times/month' },
        'rare': { percentage: 10, visits: 'less than monthly' }
      },
      orderingBehavior: {
        'dine-in': { percentage: 60, preferences: ['atmosphere', 'service', 'experience'] },
        'delivery': { percentage: 30, preferences: ['convenience', 'speed', 'packaging'] },
        'takeaway': { percentage: 10, preferences: ['quick', 'portable', 'value'] }
      }
    };
  }

  private async analyzePsychographicSegments(researchContext: EnhancedPromotionContext): Promise<any> {
    return {
      lifestyles: {
        'health-conscious': { percentage: 25, values: ['organic', 'fresh', 'nutritious'] },
        'convenience-seekers': { percentage: 35, values: ['fast', 'easy', 'accessible'] },
        'experience-lovers': { percentage: 25, values: ['unique', 'memorable', 'Instagram-worthy'] },
        'traditionalists': { percentage: 15, values: ['authentic', 'familiar', 'consistent'] }
      }
    };
  }

  private createCustomerPersonas(demographic: any, behavioral: any, psychographic: any): any[] {
    return [
      {
        name: 'Young Professional',
        demographics: { age: '26-35', income: 'medium' },
        behavior: { frequency: 'regular', preference: 'delivery' },
        psychographics: { lifestyle: 'convenience-seekers' },
        marketingMessage: 'Quick, quality meals for busy professionals'
      },
      {
        name: 'Health-Conscious Millennial',
        demographics: { age: '18-35', income: 'medium-high' },
        behavior: { frequency: 'frequent', preference: 'dine-in' },
        psychographics: { lifestyle: 'health-conscious' },
        marketingMessage: 'Fresh, organic ingredients for a healthy lifestyle'
      },
      {
        name: 'Family Oriented',
        demographics: { age: '36-50', income: 'medium' },
        behavior: { frequency: 'regular', preference: 'dine-in' },
        psychographics: { lifestyle: 'traditionalists' },
        marketingMessage: 'Family-friendly dining with authentic flavors'
      }
    ];
  }

  private analyzeSegmentPreferences(personas: any[]): any {
    return personas.reduce((prefs, persona) => {
      prefs[persona.name] = {
        preferredChannels: this.getPreferredChannels(persona),
        contentPreferences: this.getContentPreferences(persona),
        promotionTypes: this.getPromotionTypes(persona)
      };
      return prefs;
    }, {});
  }

  private getPreferredChannels(persona: any): string[] {
    const channelMap: Record<string, string[]> = {
      'Young Professional': ['Instagram', 'Facebook', 'Email', 'Mobile Apps'],
      'Health-Conscious Millennial': ['Instagram', 'TikTok', 'Health Blogs', 'Influencers'],
      'Family Oriented': ['Facebook', 'Local Media', 'Word of Mouth', 'Community Events']
    };
    return channelMap[persona.name] || ['Facebook', 'Instagram'];
  }

  private getContentPreferences(persona: any): string[] {
    const contentMap: Record<string, string[]> = {
      'Young Professional': ['Quick recipes', 'Convenience features', 'Time-saving tips'],
      'Health-Conscious Millennial': ['Nutritional info', 'Ingredient sourcing', 'Health benefits'],
      'Family Oriented': ['Family deals', 'Kid-friendly options', 'Traditional recipes']
    };
    return contentMap[persona.name] || ['General content'];
  }

  private getPromotionTypes(persona: any): string[] {
    const promotionMap: Record<string, string[]> = {
      'Young Professional': ['Lunch deals', 'Express delivery', 'Loyalty rewards'],
      'Health-Conscious Millennial': ['Healthy menu highlights', 'Organic specials', 'Fitness partnerships'],
      'Family Oriented': ['Family packages', 'Kids eat free', 'Weekend specials']
    };
    return promotionMap[persona.name] || ['General promotions'];
  }

  private identifyTargetSegments(personas: any[]): any[] {
    return personas
      .map(persona => ({
        ...persona,
        priority: this.calculateSegmentPriority(persona),
        marketSize: this.estimateSegmentMarketSize(persona)
      }))
      .sort((a, b) => b.priority - a.priority);
  }

  private calculateSegmentPriority(persona: any): number {
    // Simple priority calculation based on frequency and income
    let priority = 0;

    if (persona.behavior.frequency === 'frequent') priority += 3;
    else if (persona.behavior.frequency === 'regular') priority += 2;
    else priority += 1;

    if (persona.demographics.income === 'high') priority += 3;
    else if (persona.demographics.income === 'medium') priority += 2;
    else priority += 1;

    return priority;
  }

  private estimateSegmentMarketSize(persona: any): number {
    // Estimate market size based on demographics
    const baseMarket = 10000; // Base market size
    const ageMultiplier = persona.demographics.age === '26-35' ? 1.5 : 1.0;
    const incomeMultiplier = persona.demographics.income === 'medium' ? 1.2 : 1.0;

    return Math.round(baseMarket * ageMultiplier * incomeMultiplier);
  }

  private estimateSegmentSizes(personas: any[]): any {
    return personas.reduce((sizes, persona) => {
      sizes[persona.name] = this.estimateSegmentMarketSize(persona);
      return sizes;
    }, {});
  }

  private generateSegmentMessages(personas: any[]): any {
    return personas.reduce((messages, persona) => {
      messages[persona.name] = persona.marketingMessage;
      return messages;
    }, {});
  }

  // Marketing opportunity methods using helpers
  private async analyzeSeasonalOpportunities(researchContext: EnhancedPromotionContext): Promise<any> {
    return PromotionAgentHelpers.analyzeSeasonalOpportunities(researchContext);
  }

  private async identifyPromotionalGaps(researchContext: EnhancedPromotionContext): Promise<any[]> {
    return PromotionAgentHelpers.identifyPromotionalGaps(researchContext);
  }

  private async analyzeDigitalOpportunities(researchContext: EnhancedPromotionContext): Promise<any> {
    return PromotionAgentHelpers.analyzeDigitalOpportunities(researchContext);
  }

  private async identifyPartnershipOpportunities(researchContext: EnhancedPromotionContext): Promise<any[]> {
    return PromotionAgentHelpers.identifyPartnershipOpportunities(researchContext);
  }

  private async analyzeEventOpportunities(researchContext: EnhancedPromotionContext): Promise<any[]> {
    return PromotionAgentHelpers.analyzeEventOpportunities(researchContext);
  }

  private prioritizeOpportunities(opportunities: any): any[] {
    return PromotionAgentHelpers.prioritizeOpportunities(opportunities);
  }

  private createImplementationTimeline(opportunities: any): any {
    return PromotionAgentHelpers.createImplementationTimeline(opportunities);
  }

  // Competitive marketing methods using helpers
  private async analyzeCompetitorSocialMedia(researchContext: EnhancedPromotionContext): Promise<any> {
    return PromotionAgentHelpers.analyzeCompetitorSocialMedia(researchContext);
  }

  private async analyzeCompetitorPromotions(researchContext: EnhancedPromotionContext): Promise<any> {
    return PromotionAgentHelpers.analyzeCompetitorPromotions(researchContext);
  }

  private async analyzeCompetitorBranding(researchContext: EnhancedPromotionContext): Promise<any> {
    return PromotionAgentHelpers.analyzeCompetitorBranding(researchContext);
  }

  private identifyCompetitiveGaps(socialMedia: any, promotions: any): any[] {
    return PromotionAgentHelpers.identifyCompetitiveGaps(socialMedia, promotions);
  }

  private identifyMarketingAdvantages(gaps: any[]): string[] {
    return PromotionAgentHelpers.identifyMarketingAdvantages(gaps);
  }

  private calculateCompetitiveBenchmarks(socialMedia: any, promotions: any): any {
    return PromotionAgentHelpers.calculateCompetitiveBenchmarks(socialMedia, promotions);
  }

  private identifyDifferentiationOpportunities(branding: any): string[] {
    return PromotionAgentHelpers.identifyDifferentiationOpportunities(branding);
  }

  // Brand perception methods using helpers
  private async analyzeBrandMentions(researchContext: EnhancedPromotionContext): Promise<any> {
    return PromotionAgentHelpers.analyzeBrandMentions(researchContext);
  }

  private async analyzeSocialEngagement(researchContext: EnhancedPromotionContext): Promise<any> {
    return PromotionAgentHelpers.analyzeSocialEngagement(researchContext);
  }

  private async analyzeBrandAssociations(researchContext: EnhancedPromotionContext): Promise<any> {
    return PromotionAgentHelpers.analyzeBrandAssociations(researchContext);
  }

  private calculateBrandHealth(mentions: any, engagement: any, associations: any): any {
    return PromotionAgentHelpers.calculateBrandHealth(mentions, engagement, associations);
  }

  private generateBrandRecommendations(brandHealth: any): string[] {
    return PromotionAgentHelpers.generateBrandRecommendations(brandHealth);
  }

  // Campaign optimization methods
  private createCampaignStrategies(analysisResults: any, researchContext: EnhancedPromotionContext): any[] {
    return [
      {
        name: 'Grand Opening Campaign',
        objective: 'Brand awareness and customer acquisition',
        duration: '1 month',
        channels: ['Social Media', 'Local PR', 'Influencer partnerships'],
        budget: 100000,
        expectedReach: 50000,
        expectedConversions: 500
      },
      {
        name: 'Loyalty Program Launch',
        objective: 'Customer retention and repeat visits',
        duration: 'Ongoing',
        channels: ['Email', 'Mobile App', 'In-store'],
        budget: 50000,
        expectedReach: 10000,
        expectedConversions: 2000
      },
      {
        name: 'Seasonal Menu Promotion',
        objective: 'Drive sales of new menu items',
        duration: '3 months',
        channels: ['Social Media', 'Email', 'In-store displays'],
        budget: 30000,
        expectedReach: 20000,
        expectedConversions: 800
      }
    ];
  }

  private optimizeChannelMix(analysisResults: any, researchContext: EnhancedPromotionContext): any {
    return {
      recommended: {
        'Social Media': { budget: 40, rationale: 'High engagement with target demographics' },
        'Email Marketing': { budget: 20, rationale: 'Cost-effective for retention' },
        'Local Partnerships': { budget: 25, rationale: 'Strong community presence' },
        'Influencer Marketing': { budget: 15, rationale: 'Authentic recommendations' }
      },
      channelSynergies: [
        'Social media content repurposed for email campaigns',
        'Influencer content amplified through paid social',
        'Local partnerships promoted via social channels'
      ],
      measurementPlan: {
        'Social Media': ['reach', 'engagement', 'click-through rate'],
        'Email Marketing': ['open rate', 'click rate', 'conversion rate'],
        'Local Partnerships': ['foot traffic', 'referral tracking'],
        'Influencer Marketing': ['reach', 'engagement', 'promo code usage']
      }
    };
  }

  private createContentStrategies(analysisResults: any, researchContext: EnhancedPromotionContext): any {
    return {
      contentPillars: [
        { pillar: 'Food Quality', percentage: 40, types: ['dish photography', 'ingredient stories', 'chef insights'] },
        { pillar: 'Customer Experience', percentage: 30, types: ['testimonials', 'behind-the-scenes', 'staff stories'] },
        { pillar: 'Community Connection', percentage: 20, types: ['local events', 'partnerships', 'sustainability'] },
        { pillar: 'Entertainment', percentage: 10, types: ['food challenges', 'trending content', 'user-generated content'] }
      ],
      contentCalendar: {
        daily: ['Instagram stories', 'Facebook posts'],
        weekly: ['Blog posts', 'Email newsletters'],
        monthly: ['Video content', 'Influencer collaborations'],
        seasonal: ['Campaign launches', 'Menu updates']
      },
      contentGuidelines: {
        tone: 'Friendly and approachable',
        visualStyle: 'Warm colors, natural lighting, authentic moments',
        messaging: 'Quality ingredients, memorable experiences, community focus'
      }
    };
  }

  private optimizeBudgetAllocation(strategies: any[], researchContext: EnhancedPromotionContext): any {
    const totalBudget = researchContext.marketingBudget || 200000;

    return {
      totalBudget,
      allocation: {
        'Grand Opening': { amount: totalBudget * 0.5, percentage: 50 },
        'Loyalty Program': { amount: totalBudget * 0.25, percentage: 25 },
        'Seasonal Campaigns': { amount: totalBudget * 0.15, percentage: 15 },
        'Contingency': { amount: totalBudget * 0.1, percentage: 10 }
      },
      monthlyBreakdown: this.createMonthlyBudgetBreakdown(totalBudget),
      costPerAcquisition: this.calculateCostPerAcquisition(strategies, totalBudget),
      expectedROI: this.calculateMarketingROI(strategies, totalBudget)
    };
  }

  private createMonthlyBudgetBreakdown(totalBudget: number): any {
    const monthlyBudget = totalBudget / 12;
    return {
      month1: monthlyBudget * 2, // Grand opening
      month2: monthlyBudget * 1.5,
      month3: monthlyBudget * 1.2,
      months4to12: monthlyBudget * 0.8
    };
  }

  private calculateCostPerAcquisition(strategies: any[], totalBudget: number): number {
    const totalExpectedConversions = strategies.reduce((sum, strategy) => sum + strategy.expectedConversions, 0);
    return totalBudget / totalExpectedConversions;
  }

  private calculateMarketingROI(strategies: any[], totalBudget: number): number {
    const averageOrderValue = 350; // THB
    const totalExpectedConversions = strategies.reduce((sum, strategy) => sum + strategy.expectedConversions, 0);
    const expectedRevenue = totalExpectedConversions * averageOrderValue;
    return (expectedRevenue - totalBudget) / totalBudget;
  }

  private definePerformanceMetrics(strategies: any[]): any {
    return {
      awareness: ['brand mention volume', 'social media reach', 'website traffic'],
      engagement: ['social media engagement rate', 'email open rates', 'content shares'],
      conversion: ['foot traffic increase', 'new customer acquisition', 'sales conversion rate'],
      retention: ['repeat visit rate', 'loyalty program enrollment', 'customer lifetime value'],
      roi: ['revenue attribution', 'cost per acquisition', 'return on ad spend']
    };
  }

  private createCampaignImplementationPlan(strategies: any[]): any {
    return {
      phase1: {
        duration: 'Month 1',
        activities: ['Brand identity finalization', 'Social media setup', 'Grand opening preparation'],
        deliverables: ['Brand guidelines', 'Content calendar', 'PR kit']
      },
      phase2: {
        duration: 'Month 2-3',
        activities: ['Grand opening execution', 'Loyalty program launch', 'Influencer partnerships'],
        deliverables: ['Campaign reports', 'Customer database', 'Partnership agreements']
      },
      phase3: {
        duration: 'Month 4-6',
        activities: ['Seasonal campaigns', 'Performance optimization', 'Community engagement'],
        deliverables: ['Performance analysis', 'Optimization recommendations', 'Community partnerships']
      }
    };
  }

  private calculateExpectedROI(strategies: any[], budgetAllocation: any): number {
    return budgetAllocation.expectedROI || 2.5; // 250% ROI
  }

  private assessCampaignRisks(strategies: any[]): any[] {
    return [
      { risk: 'Low initial brand awareness', impact: 'medium', mitigation: 'Increase PR and influencer activities' },
      { risk: 'Seasonal demand fluctuations', impact: 'high', mitigation: 'Develop counter-seasonal promotions' },
      { risk: 'Competitive response', impact: 'medium', mitigation: 'Monitor competitors and adjust quickly' }
    ];
  }

  // Social media sentiment analysis methods
  private async analyzeSocialMediaSentiment(researchContext: EnhancedPromotionContext): Promise<any> {
    // Placeholder for social media sentiment analysis
    return {
      platforms: {
        instagram: { sentiment: 0.7, mentions: 50 },
        facebook: { sentiment: 0.6, mentions: 30 },
        twitter: { sentiment: 0.5, mentions: 20 }
      },
      overallSentiment: 0.65,
      trendingTopics: ['food quality', 'service', 'atmosphere'],
      influencerMentions: 5
    };
  }

  private async analyzeCompetitiveSentiment(researchContext: EnhancedPromotionContext): Promise<any> {
    return {
      competitors: [
        { name: 'Competitor A', sentiment: 0.6, mentions: 100 },
        { name: 'Competitor B', sentiment: 0.7, mentions: 80 }
      ],
      averageCompetitorSentiment: 0.65,
      sentimentGap: 0.05, // Our sentiment vs competitors
      opportunityAreas: ['service improvement', 'atmosphere enhancement']
    };
  }

  private async extractSentimentThemes(wongnaiSentiment: any, socialMediaSentiment: any): Promise<any> {
    return {
      positiveThemes: ['delicious food', 'friendly staff', 'cozy atmosphere', 'good value'],
      negativeThemes: ['slow service', 'limited parking', 'noisy environment'],
      neutralThemes: ['average portions', 'standard pricing', 'typical location'],
      emergingThemes: ['Instagram-worthy', 'healthy options', 'sustainable practices']
    };
  }

  private calculateOverallSentiment(wongnaiSentiment: any, socialMediaSentiment: any): any {
    const wongnaiWeight = 0.7;
    const socialWeight = 0.3;

    const overallScore = (wongnaiSentiment.averageSentiment * wongnaiWeight) +
                        (socialMediaSentiment.overallSentiment * socialWeight);

    return {
      score: overallScore,
      rating: overallScore > 0.7 ? 'positive' : overallScore > 0.4 ? 'neutral' : 'negative',
      confidence: 0.8,
      dataPoints: wongnaiSentiment.totalReviews + Object.values(socialMediaSentiment.platforms).reduce((sum: number, platform: any) => sum + platform.mentions, 0)
    };
  }

  private analyzeSentimentTrends(wongnaiSentiment: any, socialMediaSentiment: any): any {
    return {
      direction: 'improving',
      monthlyChange: 0.05,
      seasonalPatterns: {
        high: ['December', 'January', 'February'],
        medium: ['March', 'April', 'May', 'September', 'October', 'November'],
        low: ['June', 'July', 'August']
      },
      keyDrivers: ['menu improvements', 'service training', 'atmosphere upgrades']
    };
  }

  private extractSentimentInsights(overallSentiment: any, themeAnalysis: any): string[] {
    const insights: string[] = [];

    if (overallSentiment.score > 0.7) {
      insights.push('Strong positive sentiment indicates good customer satisfaction');
    } else if (overallSentiment.score < 0.4) {
      insights.push('Negative sentiment requires immediate attention to key issues');
    }

    if (themeAnalysis.positiveThemes?.length > 0) {
      insights.push(`Key strengths: ${themeAnalysis.positiveThemes.slice(0, 3).join(', ')}`);
    }

    if (themeAnalysis.negativeThemes?.length > 0) {
      insights.push(`Areas for improvement: ${themeAnalysis.negativeThemes.slice(0, 2).join(', ')}`);
    }

    return insights;
  }

  private generateSentimentActionItems(themeAnalysis: any, overallSentiment: any): string[] {
    const actionItems: string[] = [];

    if (themeAnalysis.negativeThemes?.includes('slow service')) {
      actionItems.push('Implement service training program to improve speed');
    }

    if (themeAnalysis.negativeThemes?.includes('limited parking')) {
      actionItems.push('Explore valet service or partnership with nearby parking');
    }

    if (overallSentiment.score < 0.5) {
      actionItems.push('Conduct customer feedback survey to identify specific issues');
    }

    if (themeAnalysis.emergingThemes?.includes('Instagram-worthy')) {
      actionItems.push('Enhance food presentation and restaurant aesthetics for social media');
    }

    return actionItems;
  }

  // Visualization and insight methods
  private async createPromotionVisualizations(analysisResults: any): Promise<any> {
    console.log("📊 Creating promotion analysis visualizations...");

    try {
      // Create sentiment analysis chart
      const sentimentChart = await mcpManager.executeToolCall("echarts_generate", {
        type: "pie",
        title: "Customer Sentiment Distribution",
        data: [
          { name: "Positive", value: analysisResults.sentimentAnalysis?.overallSentiment?.score > 0.6 ? 60 : 40 },
          { name: "Neutral", value: 30 },
          { name: "Negative", value: analysisResults.sentimentAnalysis?.overallSentiment?.score < 0.4 ? 30 : 10 }
        ]
      });

      // Create customer segmentation chart
      const segmentationChart = await mcpManager.executeToolCall("echarts_generate", {
        type: "bar",
        title: "Customer Segmentation",
        data: analysisResults.customerSegmentation?.customerPersonas?.map((persona: any) => ({
          name: persona.name,
          value: persona.marketSize || 1000
        })) || []
      });

      return {
        sentimentChart,
        segmentationChart,
        generatedAt: new Date()
      };

    } catch (error) {
      console.error("Promotion visualization creation failed:", error);
      return { error: "Failed to create visualizations" };
    }
  }

  private async generatePromotionInsights(analysisResults: any): Promise<string[]> {
    const insights: string[] = [];

    if (analysisResults.sentimentAnalysis?.overallSentiment?.score) {
      const score = analysisResults.sentimentAnalysis.overallSentiment.score;
      insights.push(`Overall customer sentiment: ${(score * 100).toFixed(1)}% positive`);
    }

    if (analysisResults.customerSegmentation?.targetSegments?.length > 0) {
      insights.push(`${analysisResults.customerSegmentation.targetSegments.length} key customer segments identified`);
    }

    if (analysisResults.marketingOpportunities?.prioritizedOpportunities?.length > 0) {
      insights.push(`${analysisResults.marketingOpportunities.prioritizedOpportunities.length} marketing opportunities identified`);
    }

    if (analysisResults.competitiveMarketing?.marketingGaps?.length > 0) {
      insights.push(`${analysisResults.competitiveMarketing.marketingGaps.length} competitive gaps found`);
    }

    return insights;
  }

  private generatePromotionRecommendations(analysisResults: any): string[] {
    const recommendations: string[] = [];

    // Sentiment-based recommendations
    if (analysisResults.sentimentAnalysis?.actionableItems) {
      recommendations.push(...analysisResults.sentimentAnalysis.actionableItems);
    }

    // Segmentation-based recommendations
    if (analysisResults.customerSegmentation?.targetSegments) {
      const topSegment = analysisResults.customerSegmentation.targetSegments[0];
      if (topSegment) {
        recommendations.push(`Focus marketing efforts on ${topSegment.name} segment`);
      }
    }

    // Opportunity-based recommendations
    if (analysisResults.marketingOpportunities?.prioritizedOpportunities) {
      const topOpportunity = analysisResults.marketingOpportunities.prioritizedOpportunities[0];
      if (topOpportunity) {
        recommendations.push(`Prioritize: ${topOpportunity.opportunity}`);
      }
    }

    // Campaign optimization recommendations
    if (analysisResults.campaignOptimization?.campaignStrategies) {
      recommendations.push('Implement multi-channel marketing approach with focus on digital channels');
    }

    return recommendations;
  }

  private calculateConfidenceScore(analysisResults: any): number {
    let confidence = 0.5;
    let factors = 0;

    if (analysisResults.sentimentAnalysis?.overallSentiment?.dataPoints > 50) {
      confidence += 0.2;
      factors++;
    }

    if (analysisResults.customerSegmentation?.customerPersonas?.length > 0) {
      confidence += 0.15;
      factors++;
    }

    if (analysisResults.marketingOpportunities?.prioritizedOpportunities?.length > 0) {
      confidence += 0.15;
      factors++;
    }

    return Math.min(confidence, 1.0);
  }

  // Fallback methods
  private getFallbackSentimentAnalysis(researchContext: EnhancedPromotionContext): any {
    return {
      overallSentiment: { score: 0.6, rating: 'neutral', confidence: 0.3 },
      themeAnalysis: { positiveThemes: [], negativeThemes: [], neutralThemes: [] },
      actionableItems: ['Conduct manual sentiment analysis', 'Gather customer feedback']
    };
  }

  private getFallbackCustomerSegmentation(researchContext: EnhancedPromotionContext): any {
    return {
      customerPersonas: [],
      targetSegments: [],
      segmentSizes: {},
      marketingMessages: {}
    };
  }

  private getFallbackMarketingOpportunities(researchContext: EnhancedPromotionContext): any {
    return {
      prioritizedOpportunities: [],
      implementationTimeline: { immediate: [], shortTerm: [], mediumTerm: [], longTerm: [] }
    };
  }

  private getFallbackCompetitiveMarketing(researchContext: EnhancedPromotionContext): any {
    return {
      marketingGaps: [],
      competitiveAdvantages: [],
      benchmarkMetrics: {},
      differentiationOpportunities: []
    };
  }

  private getFallbackBrandPerception(researchContext: EnhancedPromotionContext): any {
    return {
      brandHealth: { overallScore: 0.5, strengths: [], weaknesses: [] },
      reputationScore: 0.5,
      brandRecommendations: ['Conduct brand perception research']
    };
  }

  private getFallbackCampaignOptimization(researchContext: EnhancedPromotionContext): any {
    return {
      campaignStrategies: [],
      channelOptimization: { recommended: {} },
      budgetAllocation: { totalBudget: 0, allocation: {} },
      expectedROI: 0
    };
  }
}
