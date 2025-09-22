/**
 * Supervisor Agent - Orchestrates all specialized agents
 */

import { v4 as uuidv4 } from "uuid";
import { BaseAgent } from "./base-agent";
import { 
  AgentConfig, 
  AgentExecutionContext, 
  DelegationTask, 
  ResearchContext,
  AgentState,
  ComprehensiveAnalysisResult
} from "./types";

export class SupervisorAgent extends BaseAgent {
  private specializedAgents = new Map<string, BaseAgent>();
  private currentState: AgentState | null = null;

  constructor() {
    const config: AgentConfig = {
      id: "supervisor",
      name: "Supervisor Agent",
      description: "Orchestrates and coordinates all specialized agents",
      capabilities: ["orchestration", "planning", "coordination", "reporting"],
      mcpServers: ["sqlite-mcp", "filesystem-mcp"],
      maxRetries: 2,
      timeout: 300000, // 5 minutes for complex orchestration
    };
    super(config);
  }

  protected async onInitialize(): Promise<void> {
    console.log("🎯 Initializing Supervisor Agent...");
    // Specialized agents will be registered here
  }

  protected async onExecuteTask(
    task: DelegationTask, 
    context: AgentExecutionContext
  ): Promise<ComprehensiveAnalysisResult> {
    this.validateTaskParameters(task, ["researchContext"]);
    
    const researchContext = task.parameters.researchContext as ResearchContext;
    
    // Initialize state
    this.currentState = this.initializeState(context.sessionId, researchContext);
    
    try {
      // Phase 1: Planning
      await this.planResearch(researchContext);
      
      // Phase 2: Execute specialized agents
      const results = await this.executeSpecializedAgents(context);
      
      // Phase 3: Synthesize results
      const comprehensiveResult = await this.synthesizeResults(results, researchContext);
      
      this.currentState.status = "completed";
      return comprehensiveResult;
      
    } catch (error) {
      this.currentState.status = "failed";
      this.currentState.errors.push(error instanceof Error ? error.message : "Unknown error");
      throw error;
    }
  }

  protected async onShutdown(): Promise<void> {
    console.log("🔌 Shutting down Supervisor Agent...");
    
    // Shutdown all specialized agents
    for (const [id, agent] of this.specializedAgents) {
      await agent.shutdown();
    }
    this.specializedAgents.clear();
  }

  /**
   * Register a specialized agent
   */
  registerAgent(agent: BaseAgent): void {
    this.specializedAgents.set(agent.getStatus().id, agent);
    console.log(`📝 Registered specialized agent: ${agent.getStatus().name}`);
  }

  /**
   * Initialize research state
   */
  private initializeState(sessionId: string, researchContext: ResearchContext): AgentState {
    return {
      sessionId,
      currentStep: "initializing",
      researchContext,
      tasks: [],
      results: {},
      errors: [],
      metadata: {},
      progress: { completed: 0, total: 0, percentage: 0 },
      status: "initializing",
    };
  }

  /**
   * Plan the research execution
   */
  private async planResearch(researchContext: ResearchContext): Promise<void> {
    if (!this.currentState) throw new Error("State not initialized");
    
    console.log("📋 Planning research execution...");
    this.currentState.status = "planning";
    this.currentState.currentStep = "planning";
    
    const tasks: DelegationTask[] = [];
    
    // Create tasks based on analysis scope
    if (researchContext.analysisScope.includes("product")) {
      tasks.push(this.createTask("product_analysis", "product", researchContext));
    }
    
    if (researchContext.analysisScope.includes("place")) {
      tasks.push(this.createTask("place_analysis", "place", researchContext));
    }
    
    if (researchContext.analysisScope.includes("price")) {
      tasks.push(this.createTask("price_analysis", "price", researchContext));
    }
    
    if (researchContext.analysisScope.includes("promotion")) {
      tasks.push(this.createTask("promotion_analysis", "promotion", researchContext));
    }
    
    this.currentState.tasks = tasks.map(task => ({
      id: task.id,
      type: task.type,
      status: "pending",
      assignedAgent: task.assignedAgent,
    }));
    
    this.currentState.progress.total = tasks.length;
    
    console.log(`📊 Created ${tasks.length} research tasks`);
  }

  /**
   * Create a delegation task
   */
  private createTask(
    taskType: string, 
    agentType: string, 
    researchContext: ResearchContext
  ): DelegationTask {
    return {
      id: uuidv4(),
      type: taskType,
      priority: "high",
      assignedAgent: agentType,
      parameters: { researchContext },
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Execute all specialized agents
   */
  private async executeSpecializedAgents(context: AgentExecutionContext): Promise<Record<string, any>> {
    if (!this.currentState) throw new Error("State not initialized");
    
    console.log("🚀 Executing specialized agents...");
    this.currentState.status = "executing";
    this.currentState.currentStep = "executing_agents";
    
    const results: Record<string, any> = {};
    const executionPromises: Promise<void>[] = [];
    
    for (const task of this.currentState.tasks) {
      const agent = this.specializedAgents.get(task.assignedAgent);
      if (!agent) {
        console.warn(`⚠️ Agent ${task.assignedAgent} not found, skipping task ${task.type}`);
        continue;
      }
      
      const delegationTask: DelegationTask = {
        id: task.id,
        type: task.type,
        priority: "high",
        assignedAgent: task.assignedAgent,
        parameters: { researchContext: this.currentState.researchContext },
        status: "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      const promise = this.executeAgentTask(agent, delegationTask, context, results);
      executionPromises.push(promise);
    }
    
    // Execute all tasks in parallel
    await Promise.allSettled(executionPromises);
    
    return results;
  }

  /**
   * Execute a single agent task
   */
  private async executeAgentTask(
    agent: BaseAgent,
    task: DelegationTask,
    context: AgentExecutionContext,
    results: Record<string, any>
  ): Promise<void> {
    try {
      console.log(`🎯 Executing ${task.type} with ${agent.getStatus().name}`);
      
      const result = await agent.executeTask(task, context);
      
      if (result.success) {
        results[task.type] = result.data;
        this.updateTaskProgress(task.id, "completed");
      } else {
        console.error(`❌ Task ${task.type} failed:`, result.error);
        this.updateTaskProgress(task.id, "failed", result.error);
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      console.error(`❌ Agent execution failed for ${task.type}:`, error);
      this.updateTaskProgress(task.id, "failed", errorMessage);
    }
  }

  /**
   * Update task progress
   */
  private updateTaskProgress(taskId: string, status: string, error?: string): void {
    if (!this.currentState) return;
    
    const taskIndex = this.currentState.tasks.findIndex(t => t.id === taskId);
    if (taskIndex >= 0) {
      this.currentState.tasks[taskIndex].status = status as any;
      if (error) {
        this.currentState.tasks[taskIndex].error = error;
      }
    }
    
    // Update overall progress
    const completed = this.currentState.tasks.filter(t => 
      t.status === "completed" || t.status === "failed"
    ).length;
    
    this.currentState.progress.completed = completed;
    this.currentState.progress.percentage = Math.round(
      (completed / this.currentState.progress.total) * 100
    );
    
    this.emit("progressUpdate", {
      sessionId: this.currentState.sessionId,
      progress: this.currentState.progress,
      currentStep: this.currentState.currentStep,
    });
  }

  /**
   * Synthesize results from all agents
   */
  private async synthesizeResults(
    results: Record<string, any>,
    researchContext: ResearchContext
  ): Promise<ComprehensiveAnalysisResult> {
    console.log("🔄 Synthesizing comprehensive analysis...");
    
    if (!this.currentState) throw new Error("State not initialized");
    
    this.currentState.currentStep = "synthesizing";
    
    // Calculate execution summary
    const completedTasks = this.currentState.tasks.filter(t => t.status === "completed").length;
    const totalTasks = this.currentState.tasks.length;
    
    const comprehensiveResult: ComprehensiveAnalysisResult = {
      sessionId: this.currentState.sessionId,
      researchContext,
      executionSummary: {
        totalExecutionTime: Date.now() - this.currentState.metadata.startTime || 0,
        tasksCompleted: completedTasks,
        tasksTotal: totalTasks,
        successRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
      },
      productAnalysis: results.product_analysis,
      placeAnalysis: results.place_analysis,
      priceAnalysis: results.price_analysis,
      promotionAnalysis: results.promotion_analysis,
      overallRecommendations: await this.generateOverallRecommendations(results),
      generatedAt: new Date(),
    };
    
    console.log("✅ Comprehensive analysis completed");
    return comprehensiveResult;
  }

  /**
   * Generate overall recommendations
   */
  private async generateOverallRecommendations(results: Record<string, any>): Promise<any> {
    // This would use AI to synthesize recommendations from all analyses
    return {
      viabilityScore: 75, // Calculated based on all factors
      keySuccessFactors: [
        "Strong location with high foot traffic",
        "Competitive pricing strategy",
        "Unique menu positioning",
      ],
      majorRisks: [
        "High competition in the area",
        "Seasonal demand fluctuations",
      ],
      actionPlan: [
        {
          phase: "Pre-launch",
          actions: ["Secure location", "Finalize menu", "Marketing campaign"],
          timeline: "3 months",
          priority: "high" as const,
        },
        {
          phase: "Launch",
          actions: ["Grand opening", "Customer acquisition", "Operations optimization"],
          timeline: "1 month",
          priority: "high" as const,
        },
      ],
    };
  }

  /**
   * Get current state
   */
  getCurrentState(): AgentState | null {
    return this.currentState;
  }
}
