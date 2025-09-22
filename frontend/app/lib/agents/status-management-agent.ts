/**
 * Status Management Agent - Real-time status broadcasting and user interaction
 */

import { BaseAgent } from "./base-agent";
import {
  AgentConfig,
  AgentExecutionContext,
  DelegationTask
} from "./types";
import { EventEmitter } from "events";

export interface StatusUpdate {
  sessionId: string;
  agentId: string;
  agentName: string;
  status: 'idle' | 'running' | 'completed' | 'error' | 'waiting_input';
  progress: number;
  currentTask?: string;
  message?: string;
  timestamp: Date;
  metadata?: any;
}

export interface UserInputRequest {
  id: string;
  sessionId: string;
  agentId: string;
  question: string;
  options?: string[];
  timeout?: number;
  priority: 'low' | 'medium' | 'high';
  context?: any;
  timestamp: Date;
}

export interface SessionInfo {
  sessionId: string;
  userId?: string;
  startTime: Date;
  lastActivity: Date;
  activeAgents: string[];
  status: 'active' | 'paused' | 'completed' | 'error';
  progress: number;
  currentPhase: string;
}

export class StatusManagementAgent extends BaseAgent {
  private statusBroadcaster: StatusBroadcaster;
  private userInputManager: UserInputManager;
  private sessionManager: SessionManager;

  constructor() {
    const config: AgentConfig = {
      id: "status-management",
      name: "Status Management Agent",
      description: "Manages real-time status broadcasting and user interactions during research processes",
      capabilities: [
        "status_broadcasting",
        "user_interaction_handling",
        "session_management",
        "progress_tracking",
        "real_time_updates"
      ],
      mcpServers: ["firebase-mcp", "convex-mcp"],
      maxRetries: 3,
      timeout: 60000,
    };
    super(config);

    this.statusBroadcaster = new StatusBroadcaster();
    this.userInputManager = new UserInputManager();
    this.sessionManager = new SessionManager();
  }

  protected async onInitialize(): Promise<void> {
    console.log("📡 Initializing Status Management Agent...");
    
    // Initialize real-time capabilities
    await this.statusBroadcaster.initialize();
    await this.userInputManager.initialize();
    await this.sessionManager.initialize();
    
    console.log("✅ Status Management Agent initialized");
  }

  protected async onExecuteTask(
    task: DelegationTask,
    context: AgentExecutionContext
  ): Promise<any> {
    // Status management doesn't execute traditional tasks
    // Instead, it provides services to other agents
    return { status: "ready", services: ["broadcasting", "input_handling", "session_management"] };
  }

  // Public methods for other agents to use
  public async broadcastStatus(statusUpdate: StatusUpdate): Promise<void> {
    await this.statusBroadcaster.broadcast(statusUpdate);
  }

  public async requestUserInput(request: UserInputRequest): Promise<string | null> {
    return await this.userInputManager.requestInput(request);
  }

  public async createSession(userId?: string): Promise<string> {
    return await this.sessionManager.createSession(userId);
  }

  public async updateSessionProgress(sessionId: string, progress: number, phase: string): Promise<void> {
    await this.sessionManager.updateProgress(sessionId, progress, phase);
  }

  public async getSessionInfo(sessionId: string): Promise<SessionInfo | null> {
    return await this.sessionManager.getSessionInfo(sessionId);
  }

  public async subscribeToSession(sessionId: string, callback: (update: StatusUpdate) => void): Promise<() => void> {
    return this.statusBroadcaster.subscribe(sessionId, callback);
  }
}

/**
 * Status Broadcasting System
 */
export class StatusBroadcaster extends EventEmitter {
  private subscribers: Map<string, Set<(update: StatusUpdate) => void>> = new Map();
  private statusHistory: Map<string, StatusUpdate[]> = new Map();

  async initialize(): Promise<void> {
    console.log("📡 Initializing Status Broadcaster...");
    // Initialize WebSocket or SSE connections
  }

  async broadcast(statusUpdate: StatusUpdate): Promise<void> {
    // Store in history
    if (!this.statusHistory.has(statusUpdate.sessionId)) {
      this.statusHistory.set(statusUpdate.sessionId, []);
    }
    this.statusHistory.get(statusUpdate.sessionId)!.push(statusUpdate);

    // Broadcast to subscribers
    const sessionSubscribers = this.subscribers.get(statusUpdate.sessionId);
    if (sessionSubscribers) {
      sessionSubscribers.forEach(callback => {
        try {
          callback(statusUpdate);
        } catch (error) {
          console.error("Error in status update callback:", error);
        }
      });
    }

    // Emit event for internal listeners
    this.emit('statusUpdate', statusUpdate);

    // Log status update
    console.log(`📡 Status Update [${statusUpdate.agentName}]: ${statusUpdate.message || statusUpdate.status} (${statusUpdate.progress}%)`);
  }

  subscribe(sessionId: string, callback: (update: StatusUpdate) => void): () => void {
    if (!this.subscribers.has(sessionId)) {
      this.subscribers.set(sessionId, new Set());
    }
    
    this.subscribers.get(sessionId)!.add(callback);

    // Send recent history to new subscriber
    const history = this.statusHistory.get(sessionId);
    if (history) {
      history.slice(-5).forEach(update => callback(update)); // Send last 5 updates
    }

    // Return unsubscribe function
    return () => {
      const sessionSubscribers = this.subscribers.get(sessionId);
      if (sessionSubscribers) {
        sessionSubscribers.delete(callback);
        if (sessionSubscribers.size === 0) {
          this.subscribers.delete(sessionId);
        }
      }
    };
  }

  getStatusHistory(sessionId: string): StatusUpdate[] {
    return this.statusHistory.get(sessionId) || [];
  }

  clearHistory(sessionId: string): void {
    this.statusHistory.delete(sessionId);
  }
}

/**
 * User Input Management System
 */
export class UserInputManager {
  private pendingRequests: Map<string, UserInputRequest> = new Map();
  private inputCallbacks: Map<string, (input: string | null) => void> = new Map();
  private timeouts: Map<string, NodeJS.Timeout> = new Map();

  async initialize(): Promise<void> {
    console.log("🤔 Initializing User Input Manager...");
  }

  async requestInput(request: UserInputRequest): Promise<string | null> {
    return new Promise((resolve) => {
      // Store the request
      this.pendingRequests.set(request.id, request);
      this.inputCallbacks.set(request.id, resolve);

      // Set timeout if specified
      if (request.timeout) {
        const timeoutId = setTimeout(() => {
          this.resolveInput(request.id, null);
        }, request.timeout);
        this.timeouts.set(request.id, timeoutId);
      }

      // Broadcast the input request
      console.log(`🤔 User input requested: ${request.question}`);
      
      // In a real implementation, this would send the request to the UI
      // For now, we'll simulate immediate response for certain questions
      this.simulateUserResponse(request);
    });
  }

  private simulateUserResponse(request: UserInputRequest): void {
    // Simulate user response after a short delay
    setTimeout(() => {
      let response: string | null = null;
      
      // Simulate responses based on question type
      if (request.question.toLowerCase().includes('continue')) {
        response = 'yes';
      } else if (request.question.toLowerCase().includes('budget')) {
        response = '100000-200000';
      } else if (request.options && request.options.length > 0) {
        response = request.options[0]; // Select first option
      }
      
      if (response) {
        this.resolveInput(request.id, response);
      }
    }, 2000); // 2 second delay
  }

  resolveInput(requestId: string, input: string | null): void {
    const callback = this.inputCallbacks.get(requestId);
    if (callback) {
      // Clear timeout
      const timeoutId = this.timeouts.get(requestId);
      if (timeoutId) {
        clearTimeout(timeoutId);
        this.timeouts.delete(requestId);
      }

      // Clean up
      this.pendingRequests.delete(requestId);
      this.inputCallbacks.delete(requestId);

      // Resolve the promise
      callback(input);
    }
  }

  getPendingRequests(sessionId?: string): UserInputRequest[] {
    const requests = Array.from(this.pendingRequests.values());
    return sessionId ? requests.filter(req => req.sessionId === sessionId) : requests;
  }

  cancelRequest(requestId: string): void {
    this.resolveInput(requestId, null);
  }
}

/**
 * Session Management System
 */
export class SessionManager {
  private sessions: Map<string, SessionInfo> = new Map();
  private sessionCleanupInterval: NodeJS.Timeout | null = null;

  async initialize(): Promise<void> {
    console.log("🔄 Initializing Session Manager...");
    
    // Start cleanup interval
    this.sessionCleanupInterval = setInterval(() => {
      this.cleanupInactiveSessions();
    }, 300000); // 5 minutes
  }

  async createSession(userId?: string): Promise<string> {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const sessionInfo: SessionInfo = {
      sessionId,
      userId,
      startTime: new Date(),
      lastActivity: new Date(),
      activeAgents: [],
      status: 'active',
      progress: 0,
      currentPhase: 'initialization'
    };

    this.sessions.set(sessionId, sessionInfo);
    console.log(`🔄 Created session: ${sessionId}`);
    
    return sessionId;
  }

  async updateProgress(sessionId: string, progress: number, phase: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.progress = progress;
      session.currentPhase = phase;
      session.lastActivity = new Date();
      
      if (progress >= 100) {
        session.status = 'completed';
      }
    }
  }

  async getSessionInfo(sessionId: string): Promise<SessionInfo | null> {
    return this.sessions.get(sessionId) || null;
  }

  async addActiveAgent(sessionId: string, agentId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session && !session.activeAgents.includes(agentId)) {
      session.activeAgents.push(agentId);
      session.lastActivity = new Date();
    }
  }

  async removeActiveAgent(sessionId: string, agentId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.activeAgents = session.activeAgents.filter(id => id !== agentId);
      session.lastActivity = new Date();
    }
  }

  private cleanupInactiveSessions(): void {
    const now = new Date();
    const maxInactiveTime = 30 * 60 * 1000; // 30 minutes

    for (const [sessionId, session] of this.sessions.entries()) {
      const inactiveTime = now.getTime() - session.lastActivity.getTime();
      if (inactiveTime > maxInactiveTime && session.status !== 'completed') {
        console.log(`🧹 Cleaning up inactive session: ${sessionId}`);
        this.sessions.delete(sessionId);
      }
    }
  }

  getAllSessions(): SessionInfo[] {
    return Array.from(this.sessions.values());
  }

  getActiveSessions(): SessionInfo[] {
    return Array.from(this.sessions.values()).filter(session => session.status === 'active');
  }

  async endSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = 'completed';
      session.lastActivity = new Date();
    }
  }

  destroy(): void {
    if (this.sessionCleanupInterval) {
      clearInterval(this.sessionCleanupInterval);
    }
  }
}
