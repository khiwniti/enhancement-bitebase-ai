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
    description: "Advanced browser automation for web scraping",
    transport: "stdio",
    command: "npx",
    args: ["@executeautomation/playwright-mcp-server"],
    env: {
      PLAYWRIGHT_BROWSERS_PATH: "./browsers",
      PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: "false",
    },
    capabilities: ["web_scraping", "browser_automation", "dynamic_content"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 3,
    timeout: 30000,
  },

  // Database Operations
  "sqlite-mcp": {
    name: "sqlite-mcp",
    description: "Local SQLite database operations",
    transport: "stdio",
    command: "npx",
    args: ["@modelcontextprotocol/server-sqlite", "./data/bitebase.db"],
    capabilities: ["database_operations", "data_storage", "querying"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 10000,
  },

  // Visualization Servers
  "echarts-mcp": {
    name: "echarts-mcp",
    description: "Interactive chart generation with ECharts",
    transport: "stdio",
    command: "npx",
    args: ["hustcc/mcp-echarts"],
    capabilities: ["chart_generation", "data_visualization", "interactive_charts"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 15000,
  },

  "mermaid-mcp": {
    name: "mermaid-mcp",
    description: "Diagram generation with Mermaid",
    transport: "stdio",
    command: "npx",
    args: ["hustcc/mcp-mermaid"],
    capabilities: ["diagram_generation", "flowcharts", "process_diagrams"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 15000,
  },

  // Financial Analysis
  "finance-tools-mcp": {
    name: "finance-tools-mcp",
    description: "Financial analysis and market intelligence",
    transport: "stdio",
    command: "npx",
    args: ["VoxLink-org/finance-tools-mcp"],
    capabilities: ["financial_analysis", "market_data", "economic_indicators"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 20000,
  },

  "financial-datasets-mcp": {
    name: "financial-datasets-mcp",
    description: "Financial datasets and market analysis",
    transport: "stdio",
    command: "npx",
    args: ["financial-datasets/mcp-server"],
    capabilities: ["market_datasets", "financial_data", "economic_analysis"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 20000,
  },

  "market-sizing-mcp": {
    name: "market-sizing-mcp",
    description: "Market sizing and business intelligence",
    transport: "stdio",
    command: "npx",
    args: ["gvaibhav-tam-mcp-server"],
    capabilities: ["market_sizing", "business_intelligence", "competitive_analysis"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 20000,
  },

  "financial-datasets-mcp": {
    name: "financial-datasets-mcp",
    description: "Financial datasets and market research",
    transport: "stdio",
    command: "npx",
    args: ["financial-datasets/mcp-server"],
    capabilities: ["market_research", "financial_datasets", "industry_analysis"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 20000,
  },

  "market-sizing-mcp": {
    name: "market-sizing-mcp",
    description: "Market sizing and business intelligence",
    transport: "stdio",
    command: "npx",
    args: ["gvaibhav-tam-mcp-server"],
    capabilities: ["market_sizing", "business_intelligence", "tam_analysis"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 20000,
  },

  // Geospatial Analysis
  "gis-mcp": {
    name: "gis-mcp",
    description: "Advanced geospatial analysis and GIS operations",
    transport: "stdio",
    command: "npx",
    args: ["mahdin75/gis-mcp"],
    capabilities: ["geospatial_analysis", "gis_operations", "spatial_queries"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 25000,
  },

  // File System Operations
  "filesystem-mcp": {
    name: "filesystem-mcp",
    description: "Local file system operations",
    transport: "stdio",
    command: "npx",
    args: ["@modelcontextprotocol/server-filesystem", "./data"],
    capabilities: ["file_operations", "document_storage", "report_generation"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 10000,
  },

  // Real-time Collaboration (Optional - requires setup)
  "firebase-mcp": {
    name: "firebase-mcp",
    description: "Real-time data synchronization with Firebase",
    transport: "stdio",
    command: "npx",
    args: ["gannonh/firebase-mcp"],
    env: {
      FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || "",
      FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY || "",
    },
    capabilities: ["real_time_sync", "collaborative_editing", "data_streaming"],
    requiresApiKey: true,
    enabled: false, // Disabled by default, requires Firebase setup
    retryAttempts: 2,
    timeout: 15000,
  },

  // Geospatial Analysis
  "gis-mcp": {
    name: "gis-mcp",
    description: "Advanced geospatial analysis and GIS operations",
    transport: "stdio",
    command: "npx",
    args: ["mahdin75/gis-mcp"],
    capabilities: ["geospatial_analysis", "buffer_analysis", "spatial_queries", "coordinate_transformation"],
    requiresApiKey: false,
    enabled: true,
    retryAttempts: 2,
    timeout: 20000,
  },

  "mapbox-mcp": {
    name: "mapbox-mcp",
    description: "Professional mapping and location intelligence",
    transport: "stdio",
    command: "npx",
    args: ["mapbox-mcp-server"],
    env: {
      MAPBOX_ACCESS_TOKEN: process.env.MAPBOX_ACCESS_TOKEN || "",
    },
    capabilities: ["professional_mapping", "location_intelligence", "geocoding", "routing"],
    requiresApiKey: true,
    enabled: false, // Disabled by default, requires Mapbox token
    retryAttempts: 2,
    timeout: 15000,
  },

  // Collaboration and Real-time Features
  "firebase-mcp": {
    name: "firebase-mcp",
    description: "Real-time data synchronization with Firebase",
    transport: "stdio",
    command: "npx",
    args: ["gannonh/firebase-mcp"],
    env: {
      FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || "",
      FIREBASE_API_KEY: process.env.FIREBASE_API_KEY || "",
    },
    capabilities: ["real_time_sync", "collaborative_editing", "data_broadcasting"],
    requiresApiKey: true,
    enabled: false, // Disabled by default, requires Firebase setup
    retryAttempts: 2,
    timeout: 15000,
  },

  "convex-mcp": {
    name: "convex-mcp",
    description: "Collaborative data management with Convex",
    transport: "stdio",
    command: "npx",
    args: ["get-convex/convex-backend"],
    env: {
      CONVEX_DEPLOYMENT: process.env.CONVEX_DEPLOYMENT || "",
    },
    capabilities: ["collaborative_data", "real_time_updates", "data_management"],
    requiresApiKey: true,
    enabled: false, // Disabled by default, requires Convex setup
    retryAttempts: 2,
    timeout: 15000,
  },
};

/**
 * Get enabled MCP servers
 */
export function getEnabledMCPServers(): Record<string, MCPServerConfig> {
  return Object.fromEntries(
    Object.entries(MCP_SERVERS).filter(([_, config]) => config.enabled)
  );
}

/**
 * Get MCP servers by capability
 */
export function getMCPServersByCapability(capability: string): MCPServerConfig[] {
  return Object.values(MCP_SERVERS).filter(
    (server) => server.enabled && server.capabilities.includes(capability)
  );
}

/**
 * Validate MCP server configuration
 */
export function validateMCPConfig(config: MCPServerConfig): boolean {
  if (!config.name || !config.description) return false;
  if (config.transport === "stdio" && !config.command) return false;
  if (config.requiresApiKey && !config.env) return false;
  return true;
}

/**
 * Get MCP server health check configuration
 */
export function getMCPHealthCheckConfig() {
  return {
    interval: 30000, // 30 seconds
    timeout: 10000,  // 10 seconds
    retries: 3,
    enabled: process.env.NODE_ENV === "production",
  };
}
