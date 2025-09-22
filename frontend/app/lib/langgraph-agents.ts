// LangGraph Multi-Agent Framework Configuration for BiteBase AI
// Enhanced restaurant market research system with shared state and generative UI

import { MCPServer } from './mcp-config';

export interface AgentConfig {
  id: string;
  name: string;
  role: string;
  capabilities: string[];
  mcpServers: string[];
  prompts: {
    system: string;
    tools: string[];
  };
  maxIterations: number;
  timeout: number;
}

export interface WorkflowConfig {
  id: string;
  name: string;
  agents: string[];
  supervisor: string;
  entrypoint: string;
  conditionalEdges: ConditionalEdge[];
  stateSchema: any;
}

export interface ConditionalEdge {
  from: string;
  to: string;
  condition: string;
  checkFunction?: (state: any) => boolean;
}

export interface AgentState {
  messages: any[];
  current_agent: string;
  iteration: number;
  shared_context: any;
  user_id: string;
  session_id: string;
  timestamp: string;
}

// Restaurant Market Research Agents
export const RESEARCH_AGENTS: Record<string, AgentConfig> = {
  supervisor: {
    id: 'supervisor',
    name: 'Research Supervisor',
    role: 'Coordinate and manage research workflow',
    capabilities: [
      'workflow_management',
      'task_delegation',
      'quality_control',
      'result_synthesis'
    ],
    mcpServers: ['database', 'charts'],
    prompts: {
      system: `You are the Research Supervisor for BiteBase AI restaurant market research.
      Your role is to coordinate multiple specialized agents, ensure quality output,
      and synthesize findings into actionable insights. Always maintain focus on
      restaurant industry trends, competitor analysis, and market opportunities.`,
      tools: ['delegate_task', 'review_analysis', 'synthesize_results']
    },
    maxIterations: 10,
    timeout: 300000
  },

  market_analyst: {
    id: 'market_analyst',
    name: 'Market Analysis Agent',
    role: 'Analyze market trends and competition',
    capabilities: [
      'market_trend_analysis',
      'competitor_research',
      'price_analysis',
      'demographic_analysis'
    ],
    mcpServers: ['web_scraper', 'finance', 'real_estate'],
    prompts: {
      system: `You are a Market Analysis Agent specializing in restaurant industry research.
      Analyze market trends, competitor positioning, pricing strategies, and demographic
      data to provide comprehensive market insights. Focus on actionable business intelligence.`,
      tools: ['scrape_competitor_data', 'analyze_pricing', 'research_demographics']
    },
    maxIterations: 5,
    timeout: 180000
  },

  location_scout: {
    id: 'location_scout',
    name: 'Location Intelligence Agent',
    role: 'Analyze location-based opportunities',
    capabilities: [
      'geospatial_analysis',
      'foot_traffic_analysis',
      'proximity_analysis',
      'area_demographics'
    ],
    mcpServers: ['gis', 'real_estate', 'weather'],
    prompts: {
      system: `You are a Location Intelligence Agent for restaurant site selection.
      Analyze geographical data, foot traffic patterns, competitor proximity,
      and local demographics to identify optimal restaurant locations.`,
      tools: ['analyze_location', 'calculate_foot_traffic', 'assess_competition_density']
    },
    maxIterations: 5,
    timeout: 120000
  },

  social_listener: {
    id: 'social_listener',
    name: 'Social Media Intelligence Agent',
    role: 'Monitor social sentiment and trends',
    capabilities: [
      'sentiment_analysis',
      'trend_detection',
      'influencer_identification',
      'brand_monitoring'
    ],
    mcpServers: ['social_media', 'web_scraper'],
    prompts: {
      system: `You are a Social Media Intelligence Agent tracking restaurant industry
      conversations, trends, and sentiment. Monitor social platforms for emerging
      food trends, customer preferences, and brand reputation insights.`,
      tools: ['analyze_sentiment', 'detect_trends', 'monitor_mentions']
    },
    maxIterations: 5,
    timeout: 150000
  },

  financial_advisor: {
    id: 'financial_advisor',
    name: 'Financial Analysis Agent',
    role: 'Analyze financial viability and projections',
    capabilities: [
      'revenue_projection',
      'cost_analysis',
      'roi_calculation',
      'financial_modeling'
    ],
    mcpServers: ['finance', 'database', 'charts'],
    prompts: {
      system: `You are a Financial Analysis Agent for restaurant business planning.
      Create financial models, project revenues, analyze costs, and calculate ROI
      for restaurant ventures. Provide data-driven financial recommendations.`,
      tools: ['calculate_projections', 'analyze_costs', 'model_scenarios']
    },
    maxIterations: 5,
    timeout: 180000
  }
};

// Workflow Configuration
export const RESEARCH_WORKFLOW: WorkflowConfig = {
  id: 'restaurant_research',
  name: 'Restaurant Market Research Workflow',
  agents: ['supervisor', 'market_analyst', 'location_scout', 'social_listener', 'financial_advisor'],
  supervisor: 'supervisor',
  entrypoint: 'supervisor',
  conditionalEdges: [
    {
      from: 'supervisor',
      to: 'market_analyst',
      condition: 'need_market_analysis'
    },
    {
      from: 'supervisor',
      to: 'location_scout',
      condition: 'need_location_analysis'
    },
    {
      from: 'supervisor',
      to: 'social_listener',
      condition: 'need_social_analysis'
    },
    {
      from: 'supervisor',
      to: 'financial_advisor',
      condition: 'need_financial_analysis'
    },
    {
      from: 'market_analyst',
      to: 'supervisor',
      condition: 'analysis_complete'
    },
    {
      from: 'location_scout',
      to: 'supervisor',
      condition: 'analysis_complete'
    },
    {
      from: 'social_listener',
      to: 'supervisor',
      condition: 'analysis_complete'
    },
    {
      from: 'financial_advisor',
      to: 'supervisor',
      condition: 'analysis_complete'
    }
  ],
  stateSchema: {
    messages: 'array',
    current_agent: 'string',
    iteration: 'number',
    shared_context: 'object',
    user_id: 'string',
    session_id: 'string',
    timestamp: 'string'
  }
};

// Agent Management Functions
export class LangGraphManager {
  private agents: Map<string, AgentConfig> = new Map();
  private workflows: Map<string, WorkflowConfig> = new Map();
  private activeInstances: Map<string, any> = new Map();

  constructor() {
    this.initializeAgents();
  }

  private initializeAgents() {
    Object.values(RESEARCH_AGENTS).forEach(agent => {
      this.agents.set(agent.id, agent);
    });
    this.workflows.set(RESEARCH_WORKFLOW.id, RESEARCH_WORKFLOW);
  }

  async createWorkflowInstance(workflowId: string, userId: string, sessionId: string): Promise<string> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    const instanceId = `${workflowId}_${userId}_${Date.now()}`;
    const initialState: AgentState = {
      messages: [],
      current_agent: workflow.entrypoint,
      iteration: 0,
      shared_context: {
        user_id: userId,
        session_id: sessionId,
        workflow_id: workflowId,
        started_at: new Date().toISOString()
      },
      user_id: userId,
      session_id: sessionId,
      timestamp: new Date().toISOString()
    };

    this.activeInstances.set(instanceId, {
      workflow,
      state: initialState,
      status: 'initialized'
    });

    return instanceId;
  }

  async executeWorkflow(instanceId: string, input: any): Promise<any> {
    const instance = this.activeInstances.get(instanceId);
    if (!instance) {
      throw new Error(`Workflow instance ${instanceId} not found`);
    }

    instance.status = 'running';
    instance.state.messages.push({
      type: 'user_input',
      content: input,
      timestamp: new Date().toISOString()
    });

    try {
      // Execute the workflow logic
      const result = await this.runAgent(instance.state.current_agent, instance.state);
      
      instance.status = 'completed';
      return result;
    } catch (error) {
      instance.status = 'error';
      throw error;
    }
  }

  private async runAgent(agentId: string, state: AgentState): Promise<any> {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }

    // Simulate agent execution
    state.iteration++;
    state.current_agent = agentId;
    
    const response = {
      agent: agentId,
      iteration: state.iteration,
      result: `Executed ${agent.name} with capabilities: ${agent.capabilities.join(', ')}`,
      timestamp: new Date().toISOString(),
      next_agent: this.determineNextAgent(agentId, state)
    };

    state.messages.push({
      type: 'agent_response',
      agent: agentId,
      content: response,
      timestamp: new Date().toISOString()
    });

    return response;
  }

  private determineNextAgent(currentAgent: string, state: AgentState): string | null {
    const workflow = this.workflows.get('restaurant_research');
    if (!workflow) return null;

    // Simple routing logic - in production, this would be more sophisticated
    if (currentAgent === 'supervisor') {
      const completedAgents = state.messages
        .filter(m => m.type === 'agent_response' && m.agent !== 'supervisor')
        .map(m => m.agent);

      const allAgents = workflow.agents.filter(a => a !== 'supervisor');
      const pendingAgents = allAgents.filter(a => !completedAgents.includes(a));

      return pendingAgents.length > 0 ? pendingAgents[0] : null;
    }

    return 'supervisor';
  }

  getWorkflowStatus(instanceId: string): any {
    const instance = this.activeInstances.get(instanceId);
    if (!instance) {
      return { status: 'not_found' };
    }

    return {
      status: instance.status,
      current_agent: instance.state.current_agent,
      iteration: instance.state.iteration,
      message_count: instance.state.messages.length
    };
  }

  cancelWorkflow(instanceId: string): boolean {
    const instance = this.activeInstances.get(instanceId);
    if (!instance) {
      return false;
    }

    instance.status = 'cancelled';
    return true;
  }

  getAvailableAgents(): AgentConfig[] {
    return Array.from(this.agents.values());
  }

  getAvailableWorkflows(): WorkflowConfig[] {
    return Array.from(this.workflows.values());
  }
}

// Export singleton instance
export const langGraphManager = new LangGraphManager();

// Integration Functions for SharedStateProvider
export async function initializeLangGraphAgents(userId: string, sessionId: string): Promise<string> {
  return await langGraphManager.createWorkflowInstance('restaurant_research', userId, sessionId);
}

export async function runSupervisorAgent(instanceId: string, query: string): Promise<any> {
  return await langGraphManager.executeWorkflow(instanceId, { query, type: 'research_request' });
}

export function getAgentStatus(instanceId: string): any {
  return langGraphManager.getWorkflowStatus(instanceId);
}

export function cancelAgentTask(instanceId: string): boolean {
  return langGraphManager.cancelWorkflow(instanceId);
}

export function getAvailableAgents(): AgentConfig[] {
  return langGraphManager.getAvailableAgents();
}

export function getAvailableWorkflows(): WorkflowConfig[] {
  return langGraphManager.getAvailableWorkflows();
}
