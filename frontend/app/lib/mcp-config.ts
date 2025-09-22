/**
 * MCP Server Configuration for BiteBase AI
 * Manages all Model Context Protocol server integrations
 */

export interface MCPServerConfig {
  name: string;
  description: string;
  transport: "stdio" | "sse" | "websocket";
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  capabilities: string[];
  requiresApiKey: boolean;
  enabled: boolean;
  healthCheckUrl?: string;
  retryAttempts?: number;
  timeout?: number;
}

export const MCP_SERVERS: Record<string, MCPServerConfig> = {
  // Web Scraping and Browser Automation
  "playwright-mcp": {
    name: "playwright-mcp",
    description: "Advanced browser automation for web scraping restaurant data",
    transport: "stdio",
    command: "npx",
    args: ["@executeautomation/playwright-mcp-server"],
    env: {
      PLAYWRIGHT_BROWSERS_PATH: "./browsers",
      PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: "false",
    },
    capabilities: ["web_scraping", "browser_automation", "dynamic_content", "restaurant_data_collection"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 3,
    timeout: 30000,
  },

  // Database Operations
  "sqlite-mcp": {
    name: "sqlite-mcp",
    description: "Local SQLite database for restaurant and market data storage",
    transport: "stdio",
    command: "npx",
    args: ["@modelcontextprotocol/server-sqlite", "./data/bitebase.db"],
    capabilities: ["database_operations", "data_storage", "querying", "restaurant_analytics"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 10000,
  },

  // Chart and Visualization Generation
  "charts-mcp": {
    name: "charts-mcp",
    description: "Chart generation for market analysis and reporting",
    transport: "stdio",
    command: "node",
    args: ["./mcp-servers/charts-server.js"],
    capabilities: ["chart_generation", "data_visualization", "market_reports"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 15000,
  },

  // GIS and Geospatial Analysis
  "gis-mcp": {
    name: "gis-mcp",
    description: "Geospatial analysis for location-based market research",
    transport: "stdio",
    command: "python",
    args: ["./mcp-servers/gis_server.py"],
    env: {
      GDAL_DATA: "/usr/share/gdal",
      PROJ_LIB: "/usr/share/proj",
    },
    capabilities: ["spatial_analysis", "demographic_mapping", "competitor_proximity", "market_boundaries"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 20000,
  },

  // Financial Analysis and Projections
  "finance-mcp": {
    name: "finance-mcp",
    description: "Financial modeling and revenue projections for restaurants",
    transport: "stdio",
    command: "node",
    args: ["./mcp-servers/finance-server.js"],
    capabilities: ["revenue_projection", "cost_analysis", "roi_calculation", "market_valuation"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 15000,
  },

  // Real Estate and Demographics API
  "realestate-mcp": {
    name: "realestate-mcp",
    description: "Real estate data and demographic information",
    transport: "stdio",
    command: "node",
    args: ["./mcp-servers/realestate-server.js"],
    env: {
      REALESTATE_API_KEY: process.env.REALESTATE_API_KEY || "",
    },
    capabilities: ["property_data", "demographic_analysis", "rent_prices", "foot_traffic"],
    requiresApiKey: true,
    enabled: true,
    retryAttempts: 3,
    timeout: 10000,
  },

  // Social Media and Review Analysis
  "social-mcp": {
    name: "social-mcp",
    description: "Social media sentiment and review analysis",
    transport: "stdio",
    command: "python",
    args: ["./mcp-servers/social_server.py"],
    env: {
      OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
    },
    capabilities: ["sentiment_analysis", "review_scraping", "social_listening", "brand_monitoring"],
    requiresApiKey: true,
    enabled: true,
    retryAttempts: 3,
    timeout: 20000,
  },

  // Weather and Seasonal Analysis
  "weather-mcp": {
    name: "weather-mcp",
    description: "Weather data for seasonal business analysis",
    transport: "stdio",
    command: "node",
    args: ["./mcp-servers/weather-server.js"],
    env: {
      WEATHER_API_KEY: process.env.WEATHER_API_KEY || "",
    },
    capabilities: ["weather_data", "seasonal_trends", "climate_analysis"],
    requiresApiKey: true,
    enabled: true,
    retryAttempts: 2,
    timeout: 10000,
  },
};

/**
 * MCP Server Manager Class
 * Handles connections, health checks, and function execution
 */
export class MCPManager {
  private connectedServers: Map<string, any> = new Map();
  private healthCheckIntervals: Map<string, NodeJS.Timeout> = new Map();

  async connectServer(serverName: string): Promise<boolean> {
    const config = MCP_SERVERS[serverName];
    if (!config) {
      throw new Error(`MCP server configuration not found: ${serverName}`);
    }

    if (!config.enabled) {
      console.warn(`MCP server ${serverName} is disabled`);
      return false;
    }

    try {
      console.log(`Connecting to MCP server: ${serverName}`);
      
      // Simulate connection logic - in real implementation this would
      // establish actual connection to the MCP server
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.connectedServers.set(serverName, {
        config,
        status: 'connected',
        lastHealthCheck: new Date(),
        functions: this.getServerFunctions(config)
      });

      // Start health check if configured
      if (config.healthCheckUrl) {
        this.startHealthCheck(serverName);
      }

      console.log(`Successfully connected to MCP server: ${serverName}`);
      return true;
    } catch (error) {
      console.error(`Failed to connect to MCP server ${serverName}:`, error);
      return false;
    }
  }

  async disconnectServer(serverName: string): Promise<void> {
    const healthCheckInterval = this.healthCheckIntervals.get(serverName);
    if (healthCheckInterval) {
      clearInterval(healthCheckInterval);
      this.healthCheckIntervals.delete(serverName);
    }

    this.connectedServers.delete(serverName);
    console.log(`Disconnected from MCP server: ${serverName}`);
  }

  async executeFunction(serverName: string, functionName: string, params: any): Promise<any> {
    const server = this.connectedServers.get(serverName);
    if (!server) {
      throw new Error(`MCP server ${serverName} is not connected`);
    }

    try {
      console.log(`Executing ${functionName} on ${serverName}:`, params);
      
      // Simulate function execution based on server capabilities
      const result = await this.simulateFunction(serverName, functionName, params);
      
      return {
        success: true,
        result,
        serverName,
        functionName,
        executionTime: Date.now()
      };
    } catch (error) {
      console.error(`Function execution failed on ${serverName}.${functionName}:`, error);
      throw error;
    }
  }

  private getServerFunctions(config: MCPServerConfig): string[] {
    // Map capabilities to available functions
    const functionMap: Record<string, string[]> = {
      'web_scraping': ['scrape_webpage', 'extract_data', 'navigate_page'],
      'database_operations': ['query_data', 'insert_data', 'update_data'],
      'chart_generation': ['create_chart', 'generate_visualization'],
      'spatial_analysis': ['analyze_location', 'calculate_distance', 'find_nearby'],
      'revenue_projection': ['calculate_revenue', 'project_growth', 'analyze_costs'],
      'sentiment_analysis': ['analyze_reviews', 'extract_sentiment', 'monitor_mentions'],
      'weather_data': ['get_weather', 'analyze_patterns', 'forecast_impact']
    };

    return config.capabilities.flatMap(cap => functionMap[cap] || []);
  }

  private async simulateFunction(serverName: string, functionName: string, params: any): Promise<any> {
    // Simulate different function results based on server type
    await new Promise(resolve => setTimeout(resolve, 500));

    switch (serverName) {
      case 'gis-mcp':
        return this.simulateGISFunction(functionName, params);
      case 'finance-mcp':
        return this.simulateFinanceFunction(functionName, params);
      case 'social-mcp':
        return this.simulateSocialFunction(functionName, params);
      case 'charts-mcp':
        return this.simulateChartsFunction(functionName, params);
      default:
        return { result: `Mock result from ${serverName}.${functionName}`, params };
    }
  }

  private simulateGISFunction(functionName: string, params: any): any {
    switch (functionName) {
      case 'analyze_location':
        return {
          demographics: { population: 15000, median_income: 65000 },
          foot_traffic: 'high',
          accessibility: 'excellent',
          competition_density: 'medium'
        };
      case 'find_nearby':
        return {
          competitors: 12,
          avg_distance: 250,
          market_gaps: ['breakfast', 'late_night_dining']
        };
      default:
        return { result: `GIS analysis complete for ${functionName}` };
    }
  }

  private simulateFinanceFunction(functionName: string, params: any): any {
    switch (functionName) {
      case 'calculate_revenue':
        return {
          projected_monthly: 85000,
          breakeven_months: 18,
          roi_percentage: 22.5
        };
      case 'analyze_costs':
        return {
          startup_costs: 180000,
          monthly_operating: 45000,
          cost_per_seat: 2250
        };
      default:
        return { result: `Financial analysis complete for ${functionName}` };
    }
  }

  private simulateSocialFunction(functionName: string, params: any): any {
    switch (functionName) {
      case 'analyze_reviews':
        return {
          sentiment_score: 4.2,
          positive_percentage: 78,
          common_complaints: ['wait_time', 'pricing'],
          trending_topics: ['ambiance', 'service_quality']
        };
      default:
        return { result: `Social analysis complete for ${functionName}` };
    }
  }

  private simulateChartsFunction(functionName: string, params: any): any {
    switch (functionName) {
      case 'create_chart':
        return {
          chart_url: '/api/charts/generated-chart-123.png',
          chart_type: params.type || 'bar',
          data_points: 24
        };
      default:
        return { result: `Chart generation complete for ${functionName}` };
    }
  }

  private startHealthCheck(serverName: string): void {
    const interval = setInterval(async () => {
      try {
        // Simulate health check
        const server = this.connectedServers.get(serverName);
        if (server) {
          server.lastHealthCheck = new Date();
          server.status = 'healthy';
        }
      } catch (error) {
        console.error(`Health check failed for ${serverName}:`, error);
        const server = this.connectedServers.get(serverName);
        if (server) {
          server.status = 'unhealthy';
        }
      }
    }, 30000); // Check every 30 seconds

    this.healthCheckIntervals.set(serverName, interval);
  }

  getConnectedServers(): string[] {
    return Array.from(this.connectedServers.keys());
  }

  getServerStatus(serverName: string): any {
    return this.connectedServers.get(serverName);
  }

  getAllServerStatuses(): Record<string, any> {
    const statuses: Record<string, any> = {};
    for (const [name, server] of this.connectedServers) {
      statuses[name] = {
        status: server.status,
        lastHealthCheck: server.lastHealthCheck,
        functions: server.functions
      };
    }
    return statuses;
  }
}

// Global MCP manager instance
export const mcpManager = new MCPManager();
