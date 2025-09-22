/**
 * MCP Connection Manager
 * Handles connections to all MCP servers with health monitoring and retry logic
 */

import { spawn, ChildProcess } from "child_process";
import { EventEmitter } from "events";
import { MCPServerConfig, getEnabledMCPServers, getMCPHealthCheckConfig } from "./mcp-config";

export interface MCPConnection {
  id: string;
  config: MCPServerConfig;
  process?: ChildProcess;
  status: "connecting" | "connected" | "disconnected" | "error";
  lastError?: string;
  lastHealthCheck?: Date;
  retryCount: number;
}

export class MCPManager extends EventEmitter {
  private connections: Map<string, MCPConnection> = new Map();
  private healthCheckInterval?: NodeJS.Timeout;
  private isShuttingDown = false;

  constructor() {
    super();
    this.setupGracefulShutdown();
  }

  /**
   * Initialize all enabled MCP servers
   */
  async initialize(): Promise<void> {
    console.log("🔌 Initializing MCP servers...");
    
    const enabledServers = getEnabledMCPServers();
    const initPromises = Object.entries(enabledServers).map(([id, config]) =>
      this.connectToServer(id, config)
    );

    await Promise.allSettled(initPromises);
    this.startHealthChecking();
    
    console.log(`✅ MCP Manager initialized with ${this.connections.size} servers`);
  }

  /**
   * Connect to a specific MCP server
   */
  async connectToServer(id: string, config: MCPServerConfig): Promise<void> {
    if (this.connections.has(id)) {
      await this.disconnectFromServer(id);
    }

    const connection: MCPConnection = {
      id,
      config,
      status: "connecting",
      retryCount: 0,
    };

    this.connections.set(id, connection);

    try {
      if (config.transport === "stdio") {
        await this.connectStdio(connection);
      } else {
        throw new Error(`Unsupported transport: ${config.transport}`);
      }

      connection.status = "connected";
      connection.lastHealthCheck = new Date();
      this.emit("serverConnected", { id, config });
      
      console.log(`✅ Connected to MCP server: ${config.name}`);
    } catch (error) {
      connection.status = "error";
      connection.lastError = error instanceof Error ? error.message : "Unknown error";
      this.emit("serverError", { id, config, error });
      
      console.error(`❌ Failed to connect to MCP server ${config.name}:`, error);
      
      // Schedule retry if within retry limits
      if (connection.retryCount < (config.retryAttempts || 3)) {
        setTimeout(() => this.retryConnection(id), 5000 * (connection.retryCount + 1));
      }
    }
  }

  /**
   * Connect using stdio transport
   */
  private async connectStdio(connection: MCPConnection): Promise<void> {
    const { config } = connection;
    
    if (!config.command) {
      throw new Error("Command is required for stdio transport");
    }

    const process = spawn(config.command, config.args || [], {
      stdio: ["pipe", "pipe", "pipe"],
      env: { ...process.env, ...config.env },
      shell: true,
    });

    connection.process = process;

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error(`Connection timeout after ${config.timeout || 30000}ms`));
      }, config.timeout || 30000);

      process.on("spawn", () => {
        clearTimeout(timeout);
        resolve();
      });

      process.on("error", (error) => {
        clearTimeout(timeout);
        reject(error);
      });

      process.on("exit", (code) => {
        if (code !== 0) {
          connection.status = "disconnected";
          this.emit("serverDisconnected", { id: connection.id, config: connection.config });
        }
      });

      // Handle stdout/stderr for debugging
      if (process.stdout) {
        process.stdout.on("data", (data) => {
          this.emit("serverOutput", { id: connection.id, type: "stdout", data: data.toString() });
        });
      }

      if (process.stderr) {
        process.stderr.on("data", (data) => {
          this.emit("serverOutput", { id: connection.id, type: "stderr", data: data.toString() });
        });
      }
    });
  }

  /**
   * Retry connection to a server
   */
  private async retryConnection(id: string): Promise<void> {
    const connection = this.connections.get(id);
    if (!connection || this.isShuttingDown) return;

    connection.retryCount++;
    console.log(`🔄 Retrying connection to ${connection.config.name} (attempt ${connection.retryCount})`);
    
    await this.connectToServer(id, connection.config);
  }

  /**
   * Disconnect from a specific server
   */
  async disconnectFromServer(id: string): Promise<void> {
    const connection = this.connections.get(id);
    if (!connection) return;

    if (connection.process) {
      connection.process.kill("SIGTERM");
      
      // Force kill after 5 seconds
      setTimeout(() => {
        if (connection.process && !connection.process.killed) {
          connection.process.kill("SIGKILL");
        }
      }, 5000);
    }

    connection.status = "disconnected";
    this.emit("serverDisconnected", { id, config: connection.config });
    
    console.log(`🔌 Disconnected from MCP server: ${connection.config.name}`);
  }

  /**
   * Get connection status
   */
  getConnectionStatus(id: string): MCPConnection | undefined {
    return this.connections.get(id);
  }

  /**
   * Get all connections
   */
  getAllConnections(): MCPConnection[] {
    return Array.from(this.connections.values());
  }

  /**
   * Check if a server is connected
   */
  isConnected(id: string): boolean {
    const connection = this.connections.get(id);
    return connection?.status === "connected";
  }

  /**
   * Start health checking
   */
  private startHealthChecking(): void {
    const config = getMCPHealthCheckConfig();
    if (!config.enabled) return;

    this.healthCheckInterval = setInterval(() => {
      this.performHealthChecks();
    }, config.interval);
  }

  /**
   * Perform health checks on all connections
   */
  private async performHealthChecks(): Promise<void> {
    const promises = Array.from(this.connections.values()).map(async (connection) => {
      if (connection.status === "connected" && connection.process) {
        try {
          // Simple health check - verify process is still running
          if (connection.process.killed || connection.process.exitCode !== null) {
            connection.status = "disconnected";
            this.emit("serverDisconnected", { id: connection.id, config: connection.config });
            
            // Attempt reconnection
            await this.retryConnection(connection.id);
          } else {
            connection.lastHealthCheck = new Date();
          }
        } catch (error) {
          console.error(`Health check failed for ${connection.config.name}:`, error);
        }
      }
    });

    await Promise.allSettled(promises);
  }

  /**
   * Shutdown all connections
   */
  async shutdown(): Promise<void> {
    this.isShuttingDown = true;
    
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    console.log("🔌 Shutting down MCP connections...");
    
    const disconnectPromises = Array.from(this.connections.keys()).map(id =>
      this.disconnectFromServer(id)
    );

    await Promise.allSettled(disconnectPromises);
    this.connections.clear();
    
    console.log("✅ All MCP connections closed");
  }

  /**
   * Setup graceful shutdown
   */
  private setupGracefulShutdown(): void {
    const shutdown = () => {
      this.shutdown().then(() => {
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
    process.on("beforeExit", shutdown);
  }
}

// Singleton instance
export const mcpManager = new MCPManager();
