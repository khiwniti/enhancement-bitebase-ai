#!/usr/bin/env tsx

/**
 * Model Context Protocol (MCP) Server Startup Script
 * Starts the MCP server for enhanced agent communication
 */

import { config } from 'dotenv';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { EventEmitter } from 'events';

// Load environment variables
config();

interface MCPServerConfig {
  port: number;
  host: string;
  enableLogging: boolean;
}

class MCPServer extends EventEmitter {
  private config: MCPServerConfig;
  private server: any;
  private wss: WebSocketServer | null = null;
  private clients: Set<any> = new Set();

  constructor() {
    super();
    this.config = {
      port: parseInt(process.env.MCP_PORT || '8124'),
      host: process.env.MCP_HOST || 'localhost',
      enableLogging: process.env.MCP_LOGGING === 'true'
    };
  }

  private log(message: string): void {
    if (this.config.enableLogging) {
      console.log(`[MCP Server] ${new Date().toISOString()} - ${message}`);
    }
  }

  private handleConnection(ws: any): void {
    this.clients.add(ws);
    this.log(`New client connected. Total clients: ${this.clients.size}`);

    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        this.handleMessage(ws, message);
      } catch (error) {
        this.log(`Error parsing message: ${error}`);
        ws.send(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });

    ws.on('close', () => {
      this.clients.delete(ws);
      this.log(`Client disconnected. Total clients: ${this.clients.size}`);
    });

    ws.on('error', (error: Error) => {
      this.log(`WebSocket error: ${error.message}`);
    });

    // Send welcome message
    ws.send(JSON.stringify({
      type: 'welcome',
      message: 'Connected to BiteBase AI MCP Server',
      timestamp: new Date().toISOString(),
      capabilities: [
        'restaurant-intelligence',
        'market-analysis',
        'location-services',
        'agent-coordination'
      ]
    }));
  }

  private handleMessage(ws: any, message: any): void {
    this.log(`Received message: ${message.type}`);

    switch (message.type) {
      case 'ping':
        ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
        break;

      case 'agent-request':
        this.handleAgentRequest(ws, message);
        break;

      case 'tool-call':
        this.handleToolCall(ws, message);
        break;

      case 'context-update':
        this.handleContextUpdate(ws, message);
        break;

      default:
        ws.send(JSON.stringify({ 
          type: 'error', 
          message: `Unknown message type: ${message.type}` 
        }));
    }
  }

  private handleAgentRequest(ws: any, message: any): void {
    // Forward agent requests to the LangGraph system
    this.log(`Forwarding agent request: ${message.request}`);
    
    // Simulate agent processing
    setTimeout(() => {
      ws.send(JSON.stringify({
        type: 'agent-response',
        requestId: message.requestId,
        response: {
          status: 'completed',
          result: 'Agent processing completed',
          timestamp: new Date().toISOString()
        }
      }));
    }, 1000);
  }

  private handleToolCall(ws: any, message: any): void {
    this.log(`Tool call: ${message.tool} with params: ${JSON.stringify(message.params)}`);
    
    // Simulate tool execution
    ws.send(JSON.stringify({
      type: 'tool-response',
      toolId: message.toolId,
      result: {
        success: true,
        data: `Tool ${message.tool} executed successfully`,
        timestamp: new Date().toISOString()
      }
    }));
  }

  private handleContextUpdate(ws: any, message: any): void {
    this.log(`Context update: ${JSON.stringify(message.context)}`);
    
    // Broadcast context update to all connected clients
    const broadcast = JSON.stringify({
      type: 'context-broadcast',
      context: message.context,
      timestamp: new Date().toISOString()
    });

    this.clients.forEach(client => {
      if (client !== ws && client.readyState === 1) {
        client.send(broadcast);
      }
    });
  }

  async start(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.server = createServer();
        this.wss = new WebSocketServer({ server: this.server });

        this.wss.on('connection', (ws) => this.handleConnection(ws));

        this.server.listen(this.config.port, this.config.host, () => {
          console.log(`🚀 MCP Server started on ${this.config.host}:${this.config.port}`);
          console.log(`📡 WebSocket endpoint: ws://${this.config.host}:${this.config.port}`);
          this.log('Server ready to accept connections');
          resolve();
        });

        this.server.on('error', reject);
      } catch (error) {
        reject(error);
      }
    });
  }

  async stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.wss) {
        this.wss.close(() => {
          this.log('WebSocket server closed');
        });
      }

      if (this.server) {
        this.server.close(() => {
          this.log('HTTP server closed');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  getStats(): any {
    return {
      connectedClients: this.clients.size,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      config: this.config
    };
  }
}

// Start server if script is executed directly
if (require.main === module) {
  const mcpServer = new MCPServer();

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down MCP Server...');
    await mcpServer.stop();
    process.exit(0);
  });

  mcpServer.start().catch((error) => {
    console.error('❌ Failed to start MCP Server:', error);
    process.exit(1);
  });
}

export { MCPServer };