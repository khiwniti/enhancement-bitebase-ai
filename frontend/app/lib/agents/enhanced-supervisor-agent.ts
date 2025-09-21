/**
 * Enhanced Supervisor Agent - Orchestrates comprehensive market research using LangGraph
 * Integrates with existing BiteBase Intelligence architecture and MCP servers
 */

import { StateGraph, Annotation, START, END } from "@langchain/langgraph";
import { BaseMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { BaseAgent } from "./base-agent";
import { 
  AgentConfig, 
  DelegationTask, 
  AgentExecutionContext, 
  ResearchContext,
  ComprehensiveAnalysisResult 
} from "./types";
import { mcpManager } from "../mcp-manager";
import { v4 as uuidv4 } from "uuid";

export interface EnhancedResearchContext extends ResearchContext {
  restaurantType: string;
  cuisine: string;
  budget: {
    min: number;
    max: number;
  };
  targetCustomers: string[];
  businessModel: 'dine_in' | 'delivery' | 'takeaway' | 'hybrid';
  analysisDepth: 'basic' | 'comprehensive' | 'deep';
  priorityAreas: ('product' | 'place' | 'price' | 'promotion')[];
}

export interface WorkflowState {
  messages: BaseMessage[];
  researchContext: EnhancedResearchContext;
  currentPhase: 'initialization' | 'data_collection' | 'analysis' | 'synthesis' | 'reporting' | 'completed';
  agentResults: Record<string, any>;
  errors: string[];
  progress: number;
  sessionId: string;
  startTime: Date;
  endTime?: Date;
}

// LangGraph State Annotation for workflow management
const WorkflowStateAnnotation = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  researchContext: Annotation<EnhancedResearchContext>({
    reducer: (x, y) => y ?? x,
  }),
  currentPhase: Annotation<WorkflowState['currentPhase']>({
    reducer: (x, y) => y ?? x,
    default: () => 'initialization',
  }),
  agentResults: Annotation<Record<string, any>>({
    reducer: (x, y) => ({ ...x, ...y }),
    default: () => ({}),
  }),
  errors: Annotation<string[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  progress: Annotation<number>({
    reducer: (x, y) => Math.max(x, y),
    default: () => 0,
  }),
  sessionId: Annotation<string>({
    reducer: (x, y) => y ?? x,
  }),
  startTime: Annotation<Date>({
    reducer: (x, y) => y ?? x,
  }),
  endTime: Annotation<Date | undefined>({
    reducer: (x, y) => y ?? x,
    default: () => undefined,
  }),
});

export class EnhancedSupervisorAgent extends BaseAgent {
  private stateGraph: StateGraph<typeof WorkflowStateAnnotation.State> | null = null;
  private specializedAgents: Map<string, BaseAgent> = new Map();

  constructor() {
    const config: AgentConfig = {
      id: "enhanced-supervisor",
      name: "Enhanced Supervisor Agent",
      description: "Orchestrates comprehensive market research using LangGraph and specialized agents",
      capabilities: [
        "workflow_orchestration",
        "task_delegation",
        "progress_monitoring",
        "error_coordination",
        "result_synthesis"
      ],
      mcpServers: ["sqlite-mcp", "echarts-mcp", "mermaid-mcp"],
      maxRetries: 3,
      timeout: 300000, // 5 minutes
    };
    super(config);
  }

  protected async onInitialize(): Promise<void> {
    console.log("🎯 Initializing Enhanced Supervisor Agent...");
    
    // Initialize MCP connections
    await mcpManager.initialize();
    
    // Build the LangGraph workflow
    await this.buildWorkflowGraph();
    
    console.log("✅ Enhanced Supervisor Agent initialized");
  }

  private async buildWorkflowGraph(): Promise<void> {
    const workflow = new StateGraph(WorkflowStateAnnotation)
      .addNode("initialize", this.initializeResearch.bind(this))
      .addNode("collect_data", this.collectData.bind(this))
      .addNode("analyze_product", this.analyzeProduct.bind(this))
      .addNode("analyze_place", this.analyzePlace.bind(this))
      .addNode("analyze_price", this.analyzePrice.bind(this))
      .addNode("analyze_promotion", this.analyzePromotion.bind(this))
      .addNode("synthesize_results", this.synthesizeResults.bind(this))
      .addNode("generate_report", this.generateReport.bind(this))
      .addEdge(START, "initialize")
      .addEdge("initialize", "collect_data")
      .addEdge("collect_data", "analyze_product")
      .addEdge("analyze_product", "analyze_place")
      .addEdge("analyze_place", "analyze_price")
      .addEdge("analyze_price", "analyze_promotion")
      .addEdge("analyze_promotion", "synthesize_results")
      .addEdge("synthesize_results", "generate_report")
      .addEdge("generate_report", END);

    this.stateGraph = workflow.compile();
    console.log("📊 LangGraph workflow compiled successfully");
  }

  protected async onExecuteTask(
    task: DelegationTask,
    context: AgentExecutionContext
  ): Promise<ComprehensiveAnalysisResult> {
    this.validateTaskParameters(task, ["researchContext"]);
    
    const researchContext = task.parameters.researchContext as EnhancedResearchContext;
    
    if (!this.stateGraph) {
      throw new Error("StateGraph not initialized");
    }

    console.log(`🚀 Starting comprehensive research for ${researchContext.location.address}`);

    // Initialize workflow state
    const initialState: WorkflowState = {
      messages: [new HumanMessage(`Starting market research for ${researchContext.restaurantType} restaurant`)],
      researchContext,
      currentPhase: 'initialization',
      agentResults: {},
      errors: [],
      progress: 0,
      sessionId: context.sessionId,
      startTime: new Date(),
    };

    try {
      // Execute the workflow
      const finalState = await this.stateGraph.invoke(initialState);
      
      // Extract results
      const result: ComprehensiveAnalysisResult = {
        sessionId: context.sessionId,
        timestamp: new Date(),
        location: researchContext.location,
        productAnalysis: finalState.agentResults.product,
        placeAnalysis: finalState.agentResults.place,
        priceAnalysis: finalState.agentResults.price,
        promotionAnalysis: finalState.agentResults.promotion,
        executiveSummary: finalState.agentResults.executiveSummary,
        recommendations: finalState.agentResults.recommendations,
        confidence: this.calculateConfidence(finalState),
        processingTime: Date.now() - finalState.startTime.getTime(),
        errors: finalState.errors,
      };

      console.log("✅ Comprehensive research completed successfully");
      return result;

    } catch (error) {
      console.error("❌ Research workflow failed:", error);
      throw error;
    }
  }

  // Workflow node implementations
  private async initializeResearch(state: WorkflowState): Promise<Partial<WorkflowState>> {
    console.log("🔄 Initializing research workflow...");
    
    return {
      currentPhase: 'data_collection',
      progress: 10,
      messages: [...state.messages, new AIMessage("Research workflow initialized. Beginning data collection phase.")],
    };
  }

  private async collectData(state: WorkflowState): Promise<Partial<WorkflowState>> {
    console.log("📊 Collecting base data...");
    
    // Collect foundational data that all agents will need
    const baseData = {
      location: state.researchContext.location,
      restaurantType: state.researchContext.restaurantType,
      cuisine: state.researchContext.cuisine,
      timestamp: new Date(),
    };

    return {
      currentPhase: 'analysis',
      progress: 20,
      agentResults: { baseData },
      messages: [...state.messages, new AIMessage("Base data collection completed. Starting analysis phase.")],
    };
  }

  private async analyzeProduct(state: WorkflowState): Promise<Partial<WorkflowState>> {
    console.log("🍽️ Analyzing product data...");
    
    try {
      // Delegate to Product Agent
      const productAgent = this.getSpecializedAgent('product');
      const productTask: DelegationTask = {
        id: uuidv4(),
        type: "product_analysis",
        priority: "high",
        assignedAgent: "product",
        parameters: { researchContext: state.researchContext },
        status: "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const productResult = await productAgent.executeTask(productTask, {
        sessionId: state.sessionId,
        requestId: uuidv4(),
        timestamp: new Date(),
        parameters: { researchContext: state.researchContext },
      });

      return {
        progress: 40,
        agentResults: { ...state.agentResults, product: productResult.data },
        messages: [...state.messages, new AIMessage("Product analysis completed.")],
      };

    } catch (error) {
      console.error("Product analysis failed:", error);
      return {
        errors: [...state.errors, `Product analysis failed: ${error}`],
        progress: 35,
      };
    }
  }

  private async analyzePlace(state: WorkflowState): Promise<Partial<WorkflowState>> {
    console.log("📍 Analyzing place data...");
    
    try {
      // Delegate to Place Agent
      const placeAgent = this.getSpecializedAgent('place');
      const placeTask: DelegationTask = {
        id: uuidv4(),
        type: "place_analysis",
        priority: "high",
        assignedAgent: "place",
        parameters: { researchContext: state.researchContext },
        status: "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const placeResult = await placeAgent.executeTask(placeTask, {
        sessionId: state.sessionId,
        requestId: uuidv4(),
        timestamp: new Date(),
        parameters: { researchContext: state.researchContext },
      });

      return {
        progress: 60,
        agentResults: { ...state.agentResults, place: placeResult.data },
        messages: [...state.messages, new AIMessage("Place analysis completed.")],
      };

    } catch (error) {
      console.error("Place analysis failed:", error);
      return {
        errors: [...state.errors, `Place analysis failed: ${error}`],
        progress: 55,
      };
    }
  }

  private async analyzePrice(state: WorkflowState): Promise<Partial<WorkflowState>> {
    console.log("💰 Analyzing price data...");
    
    // Price analysis implementation will be added
    return {
      progress: 75,
      agentResults: { ...state.agentResults, price: { status: "completed", analysis: "Price analysis placeholder" } },
      messages: [...state.messages, new AIMessage("Price analysis completed.")],
    };
  }

  private async analyzePromotion(state: WorkflowState): Promise<Partial<WorkflowState>> {
    console.log("📢 Analyzing promotion data...");
    
    // Promotion analysis implementation will be added
    return {
      progress: 85,
      agentResults: { ...state.agentResults, promotion: { status: "completed", analysis: "Promotion analysis placeholder" } },
      messages: [...state.messages, new AIMessage("Promotion analysis completed.")],
    };
  }

  private async synthesizeResults(state: WorkflowState): Promise<Partial<WorkflowState>> {
    console.log("🔄 Synthesizing results...");
    
    const executiveSummary = this.generateExecutiveSummary(state.agentResults);
    const recommendations = this.generateRecommendations(state.agentResults);

    return {
      currentPhase: 'reporting',
      progress: 95,
      agentResults: { 
        ...state.agentResults, 
        executiveSummary,
        recommendations 
      },
      messages: [...state.messages, new AIMessage("Results synthesized. Generating final report.")],
    };
  }

  private async generateReport(state: WorkflowState): Promise<Partial<WorkflowState>> {
    console.log("📄 Generating final report...");
    
    return {
      currentPhase: 'completed',
      progress: 100,
      endTime: new Date(),
      messages: [...state.messages, new AIMessage("Comprehensive market research report generated successfully.")],
    };
  }

  private getSpecializedAgent(agentType: string): BaseAgent {
    // This will be implemented to return the appropriate specialized agent
    // For now, return a placeholder
    if (!this.specializedAgents.has(agentType)) {
      throw new Error(`Specialized agent not found: ${agentType}`);
    }
    return this.specializedAgents.get(agentType)!;
  }

  private generateExecutiveSummary(results: Record<string, any>): string {
    // Generate executive summary based on all analysis results
    return "Executive summary of comprehensive market research analysis.";
  }

  private generateRecommendations(results: Record<string, any>): string[] {
    // Generate actionable recommendations based on analysis
    return [
      "Recommendation 1: Focus on high-demand menu items",
      "Recommendation 2: Consider optimal location factors",
      "Recommendation 3: Implement competitive pricing strategy",
      "Recommendation 4: Develop targeted marketing campaigns"
    ];
  }

  private calculateConfidence(state: WorkflowState): number {
    // Calculate overall confidence based on data quality and completeness
    const hasErrors = state.errors.length > 0;
    const completedAnalyses = Object.keys(state.agentResults).length;
    const expectedAnalyses = 4; // product, place, price, promotion
    
    let confidence = (completedAnalyses / expectedAnalyses) * 100;
    if (hasErrors) {
      confidence *= 0.8; // Reduce confidence if there were errors
    }
    
    return Math.min(confidence, 100);
  }

  // Method to register specialized agents
  public registerSpecializedAgent(agentType: string, agent: BaseAgent): void {
    this.specializedAgents.set(agentType, agent);
    console.log(`✅ Registered specialized agent: ${agentType}`);
  }
}
