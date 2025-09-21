/**
 * Deep Agent Workflow - LangGraph orchestration for market research
 * Implements the LangChain deep agents workflow pattern
 */

import { StateGraph, END, START } from "@langchain/langgraph";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { 
  DeepAgentState, 
  DeepAgentStateAnnotation,
  DeepAgentStateUtils,
  DeepResearchContext 
} from "./deep-agent-state";
import { createDeepAgentTools, DeepAgentTools } from "./deep-agent-tools";
import { BaseAgent } from "./base-agent";

/**
 * Deep Agent Workflow for market research orchestration
 */
export class DeepAgentWorkflow {
  private model: ChatOpenAI;
  private tools: DeepAgentTools | null = null;
  private agentRegistry: Map<string, BaseAgent>;
  private workflow: StateGraph<typeof DeepAgentStateAnnotation>;

  constructor(
    apiKey: string,
    agentRegistry: Map<string, BaseAgent>,
    modelName: string = "gpt-4-turbo-preview"
  ) {
    this.model = new ChatOpenAI({
      openAIApiKey: apiKey,
      modelName,
      temperature: 0.1,
      streaming: true,
    });
    
    this.agentRegistry = agentRegistry;
    
    // Create the workflow graph
    this.workflow = new StateGraph(DeepAgentStateAnnotation);
    this.setupWorkflowNodes();
  }

  /**
   * Setup workflow nodes and edges
   */
  private setupWorkflowNodes(): void {
    // Define workflow nodes
    this.workflow.addNode("initialize", this.initializeAgent.bind(this));
    this.workflow.addNode("plan", this.planResearch.bind(this));
    this.workflow.addNode("collect_data", this.collectData.bind(this));
    this.workflow.addNode("analyze", this.analyzeData.bind(this));
    this.workflow.addNode("synthesize", this.synthesizeResults.bind(this));
    this.workflow.addNode("report", this.generateReport.bind(this));
    this.workflow.addNode("human_feedback", this.handleHumanFeedback.bind(this));

    // Define workflow edges
    this.workflow.addEdge(START, "initialize");
    this.workflow.addEdge("initialize", "plan");
    this.workflow.addEdge("plan", "collect_data");
    this.workflow.addEdge("collect_data", "analyze");
    this.workflow.addEdge("analyze", "synthesize");
    this.workflow.addEdge("synthesize", "report");
    
    // Conditional edge for human feedback
    this.workflow.addConditionalEdges(
      "report",
      this.shouldRequestFeedback.bind(this),
      {
        human_feedback: "human_feedback",
        end: END,
      }
    );
    
    this.workflow.addConditionalEdges(
      "human_feedback",
      this.handleFeedbackDecision.bind(this),
      {
        plan: "plan",
        analyze: "analyze",
        synthesize: "synthesize",
        end: END,
      }
    );
  }

  /**
   * Initialize the deep agent
   */
  private async initializeAgent(state: DeepAgentState): Promise<Partial<DeepAgentState>> {
    console.log("🚀 Initializing Deep Agent Workflow");
    
    // Initialize tools with state binding
    this.tools = createDeepAgentTools(state, this.agentRegistry);
    
    // Update phase and create initial TODOs
    DeepAgentStateUtils.updatePhase(state, 'planning');
    
    // Add initialization message
    const initMessage = new AIMessage({
      content: `Deep Agent Market Research System Initialized

Session ID: ${state.sessionId}
Research Context: ${state.researchContext.restaurantType} - ${state.researchContext.cuisine}
Location: ${state.researchContext.location.address}
Analysis Depth: ${state.researchContext.analysisDepth}

Ready to begin comprehensive market research analysis.`,
    });

    return {
      messages: [initMessage],
      currentPhase: 'planning',
      progress: 10,
      metadata: {
        ...state.metadata,
        workflowStarted: new Date().toISOString(),
        toolsInitialized: true,
      },
    };
  }

  /**
   * Plan the research workflow
   */
  private async planResearch(state: DeepAgentState): Promise<Partial<DeepAgentState>> {
    console.log("📋 Planning Research Workflow");
    
    if (!this.tools) {
      throw new Error("Tools not initialized");
    }

    // Create planning prompt
    const planningPrompt = `You are a deep market research agent planning a comprehensive analysis for a ${state.researchContext.restaurantType} restaurant.

Research Context:
- Restaurant Type: ${state.researchContext.restaurantType}
- Cuisine: ${state.researchContext.cuisine}
- Location: ${state.researchContext.location.address}
- Business Model: ${state.researchContext.businessModel}
- Analysis Depth: ${state.researchContext.analysisDepth}
- Priority Areas: ${state.researchContext.priorityAreas.join(', ')}
- Budget Range: ${state.researchContext.budget.currency} ${state.researchContext.budget.min}-${state.researchContext.budget.max}

Your task is to create a detailed TODO list for this research project. Consider the priority areas and analysis depth.

Use the write_todos tool to create a comprehensive task list. Each TODO should be specific and actionable.`;

    const planningMessage = new HumanMessage({ content: planningPrompt });
    
    // Get model response with tools
    const response = await this.model.bindTools(this.tools.all).invoke([
      ...state.messages,
      planningMessage,
    ]);

    // Execute any tool calls
    let updatedState: Partial<DeepAgentState> = {
      messages: [response],
      currentPhase: 'data_collection',
      progress: 25,
    };

    if (response.tool_calls && response.tool_calls.length > 0) {
      for (const toolCall of response.tool_calls) {
        const tool = this.tools.all.find(t => t.name === toolCall.name);
        if (tool) {
          const toolResult = await tool.invoke(JSON.stringify(toolCall.args));
          console.log(`Tool ${toolCall.name} result:`, toolResult);
        }
      }
    }

    return updatedState;
  }

  /**
   * Collect data from various sources
   */
  private async collectData(state: DeepAgentState): Promise<Partial<DeepAgentState>> {
    console.log("🔍 Collecting Data");
    
    if (!this.tools) {
      throw new Error("Tools not initialized");
    }

    const dataCollectionPrompt = `You are now in the data collection phase. Your task is to gather comprehensive data for the market research.

Available Priority Areas: ${state.researchContext.priorityAreas.join(', ')}

Use the task delegation tool to delegate data collection tasks to specialized agents:
- Product Agent: For menu analysis, pricing data, and competitive product research
- Place Agent: For location analysis, demographics, and foot traffic data  
- Price Agent: For pricing optimization and revenue forecasting
- Promotion Agent: For marketing analysis and customer sentiment

For each priority area, delegate appropriate tasks. Store results in the virtual file system for later analysis.

Start by reading your current TODO list, then delegate tasks systematically.`;

    const collectionMessage = new HumanMessage({ content: dataCollectionPrompt });
    
    const response = await this.model.bindTools(this.tools.all).invoke([
      ...state.messages,
      collectionMessage,
    ]);

    // Execute tool calls
    if (response.tool_calls && response.tool_calls.length > 0) {
      for (const toolCall of response.tool_calls) {
        const tool = this.tools.all.find(t => t.name === toolCall.name);
        if (tool) {
          const toolResult = await tool.invoke(JSON.stringify(toolCall.args));
          console.log(`Tool ${toolCall.name} executed:`, toolResult);
        }
      }
    }

    return {
      messages: [response],
      currentPhase: 'analysis',
      progress: 50,
    };
  }

  /**
   * Analyze collected data
   */
  private async analyzeData(state: DeepAgentState): Promise<Partial<DeepAgentState>> {
    console.log("📊 Analyzing Data");
    
    if (!this.tools) {
      throw new Error("Tools not initialized");
    }

    const analysisPrompt = `You are now analyzing the collected data. Review the files in your virtual file system and synthesize insights.

Your tasks:
1. List files to see what data has been collected
2. Read key analysis files from delegated tasks
3. Identify patterns, opportunities, and risks
4. Update your TODO list to mark analysis tasks as completed
5. Store analysis summaries in the virtual file system

Focus on generating actionable insights for the ${state.researchContext.restaurantType} restaurant concept.`;

    const analysisMessage = new HumanMessage({ content: analysisPrompt });
    
    const response = await this.model.bindTools(this.tools.all).invoke([
      ...state.messages,
      analysisMessage,
    ]);

    // Execute tool calls
    if (response.tool_calls && response.tool_calls.length > 0) {
      for (const toolCall of response.tool_calls) {
        const tool = this.tools.all.find(t => t.name === toolCall.name);
        if (tool) {
          const toolResult = await tool.invoke(JSON.stringify(toolCall.args));
          console.log(`Analysis tool ${toolCall.name} executed`);
        }
      }
    }

    return {
      messages: [response],
      currentPhase: 'synthesis',
      progress: 75,
    };
  }

  /**
   * Synthesize results into recommendations
   */
  private async synthesizeResults(state: DeepAgentState): Promise<Partial<DeepAgentState>> {
    console.log("🔗 Synthesizing Results");
    
    if (!this.tools) {
      throw new Error("Tools not initialized");
    }

    const synthesisPrompt = `You are now synthesizing all analysis results into comprehensive recommendations.

Tasks:
1. Review all analysis files in the virtual file system
2. Create a comprehensive executive summary
3. Develop specific, actionable recommendations
4. Assess overall business viability
5. Identify key success factors and major risks
6. Create an implementation timeline

Store the final synthesis in a file called "final_synthesis.md" with clear sections for:
- Executive Summary
- Key Findings by Priority Area
- Strategic Recommendations  
- Risk Assessment
- Implementation Plan
- Success Metrics`;

    const synthesisMessage = new HumanMessage({ content: synthesisPrompt });
    
    const response = await this.model.bindTools(this.tools.all).invoke([
      ...state.messages,
      synthesisMessage,
    ]);

    // Execute tool calls
    if (response.tool_calls && response.tool_calls.length > 0) {
      for (const toolCall of response.tool_calls) {
        const tool = this.tools.all.find(t => t.name === toolCall.name);
        if (tool) {
          await tool.invoke(JSON.stringify(toolCall.args));
        }
      }
    }

    return {
      messages: [response],
      currentPhase: 'reporting',
      progress: 90,
    };
  }

  /**
   * Generate final report
   */
  private async generateReport(state: DeepAgentState): Promise<Partial<DeepAgentState>> {
    console.log("📝 Generating Final Report");
    
    if (!this.tools) {
      throw new Error("Tools not initialized");
    }

    const reportPrompt = `Create the final comprehensive market research report. Read the final synthesis file and all supporting analysis files.

Generate a professional, executive-ready report that includes:
1. Executive Summary with key recommendations
2. Detailed findings for each priority area
3. Financial projections and viability assessment
4. Risk analysis and mitigation strategies
5. Implementation roadmap with clear timelines
6. Success metrics and KPIs

The report should be clear, actionable, and focused on helping the client make an informed decision about their ${state.researchContext.restaurantType} restaurant concept.

Store the final report as "final_report.md" and provide a summary of the key recommendations.`;

    const reportMessage = new HumanMessage({ content: reportPrompt });
    
    const response = await this.model.bindTools(this.tools.all).invoke([
      ...state.messages,
      reportMessage,
    ]);

    // Execute tool calls
    if (response.tool_calls && response.tool_calls.length > 0) {
      for (const toolCall of response.tool_calls) {
        const tool = this.tools.all.find(t => t.name === toolCall.name);
        if (tool) {
          await tool.invoke(JSON.stringify(toolCall.args));
        }
      }
    }

    return {
      messages: [response],
      currentPhase: 'completed',
      progress: 100,
      endTime: new Date(),
    };
  }

  /**
   * Handle human feedback
   */
  private async handleHumanFeedback(state: DeepAgentState): Promise<Partial<DeepAgentState>> {
    console.log("👥 Handling Human Feedback");
    
    // This would typically involve waiting for user input
    // For now, we'll simulate feedback handling
    const feedbackMessage = new AIMessage({
      content: "Waiting for human feedback on the research results. The workflow can be adjusted based on your input.",
    });

    return {
      messages: [feedbackMessage],
    };
  }

  /**
   * Determine if human feedback is needed
   */
  private shouldRequestFeedback(state: DeepAgentState): string {
    // Simple logic - could be enhanced with more sophisticated criteria
    const progress = state.progress || 0;
    const hasErrors = state.errors.length > 0;
    
    if (hasErrors || progress < 100) {
      return "human_feedback";
    }
    
    return "end";
  }

  /**
   * Handle feedback decision routing
   */
  private handleFeedbackDecision(state: DeepAgentState): string {
    // This would analyze human feedback and route accordingly
    // For now, we'll default to ending the workflow
    return "end";
  }

  /**
   * Execute the complete workflow
   */
  async executeWorkflow(researchContext: DeepResearchContext): Promise<DeepAgentState> {
    const sessionId = `session_${Date.now()}`;
    
    // Create initial state
    const initialState = DeepAgentStateUtils.createInitialState(sessionId, researchContext);
    
    // Compile and run the workflow
    const compiledWorkflow = this.workflow.compile();
    
    console.log("🚀 Starting Deep Agent Market Research Workflow");
    console.log(`Session: ${sessionId}`);
    console.log(`Restaurant: ${researchContext.restaurantType} - ${researchContext.cuisine}`);
    console.log(`Location: ${researchContext.location.address}`);
    
    try {
      const result = await compiledWorkflow.invoke(initialState);
      
      // Extract the final state from the result
      const finalState = result as DeepAgentState;
      
      console.log("✅ Workflow completed successfully");
      console.log(`Final progress: ${finalState.progress}%`);
      console.log(`Total files created: ${finalState.files ? Object.keys(finalState.files).length : 0}`);
      console.log(`TODOs completed: ${finalState.todos ? DeepAgentStateUtils.getCompletedTodos(finalState).length : 0}/${finalState.todos ? finalState.todos.length : 0}`);
      
      return finalState;
    } catch (error) {
      console.error("❌ Workflow execution failed:", error);
      
      // Return error state
      return {
        ...initialState,
        currentPhase: 'completed',
        errors: [error instanceof Error ? error.message : "Unknown workflow error"],
        endTime: new Date(),
      };
    }
  }

  /**
   * Stream workflow execution for real-time updates
   */
  async *streamWorkflow(researchContext: DeepResearchContext): AsyncGenerator<Partial<DeepAgentState>, void, unknown> {
    const sessionId = `session_${Date.now()}`;
    const initialState = DeepAgentStateUtils.createInitialState(sessionId, researchContext);
    
    const compiledWorkflow = this.workflow.compile();
    
    try {
      const stream = await compiledWorkflow.stream(initialState);
      
      for await (const chunk of stream) {
        // Extract state updates from the chunk
        if (chunk && typeof chunk === 'object') {
          const values = Object.values(chunk);
          if (values.length > 0) {
            yield values[0] as Partial<DeepAgentState>;
          }
        }
      }
    } catch (error) {
      console.error("❌ Workflow streaming failed:", error);
      yield {
        ...initialState,
        currentPhase: 'completed',
        errors: [error instanceof Error ? error.message : "Unknown workflow error"],
        endTime: new Date(),
      };
    }
  }
}
