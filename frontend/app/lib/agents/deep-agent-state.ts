/**
 * Deep Agent State Management - Implements LangChain deep agents patterns
 * Provides TODO tracking, virtual file systems, and context offloading
 */

import { BaseMessage } from "@langchain/core/messages";
import { Annotation } from "@langchain/langgraph";

// TODO Management Types (from LangChain deep agents)
export interface Todo {
  content: string;
  status: "pending" | "in_progress" | "completed";
  priority?: "low" | "medium" | "high";
  assignedAgent?: string;
  createdAt: Date;
  updatedAt: Date;
  dependencies?: string[];
}

// Virtual File System Types
export interface VirtualFile {
  name: string;
  content: string;
  type: "text" | "json" | "markdown" | "data";
  size: number;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, any>;
}

// Enhanced Research Context with Deep Agent Features
export interface DeepResearchContext {
  sessionId: string;
  restaurantType: string;
  cuisine: string;
  location: {
    address: string;
    lat: number;
    lng: number;
    radius: number;
  };
  budget: {
    min: number;
    max: number;
    currency: string;
  };
  targetCustomers: string[];
  businessModel: "dine_in" | "delivery" | "takeaway" | "hybrid";
  analysisDepth: "basic" | "comprehensive" | "deep";
  priorityAreas: ("product" | "place" | "price" | "promotion")[];
  mcpServers: string[];
  timeframe: {
    start?: Date;
    end?: Date;
  };
}

// Deep Agent State with TODO and File System
export interface DeepAgentState {
  // Core state
  sessionId: string;
  messages: BaseMessage[];
  researchContext: DeepResearchContext;
  
  // Deep agent features
  todos: Todo[];
  files: Record<string, string>; // filename -> content mapping
  
  // Workflow state
  currentPhase: "initialization" | "planning" | "data_collection" | "analysis" | "synthesis" | "reporting" | "completed";
  agentResults: Record<string, any>;
  errors: string[];
  progress: number;
  
  // Metadata
  startTime: Date;
  endTime?: Date;
  metadata: Record<string, any>;
}

// File reducer function for LangGraph state management
export function fileReducer(left: Record<string, string> | null, right: Record<string, string> | null): Record<string, string> {
  if (left === null) return right || {};
  if (right === null) return left;
  return { ...left, ...right };
}

// TODO reducer function
export function todoReducer(left: Todo[] | null, right: Todo[] | null): Todo[] {
  if (left === null) return right || [];
  if (right === null) return left;
  
  // Merge TODOs, with right side taking precedence for matching IDs
  const merged = [...left];
  const leftIds = new Set(left.map(todo => todo.content)); // Use content as ID for simplicity
  
  for (const todo of right) {
    if (!leftIds.has(todo.content)) {
      merged.push(todo);
    } else {
      // Update existing TODO
      const index = merged.findIndex(t => t.content === todo.content);
      if (index >= 0) {
        merged[index] = { ...merged[index], ...todo, updatedAt: new Date() };
      }
    }
  }
  
  return merged;
}

// LangGraph State Annotation for Deep Agents
export const DeepAgentStateAnnotation = Annotation.Root({
  sessionId: Annotation<string>({
    reducer: (x, y) => y ?? x,
  }),
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  researchContext: Annotation<DeepResearchContext>({
    reducer: (x, y) => y ?? x,
  }),
  todos: Annotation<Todo[]>({
    reducer: todoReducer,
    default: () => [],
  }),
  files: Annotation<Record<string, string>>({
    reducer: fileReducer,
    default: () => ({}),
  }),
  currentPhase: Annotation<DeepAgentState['currentPhase']>({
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
  startTime: Annotation<Date>({
    reducer: (x, y) => y ?? x,
  }),
  endTime: Annotation<Date | undefined>({
    reducer: (x, y) => y ?? x,
    default: () => undefined,
  }),
  metadata: Annotation<Record<string, any>>({
    reducer: (x, y) => ({ ...x, ...y }),
    default: () => ({}),
  }),
});

// State utility functions
export class DeepAgentStateUtils {
  /**
   * Create initial deep agent state
   */
  static createInitialState(sessionId: string, researchContext: DeepResearchContext): DeepAgentState {
    return {
      sessionId,
      messages: [],
      researchContext,
      todos: [],
      files: {},
      currentPhase: 'initialization',
      agentResults: {},
      errors: [],
      progress: 0,
      startTime: new Date(),
      metadata: {},
    };
  }

  /**
   * Add TODO to state
   */
  static addTodo(state: DeepAgentState, content: string, priority: Todo['priority'] = 'medium'): Todo {
    const todo: Todo = {
      content,
      status: 'pending',
      priority,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    state.todos.push(todo);
    return todo;
  }

  /**
   * Update TODO status
   */
  static updateTodoStatus(state: DeepAgentState, content: string, status: Todo['status']): boolean {
    const todo = state.todos.find(t => t.content === content);
    if (todo) {
      todo.status = status;
      todo.updatedAt = new Date();
      return true;
    }
    return false;
  }

  /**
   * Get pending TODOs
   */
  static getPendingTodos(state: DeepAgentState): Todo[] {
    return state.todos.filter(todo => todo.status === 'pending');
  }

  /**
   * Get completed TODOs
   */
  static getCompletedTodos(state: DeepAgentState): Todo[] {
    return state.todos.filter(todo => todo.status === 'completed');
  }

  /**
   * Calculate TODO progress
   */
  static calculateTodoProgress(state: DeepAgentState): number {
    if (state.todos.length === 0) return 0;
    const completed = state.todos.filter(todo => todo.status === 'completed').length;
    return Math.round((completed / state.todos.length) * 100);
  }

  /**
   * Write file to virtual file system
   */
  static writeFile(state: DeepAgentState, filename: string, content: string): void {
    state.files[filename] = content;
  }

  /**
   * Read file from virtual file system
   */
  static readFile(state: DeepAgentState, filename: string): string | null {
    return state.files[filename] || null;
  }

  /**
   * List files in virtual file system
   */
  static listFiles(state: DeepAgentState): string[] {
    return Object.keys(state.files);
  }

  /**
   * Delete file from virtual file system
   */
  static deleteFile(state: DeepAgentState, filename: string): boolean {
    if (filename in state.files) {
      delete state.files[filename];
      return true;
    }
    return false;
  }

  /**
   * Get file system summary
   */
  static getFileSystemSummary(state: DeepAgentState): { totalFiles: number; totalSize: number; files: Array<{ name: string; size: number }> } {
    const files = Object.entries(state.files).map(([name, content]) => ({
      name,
      size: content.length,
    }));
    
    return {
      totalFiles: files.length,
      totalSize: files.reduce((sum, file) => sum + file.size, 0),
      files,
    };
  }

  /**
   * Update phase with automatic TODO creation
   */
  static updatePhase(state: DeepAgentState, newPhase: DeepAgentState['currentPhase']): void {
    state.currentPhase = newPhase;
    
    // Automatically create phase-specific TODOs
    switch (newPhase) {
      case 'planning':
        this.addTodo(state, 'Analyze research requirements', 'high');
        this.addTodo(state, 'Create execution plan', 'high');
        this.addTodo(state, 'Initialize specialized agents', 'medium');
        break;
        
      case 'data_collection':
        this.addTodo(state, 'Configure MCP servers', 'high');
        this.addTodo(state, 'Validate data sources', 'high');
        this.addTodo(state, 'Begin web scraping', 'medium');
        break;
        
      case 'analysis':
        this.addTodo(state, 'Execute product analysis', 'high');
        this.addTodo(state, 'Execute place analysis', 'high');
        this.addTodo(state, 'Execute price analysis', 'high');
        this.addTodo(state, 'Execute promotion analysis', 'high');
        break;
        
      case 'synthesis':
        this.addTodo(state, 'Combine analysis results', 'high');
        this.addTodo(state, 'Generate recommendations', 'high');
        this.addTodo(state, 'Calculate confidence scores', 'medium');
        break;
        
      case 'reporting':
        this.addTodo(state, 'Generate executive summary', 'high');
        this.addTodo(state, 'Create visualizations', 'medium');
        this.addTodo(state, 'Format final report', 'medium');
        break;
    }
  }

  /**
   * Store analysis result in both agentResults and virtual file system
   */
  static storeAnalysisResult(state: DeepAgentState, analysisType: string, result: any): void {
    // Store in agent results
    state.agentResults[analysisType] = result;
    
    // Store in virtual file system for context offloading
    const filename = `${analysisType}_analysis.json`;
    this.writeFile(state, filename, JSON.stringify(result, null, 2));
    
    // Create summary file
    const summaryFilename = `${analysisType}_summary.md`;
    const summary = this.generateAnalysisSummary(analysisType, result);
    this.writeFile(state, summaryFilename, summary);
  }

  /**
   * Generate markdown summary for analysis results
   */
  private static generateAnalysisSummary(analysisType: string, result: any): string {
    const timestamp = new Date().toISOString();
    
    let summary = `# ${analysisType.toUpperCase()} ANALYSIS SUMMARY\n\n`;
    summary += `Generated at: ${timestamp}\n\n`;
    
    // Add type-specific summary content
    switch (analysisType) {
      case 'product':
        summary += this.generateProductSummary(result);
        break;
      case 'place':
        summary += this.generatePlaceSummary(result);
        break;
      case 'price':
        summary += this.generatePriceSummary(result);
        break;
      case 'promotion':
        summary += this.generatePromotionSummary(result);
        break;
      default:
        summary += `## Key Findings\n\n`;
        summary += `Analysis completed successfully.\n\n`;
        summary += `## Raw Data\n\n`;
        summary += `\`\`\`json\n${JSON.stringify(result, null, 2)}\n\`\`\`\n`;
    }
    
    return summary;
  }

  private static generateProductSummary(result: any): string {
    return `## Menu Analysis
- Popular dishes identified: ${result.menuAnalysis?.popularDishes?.length || 0}
- Price ranges analyzed: ${Object.keys(result.menuAnalysis?.priceRanges || {}).length}
- Seasonal trends: ${result.menuAnalysis?.seasonalTrends?.length || 0}

## Competitor Analysis
- Direct competitors: ${result.competitorAnalysis?.directCompetitors?.length || 0}
- Market gaps identified: ${result.competitorAnalysis?.marketGaps?.length || 0}

## Key Recommendations
${result.recommendations?.menuSuggestions?.map((s: string) => `- ${s}`).join('\n') || 'None available'}
`;
  }

  private static generatePlaceSummary(result: any): string {
    return `## Location Scoring
- Overall score: ${result.locationScoring?.overall || 'N/A'}
- Foot traffic score: ${result.locationScoring?.factors?.footTraffic || 'N/A'}
- Competition score: ${result.locationScoring?.factors?.competition || 'N/A'}

## Demographics
- Population density: ${result.demographics?.populationDensity || 'N/A'}
- Income level: ${result.demographics?.incomeLevel || 'N/A'}

## Key Recommendations
${result.recommendations?.locationStrategy || 'Analysis in progress'}
`;
  }

  private static generatePriceSummary(result: any): string {
    return `## Revenue Forecasting
- Break-even point: ${result.revenueForecasting?.breakEvenAnalysis?.breakEvenPoint || 'N/A'}
- Time to break-even: ${result.revenueForecasting?.breakEvenAnalysis?.timeToBreakEven || 'N/A'} months

## Pricing Optimization
- Gross margin: ${result.profitAnalysis?.grossMargin || 'N/A'}%
- Net margin: ${result.profitAnalysis?.netMargin || 'N/A'}%

## Key Recommendations
${result.recommendations?.pricingStrategy || 'Analysis in progress'}
`;
  }

  private static generatePromotionSummary(result: any): string {
    return `## Sentiment Analysis
- Overall sentiment: ${result.sentimentAnalysis?.overallSentiment || 'N/A'}
- Customer segments: ${result.customerSegmentation?.segments?.length || 0}

## Marketing Opportunities
- Seasonal campaigns: ${result.marketingOpportunities?.seasonalCampaigns?.length || 0}
- Social media platforms: ${result.marketingOpportunities?.socialMediaStrategy?.platforms?.length || 0}

## Key Recommendations
- Target audience: ${result.recommendations?.targetAudience || 'Analysis in progress'}
- Marketing channels: ${result.recommendations?.marketingChannels?.join(', ') || 'TBD'}
`;
  }
}
