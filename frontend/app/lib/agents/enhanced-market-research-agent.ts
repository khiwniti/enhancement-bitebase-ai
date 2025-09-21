/**
 * Enhanced Market Research Agent - Deep agent implementation
 * Uses LangChain deep agents patterns for comprehensive market research
 */

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { 
  DeepAgentState, 
  DeepAgentStateUtils, 
  DeepResearchContext 
} from "./deep-agent-state";
import { createDeepAgentTools, DeepAgentTools } from "./deep-agent-tools";
import { BaseAgent } from "./base-agent";

export interface MarketResearchResult {
  success: boolean;
  sessionId: string;
  researchContext: DeepResearchContext;
  findings: {
    executiveSummary: string;
    keyInsights: string[];
    recommendations: string[];
    riskAssessment: string[];
    implementationPlan: string[];
  };
  files: Record<string, string>;
  progress: number;
  executionTime: number;
  error?: string;
}

/**
 * Enhanced Market Research Agent with deep agent capabilities
 */
export class EnhancedMarketResearchAgent {
  private model: ChatOpenAI;
  private agentRegistry: Map<string, BaseAgent>;
  private state: DeepAgentState | null = null;
  private tools: DeepAgentTools | null = null;

  constructor(
    apiKey: string,
    agentRegistry: Map<string, BaseAgent>,
    modelName: string = "gpt-4-turbo-preview"
  ) {
    this.model = new ChatOpenAI({
      openAIApiKey: apiKey,
      modelName,
      temperature: 0.1,
      streaming: true,
    });
    
    this.agentRegistry = agentRegistry;
  }

  /**
   * Execute comprehensive market research
   */
  async executeResearch(researchContext: DeepResearchContext): Promise<MarketResearchResult> {
    const startTime = Date.now();
    const sessionId = `research_${Date.now()}`;
    
    console.log("🚀 Starting Enhanced Market Research");
    console.log(`Session: ${sessionId}`);
    console.log(`Restaurant: ${researchContext.restaurantType} - ${researchContext.cuisine}`);
    console.log(`Location: ${researchContext.location.address}`);

    try {
      // Initialize state and tools
      this.state = DeepAgentStateUtils.createInitialState(sessionId, researchContext);
      this.tools = createDeepAgentTools(this.state, this.agentRegistry);

      // Execute research phases
      await this.initializeResearch();
      await this.planResearch();
      await this.collectData();
      await this.analyzeData();
      await this.synthesizeResults();
      await this.generateReport();

      const executionTime = Date.now() - startTime;

      // Extract findings from files
      const findings = this.extractFindings();

      console.log("✅ Market research completed successfully");
      console.log(`Execution time: ${executionTime}ms`);
      console.log(`Files created: ${Object.keys(this.state.files).length}`);
      console.log(`Progress: ${this.state.progress}%`);

      return {
        success: true,
        sessionId,
        researchContext,
        findings,
        files: this.state.files,
        progress: this.state.progress || 100,
        executionTime,
      };
    } catch (error) {
      console.error("❌ Market research failed:", error);
      
      return {
        success: false,
        sessionId,
        researchContext,
        findings: {
          executiveSummary: "Research failed due to an error.",
          keyInsights: [],
          recommendations: [],
          riskAssessment: [`Research execution error: ${error instanceof Error ? error.message : "Unknown error"}`],
          implementationPlan: [],
        },
        files: this.state?.files || {},
        progress: this.state?.progress || 0,
        executionTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Initialize research session
   */
  private async initializeResearch(): Promise<void> {
    if (!this.state || !this.tools) {
      throw new Error("State or tools not initialized");
    }

    console.log("📋 Initializing Research Session");
    
    const initPrompt = `You are an expert market research agent starting a comprehensive analysis for a ${this.state.researchContext.restaurantType} restaurant.

Research Context:
- Restaurant Type: ${this.state.researchContext.restaurantType}
- Cuisine: ${this.state.researchContext.cuisine}
- Location: ${this.state.researchContext.location.address}
- Business Model: ${this.state.researchContext.businessModel}
- Analysis Depth: ${this.state.researchContext.analysisDepth}
- Priority Areas: ${this.state.researchContext.priorityAreas.join(', ')}
- Budget Range: ${this.state.researchContext.budget.currency} ${this.state.researchContext.budget.min}-${this.state.researchContext.budget.max}

Initialize the research session by:
1. Creating a comprehensive TODO list for this research project
2. Storing initial research context summary

Use the available tools to set up the research framework.`;

    await this.executeAgentStep(initPrompt, "Initialization");
    DeepAgentStateUtils.updatePhase(this.state, 'planning');
    this.state.progress = 15;
  }

  /**
   * Plan the research approach
   */
  private async planResearch(): Promise<void> {
    if (!this.state || !this.tools) {
      throw new Error("State or tools not initialized");
    }

    console.log("📋 Planning Research Approach");

    const planPrompt = `Review your current TODO list and create a detailed research plan.

Your task is to plan data collection across the priority areas: ${this.state.researchContext.priorityAreas.join(', ')}

For each priority area, determine:
1. What specific data needs to be collected
2. Which specialized agents should handle each task
3. What analysis methods will be applied
4. Expected outcomes and deliverables

Update your TODO list with specific, actionable tasks and store a research plan document.`;

    await this.executeAgentStep(planPrompt, "Planning");
    DeepAgentStateUtils.updatePhase(this.state, 'data_collection');
    this.state.progress = 30;
  }

  /**
   * Collect data from various sources
   */
  private async collectData(): Promise<void> {
    if (!this.state || !this.tools) {
      throw new Error("State or tools not initialized");
    }

    console.log("🔍 Collecting Research Data");

    const dataPrompt = `Execute data collection for the market research. Use task delegation to gather data from specialized agents.

Priority Areas: ${this.state.researchContext.priorityAreas.join(', ')}

For each priority area:
1. Delegate specific tasks to appropriate agents (product, place, price, promotion)
2. Collect comprehensive data about competitors, market conditions, customer preferences
3. Gather location-specific insights, demographic data, and business intelligence
4. Store all collected data in organized files for analysis

Update your progress by marking data collection tasks as completed.`;

    await this.executeAgentStep(dataPrompt, "Data Collection");
    DeepAgentStateUtils.updatePhase(this.state, 'analysis');
    this.state.progress = 55;
  }

  /**
   * Analyze collected data
   */
  private async analyzeData(): Promise<void> {
    if (!this.state || !this.tools) {
      throw new Error("State or tools not initialized");
    }

    console.log("📊 Analyzing Research Data");

    const analysisPrompt = `Analyze all collected data to generate insights and recommendations.

Tasks:
1. Review all data files in your virtual file system
2. Identify patterns, trends, and opportunities
3. Assess market viability and competitive landscape
4. Evaluate risks and challenges
5. Generate preliminary insights for each priority area
6. Store analysis results in organized files

Focus on actionable insights that will inform strategic recommendations.`;

    await this.executeAgentStep(analysisPrompt, "Data Analysis");
    DeepAgentStateUtils.updatePhase(this.state, 'synthesis');
    this.state.progress = 75;
  }

  /**
   * Synthesize results into recommendations
   */
  private async synthesizeResults(): Promise<void> {
    if (!this.state || !this.tools) {
      throw new Error("State or tools not initialized");
    }

    console.log("🔗 Synthesizing Research Results");

    const synthesisPrompt = `Synthesize all analysis results into comprehensive business recommendations.

Create a comprehensive synthesis that includes:
1. Executive Summary with key findings
2. Strategic Recommendations by priority area
3. Market Opportunity Assessment
4. Risk Analysis and Mitigation Strategies
5. Financial Viability Assessment
6. Implementation Plan with timelines
7. Success Metrics and KPIs

Store the synthesis in "research_synthesis.md" with clear, actionable recommendations.`;

    await this.executeAgentStep(synthesisPrompt, "Synthesis");
    DeepAgentStateUtils.updatePhase(this.state, 'reporting');
    this.state.progress = 90;
  }

  /**
   * Generate final research report
   */
  private async generateReport(): Promise<void> {
    if (!this.state || !this.tools) {
      throw new Error("State or tools not initialized");
    }

    console.log("📝 Generating Final Report");

    const reportPrompt = `Create the final comprehensive market research report.

Generate a professional, executive-ready report that consolidates all findings:
1. Executive Summary with clear go/no-go recommendation
2. Market Analysis by priority area
3. Competitive Landscape Assessment
4. Financial Projections and ROI Analysis
5. Risk Assessment with mitigation strategies
6. Detailed Implementation Roadmap
7. Success Metrics and Monitoring Plan

Store the final report as "final_market_research_report.md" and mark all tasks as completed.
The report should be clear, actionable, and provide everything needed for decision-making.`;

    await this.executeAgentStep(reportPrompt, "Final Report");
    DeepAgentStateUtils.updatePhase(this.state, 'completed');
    this.state.progress = 100;
  }

  /**
   * Execute a single agent step with tool usage
   */
  private async executeAgentStep(prompt: string, stepName: string): Promise<void> {
    if (!this.state || !this.tools) {
      throw new Error("State or tools not initialized");
    }

    const message = new HumanMessage({ content: prompt });
    
    // Get model response with tools
    const response = await this.model.bindTools(this.tools.all).invoke([
      ...this.state.messages,
      message,
    ]);

    // Execute any tool calls
    if (response.tool_calls && response.tool_calls.length > 0) {
      console.log(`${stepName}: Executing ${response.tool_calls.length} tool calls`);
      
      for (const toolCall of response.tool_calls) {
        const tool = this.tools.all.find(t => t.name === toolCall.name);
        if (tool) {
          try {
            const toolResult = await tool.invoke(JSON.stringify(toolCall.args));
            console.log(`✓ Tool ${toolCall.name} executed successfully`);
          } catch (error) {
            console.error(`✗ Tool ${toolCall.name} failed:`, error);
          }
        }
      }
    }

    // Update state with new message
    this.state.messages.push(message, response);
  }

  /**
   * Extract findings from stored files
   */
  private extractFindings(): MarketResearchResult['findings'] {
    if (!this.state) {
      return {
        executiveSummary: "No research data available",
        keyInsights: [],
        recommendations: [],
        riskAssessment: [],
        implementationPlan: [],
      };
    }

    const files = this.state.files;
    
    // Try to extract from final report first
    const finalReport = files['final_market_research_report.md'] || files['research_synthesis.md'] || '';
    
    if (finalReport) {
      return this.parseReportContent(finalReport);
    }

    // Fallback: extract from individual files
    return {
      executiveSummary: this.extractSection(files, 'executive', 'summary') || "Research completed with limited report generation",
      keyInsights: this.extractListItems(files, 'insights', 'findings'),
      recommendations: this.extractListItems(files, 'recommendations', 'strategies'),
      riskAssessment: this.extractListItems(files, 'risks', 'challenges'),
      implementationPlan: this.extractListItems(files, 'implementation', 'plan'),
    };
  }

  /**
   * Parse structured report content
   */
  private parseReportContent(content: string): MarketResearchResult['findings'] {
    const sections = {
      executiveSummary: this.extractSectionFromReport(content, 'executive summary') || 
                       this.extractSectionFromReport(content, 'summary') || 
                       "Comprehensive market research analysis completed",
      keyInsights: this.extractListFromReport(content, 'key findings') ||
                   this.extractListFromReport(content, 'insights') || [],
      recommendations: this.extractListFromReport(content, 'recommendations') ||
                      this.extractListFromReport(content, 'strategies') || [],
      riskAssessment: this.extractListFromReport(content, 'risks') ||
                     this.extractListFromReport(content, 'challenges') || [],
      implementationPlan: this.extractListFromReport(content, 'implementation') ||
                         this.extractListFromReport(content, 'roadmap') || [],
    };

    return sections;
  }

  /**
   * Extract section from report content
   */
  private extractSectionFromReport(content: string, sectionName: string): string | null {
    const regex = new RegExp(`#{1,3}\\s*${sectionName}[^#]*?([\\s\\S]*?)(?=#{1,3}|$)`, 'i');
    const match = content.match(regex);
    return match ? match[1].trim().substring(0, 500) : null;
  }

  /**
   * Extract list from report content
   */
  private extractListFromReport(content: string, sectionName: string): string[] {
    const section = this.extractSectionFromReport(content, sectionName);
    if (!section) return [];

    const listItems = section.match(/^[-*]\s+(.+)$/gm) || [];
    return listItems.map(item => item.replace(/^[-*]\s+/, '').trim()).slice(0, 10);
  }

  /**
   * Extract section from files
   */
  private extractSection(files: Record<string, string>, ...keywords: string[]): string | null {
    for (const [filename, content] of Object.entries(files)) {
      if (keywords.some(keyword => filename.toLowerCase().includes(keyword))) {
        return content.substring(0, 500);
      }
    }
    return null;
  }

  /**
   * Extract list items from files
   */
  private extractListItems(files: Record<string, string>, ...keywords: string[]): string[] {
    const items: string[] = [];
    
    for (const [filename, content] of Object.entries(files)) {
      if (keywords.some(keyword => filename.toLowerCase().includes(keyword))) {
        const listItems = content.match(/^[-*]\s+(.+)$/gm) || [];
        items.push(...listItems.map(item => item.replace(/^[-*]\s+/, '').trim()));
      }
    }
    
    return items.slice(0, 10); // Limit to 10 items
  }
}
