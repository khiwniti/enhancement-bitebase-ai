/**
 * Base Agent Class for BiteBase AI Agent System
 */

import { EventEmitter } from "events";
import { v4 as uuidv4 } from "uuid";
import { 
  AgentConfig, 
  AgentExecutionContext, 
  AgentExecutionResult, 
  DelegationTask 
} from "./types";
import { mcpManager } from "../mcp-manager";

export abstract class BaseAgent extends EventEmitter {
  protected config: AgentConfig;
  protected isInitialized = false;
  protected activeTasks = new Map<string, DelegationTask>();

  constructor(config: AgentConfig) {
    super();
    this.config = config;
  }

  /**
   * Initialize the agent
   */
  async initialize(): Promise<void> {
    console.log(`🤖 Initializing agent: ${this.config.name}`);
    
    // Verify required MCP servers are connected
    for (const mcpServerId of this.config.mcpServers) {
      if (!mcpManager.isConnected(mcpServerId)) {
        console.warn(`⚠️ MCP server ${mcpServerId} not connected for agent ${this.config.name}`);
      }
    }

    await this.onInitialize();
    this.isInitialized = true;
    
    console.log(`✅ Agent ${this.config.name} initialized`);
  }

  /**
   * Execute a task
   */
  async executeTask(
    task: DelegationTask, 
    context: AgentExecutionContext
  ): Promise<AgentExecutionResult> {
    const startTime = Date.now();
    
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Add task to active tasks
    this.activeTasks.set(task.id, { ...task, status: "in_progress" });
    
    this.emit("taskStarted", { task, context });

    try {
      console.log(`🚀 Executing task ${task.type} with agent ${this.config.name}`);
      
      const result = await this.executeWithRetry(task, context);
      
      // Update task status
      const completedTask = { ...task, status: "completed" as const, result };
      this.activeTasks.set(task.id, completedTask);
      
      this.emit("taskCompleted", { task: completedTask, result });
      
      return {
        success: true,
        data: result,
        executionTime: Date.now() - startTime,
        agentId: this.config.id,
      };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      // Update task status
      const failedTask = { ...task, status: "failed" as const };
      this.activeTasks.set(task.id, failedTask);
      
      this.emit("taskFailed", { task: failedTask, error });
      
      console.error(`❌ Task ${task.type} failed in agent ${this.config.name}:`, error);
      
      return {
        success: false,
        error: errorMessage,
        executionTime: Date.now() - startTime,
        agentId: this.config.id,
      };
    } finally {
      // Remove from active tasks after a delay
      setTimeout(() => {
        this.activeTasks.delete(task.id);
      }, 60000); // Keep for 1 minute for debugging
    }
  }

  /**
   * Execute task with retry logic
   */
  private async executeWithRetry(
    task: DelegationTask, 
    context: AgentExecutionContext
  ): Promise<any> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
      try {
        return await Promise.race([
          this.onExecuteTask(task, context),
          this.createTimeoutPromise(),
        ]);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("Unknown error");
        
        if (attempt < this.config.maxRetries) {
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000); // Exponential backoff
          console.log(`🔄 Retrying task ${task.type} in ${delay}ms (attempt ${attempt + 1}/${this.config.maxRetries})`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError || new Error("Task execution failed after all retries");
  }

  /**
   * Create timeout promise
   */
  private createTimeoutPromise(): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Task execution timeout after ${this.config.timeout}ms`));
      }, this.config.timeout);
    });
  }

  /**
   * Get agent status
   */
  getStatus() {
    return {
      id: this.config.id,
      name: this.config.name,
      isInitialized: this.isInitialized,
      activeTasks: this.activeTasks.size,
      capabilities: this.config.capabilities,
      mcpServers: this.config.mcpServers.map(id => ({
        id,
        connected: mcpManager.isConnected(id),
      })),
    };
  }

  /**
   * Get active tasks
   */
  getActiveTasks(): DelegationTask[] {
    return Array.from(this.activeTasks.values());
  }

  /**
   * Check if agent can handle a task type
   */
  canHandle(taskType: string): boolean {
    return this.config.capabilities.includes(taskType);
  }

  /**
   * Shutdown the agent
   */
  async shutdown(): Promise<void> {
    console.log(`🔌 Shutting down agent: ${this.config.name}`);
    
    // Cancel active tasks
    for (const [taskId, task] of this.activeTasks) {
      this.activeTasks.set(taskId, { ...task, status: "cancelled" });
    }
    
    await this.onShutdown();
    this.isInitialized = false;
    
    console.log(`✅ Agent ${this.config.name} shut down`);
  }

  /**
   * Call MCP server function
   */
  protected async callMCPFunction(
    serverId: string,
    functionName: string,
    parameters: any = {}
  ): Promise<any> {
    if (!mcpManager.isConnected(serverId)) {
      throw new Error(`MCP server ${serverId} is not connected`);
    }

    try {
      // This would be implemented to actually call the MCP server
      // For now, we'll simulate the call with realistic responses
      console.log(`📞 Calling MCP function ${functionName} on server ${serverId}`);

      // Simulate MCP call delay based on server type
      const delay = this.getMCPCallDelay(serverId);
      await new Promise(resolve => setTimeout(resolve, delay));

      return await this.simulateMCPResponse(serverId, functionName, parameters);
    } catch (error) {
      console.error(`❌ MCP call failed: ${serverId}.${functionName}`, error);
      throw error;
    }
  }

  /**
   * Get simulated delay for MCP calls
   */
  private getMCPCallDelay(serverId: string): number {
    const delays: Record<string, number> = {
      "playwright-mcp": 2000, // Web scraping takes longer
      "sqlite-mcp": 100,      // Database queries are fast
      "echarts-mcp": 500,     // Chart generation is moderate
      "mermaid-mcp": 500,     // Diagram generation is moderate
      "finance-tools-mcp": 1000, // Financial analysis takes time
      "gis-mcp": 1500,        // GIS operations are complex
    };
    return delays[serverId] || 300;
  }

  /**
   * Simulate realistic MCP responses
   */
  private async simulateMCPResponse(serverId: string, functionName: string, parameters: any): Promise<any> {
    // This would be replaced with actual MCP protocol calls
    const baseResponse = {
      success: true,
      serverId,
      functionName,
      timestamp: new Date().toISOString(),
    };

    // Return server-specific simulated responses
    switch (serverId) {
      case "playwright-mcp":
        return { ...baseResponse, data: this.simulateWebScrapingResponse(functionName, parameters) };
      case "sqlite-mcp":
        return { ...baseResponse, data: this.simulateDatabaseResponse(functionName, parameters) };
      case "echarts-mcp":
        return { ...baseResponse, data: this.simulateChartResponse(functionName, parameters) };
      default:
        return { ...baseResponse, data: `Simulated result from ${serverId}.${functionName}` };
    }
  }

  /**
   * Simulate web scraping responses
   */
  private simulateWebScrapingResponse(functionName: string, parameters: any): any {
    if (functionName.includes("wongnai")) {
      return {
        restaurants: [
          { name: "Sample Restaurant 1", rating: 4.2, priceRange: "$$", cuisine: "Thai" },
          { name: "Sample Restaurant 2", rating: 4.5, priceRange: "$$$", cuisine: "Italian" },
        ],
        totalFound: 25,
        scrapedAt: new Date().toISOString(),
      };
    }
    return { scraped: true, data: "Sample scraped data" };
  }

  /**
   * Simulate database responses
   */
  private simulateDatabaseResponse(functionName: string, parameters: any): any {
    return {
      query: functionName,
      results: [{ id: 1, data: "Sample data" }],
      rowCount: 1,
    };
  }

  /**
   * Simulate chart generation responses
   */
  private simulateChartResponse(functionName: string, parameters: any): any {
    return {
      chartType: parameters.type || "bar",
      chartConfig: { title: "Sample Chart", data: [] },
      imageUrl: "/api/charts/sample-chart.png",
    };
  }

  /**
   * Validate task parameters
   */
  protected validateTaskParameters(task: DelegationTask, requiredParams: string[]): void {
    for (const param of requiredParams) {
      if (!(param in task.parameters)) {
        throw new Error(`Missing required parameter: ${param}`);
      }
    }
  }

  // Abstract methods to be implemented by subclasses
  protected abstract onInitialize(): Promise<void>;
  protected abstract onExecuteTask(task: DelegationTask, context: AgentExecutionContext): Promise<any>;
  protected abstract onShutdown(): Promise<void>;
}

/**
 * Agent Factory
 */
export class AgentFactory {
  private static agents = new Map<string, typeof BaseAgent>();

  static register(agentType: string, agentClass: typeof BaseAgent): void {
    this.agents.set(agentType, agentClass);
  }

  static create(agentType: string, config: AgentConfig): BaseAgent {
    const AgentClass = this.agents.get(agentType);
    if (!AgentClass) {
      throw new Error(`Unknown agent type: ${agentType}`);
    }
    return new AgentClass(config);
  }

  static getRegisteredTypes(): string[] {
    return Array.from(this.agents.keys());
  }
}
