/**
 * Agent Orchestrator - Main entry point for the BiteBase AI Agent System
 */

import { EventEmitter } from "events";
import { SupervisorAgent } from "./supervisor-agent";
import { ProductAgent } from "./product-agent";
import { PlaceAgent } from "./place-agent";
import { mcpManager } from "../mcp-manager";
import { 
  ResearchContext, 
  AgentExecutionContext, 
  ComprehensiveAnalysisResult,
  DelegationTask 
} from "./types";
import { v4 as uuidv4 } from "uuid";

export class AgentOrchestrator extends EventEmitter {
  private supervisorAgent: SupervisorAgent;
  private isInitialized = false;
  private activeSessions = new Map<string, any>();

  constructor() {
    super();
    this.supervisorAgent = new SupervisorAgent();
    this.setupEventHandlers();
  }

  /**
   * Initialize the orchestrator and all agents
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    console.log("🚀 Initializing BiteBase AI Agent System...");

    try {
      // Initialize MCP Manager first
      await mcpManager.initialize();

      // Initialize supervisor agent
      await this.supervisorAgent.initialize();

      // Register specialized agents
      await this.registerSpecializedAgents();

      this.isInitialized = true;
      console.log("✅ Agent System initialized successfully");

    } catch (error) {
      console.error("❌ Failed to initialize Agent System:", error);
      throw error;
    }
  }

  /**
   * Register all specialized agents with the supervisor
   */
  private async registerSpecializedAgents(): Promise<void> {
    console.log("📝 Registering specialized agents...");

    // Create and register Product Agent
    const productAgent = new ProductAgent();
    await productAgent.initialize();
    this.supervisorAgent.registerAgent(productAgent);

    // Create and register Place Agent
    const placeAgent = new PlaceAgent();
    await placeAgent.initialize();
    this.supervisorAgent.registerAgent(placeAgent);

    // TODO: Add Price Agent and Promotion Agent
    // const priceAgent = new PriceAgent();
    // await priceAgent.initialize();
    // this.supervisorAgent.registerAgent(priceAgent);

    // const promotionAgent = new PromotionAgent();
    // await promotionAgent.initialize();
    // this.supervisorAgent.registerAgent(promotionAgent);

    console.log("✅ All specialized agents registered");
  }

  /**
   * Execute comprehensive market research
   */
  async executeResearch(
    researchContext: ResearchContext,
    userId?: string
  ): Promise<ComprehensiveAnalysisResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const sessionId = researchContext.sessionId;
    console.log(`🎯 Starting research session: ${sessionId}`);

    // Create execution context
    const executionContext: AgentExecutionContext = {
      sessionId,
      userId,
      requestId: uuidv4(),
      timestamp: new Date(),
      parameters: { researchContext },
    };

    // Store session
    this.activeSessions.set(sessionId, {
      context: executionContext,
      startTime: Date.now(),
      status: "running",
    });

    try {
      // Create main research task
      const researchTask: DelegationTask = {
        id: uuidv4(),
        type: "comprehensive_research",
        priority: "high",
        assignedAgent: "supervisor",
        parameters: { researchContext },
        status: "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Execute research through supervisor
      const result = await this.supervisorAgent.executeTask(researchTask, executionContext);

      if (!result.success) {
        throw new Error(result.error || "Research execution failed");
      }

      // Update session status
      const session = this.activeSessions.get(sessionId);
      if (session) {
        session.status = "completed";
        session.result = result.data;
        session.endTime = Date.now();
      }

      console.log(`✅ Research session completed: ${sessionId}`);
      this.emit("researchCompleted", { sessionId, result: result.data });

      return result.data as ComprehensiveAnalysisResult;

    } catch (error) {
      // Update session status
      const session = this.activeSessions.get(sessionId);
      if (session) {
        session.status = "failed";
        session.error = error instanceof Error ? error.message : "Unknown error";
        session.endTime = Date.now();
      }

      console.error(`❌ Research session failed: ${sessionId}`, error);
      this.emit("researchFailed", { sessionId, error });

      throw error;
    }
  }

  /**
   * Get session status
   */
  getSessionStatus(sessionId: string): any {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      return { status: "not_found" };
    }

    const supervisorState = this.supervisorAgent.getCurrentState();
    
    return {
      sessionId,
      status: session.status,
      startTime: session.startTime,
      endTime: session.endTime,
      executionTime: session.endTime ? session.endTime - session.startTime : Date.now() - session.startTime,
      progress: supervisorState?.progress || { completed: 0, total: 0, percentage: 0 },
      currentStep: supervisorState?.currentStep || "unknown",
      error: session.error,
    };
  }

  /**
   * Get all active sessions
   */
  getActiveSessions(): string[] {
    return Array.from(this.activeSessions.keys()).filter(sessionId => {
      const session = this.activeSessions.get(sessionId);
      return session?.status === "running";
    });
  }

  /**
   * Cancel a research session
   */
  async cancelSession(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    if (session.status !== "running") {
      throw new Error(`Session ${sessionId} is not running`);
    }

    // TODO: Implement proper cancellation logic
    session.status = "cancelled";
    session.endTime = Date.now();

    console.log(`🛑 Research session cancelled: ${sessionId}`);
    this.emit("researchCancelled", { sessionId });
  }

  /**
   * Get system status
   */
  getSystemStatus(): any {
    const mcpConnections = mcpManager.getAllConnections();
    const supervisorStatus = this.supervisorAgent.getStatus();

    return {
      isInitialized: this.isInitialized,
      activeSessions: this.activeSessions.size,
      mcpServers: {
        total: mcpConnections.length,
        connected: mcpConnections.filter(conn => conn.status === "connected").length,
        failed: mcpConnections.filter(conn => conn.status === "error").length,
      },
      supervisor: supervisorStatus,
      uptime: process.uptime(),
    };
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers(): void {
    // Forward supervisor events
    this.supervisorAgent.on("progressUpdate", (data) => {
      this.emit("progressUpdate", data);
    });

    this.supervisorAgent.on("taskStarted", (data) => {
      this.emit("taskStarted", data);
    });

    this.supervisorAgent.on("taskCompleted", (data) => {
      this.emit("taskCompleted", data);
    });

    this.supervisorAgent.on("taskFailed", (data) => {
      this.emit("taskFailed", data);
    });

    // Handle MCP events
    mcpManager.on("serverConnected", (data) => {
      console.log(`🔌 MCP server connected: ${data.config.name}`);
      this.emit("mcpServerConnected", data);
    });

    mcpManager.on("serverDisconnected", (data) => {
      console.log(`🔌 MCP server disconnected: ${data.config.name}`);
      this.emit("mcpServerDisconnected", data);
    });

    mcpManager.on("serverError", (data) => {
      console.error(`❌ MCP server error: ${data.config.name}`, data.error);
      this.emit("mcpServerError", data);
    });
  }

  /**
   * Shutdown the orchestrator
   */
  async shutdown(): Promise<void> {
    console.log("🔌 Shutting down Agent System...");

    // Cancel all active sessions
    for (const sessionId of this.activeSessions.keys()) {
      try {
        await this.cancelSession(sessionId);
      } catch (error) {
        console.warn(`Failed to cancel session ${sessionId}:`, error);
      }
    }

    // Shutdown supervisor agent
    await this.supervisorAgent.shutdown();

    // Shutdown MCP manager
    await mcpManager.shutdown();

    this.isInitialized = false;
    console.log("✅ Agent System shut down");
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string; details: any }> {
    try {
      const systemStatus = this.getSystemStatus();
      
      const isHealthy = 
        this.isInitialized &&
        systemStatus.mcpServers.connected > 0 &&
        systemStatus.supervisor.isInitialized;

      return {
        status: isHealthy ? "healthy" : "unhealthy",
        details: systemStatus,
      };
    } catch (error) {
      return {
        status: "error",
        details: { error: error instanceof Error ? error.message : "Unknown error" },
      };
    }
  }
}

// Singleton instance
export const agentOrchestrator = new AgentOrchestrator();
