/**
 * Deep Agent Tools - Implements LangChain deep agents patterns
 * TODO management, file operations, and task delegation tools
 */

import { DynamicTool } from "@langchain/core/tools";
import { z } from "zod";
import { DeepAgentState, DeepAgentStateUtils, Todo } from "./deep-agent-state";
import { BaseAgent } from "./base-agent";
import { DelegationTask, AgentExecutionContext } from "./types";
import { v4 as uuidv4 } from "uuid";

/**
 * Creates deep agent tools bound to a specific state instance
 */
export function createDeepAgentTools(
  state: DeepAgentState,
  agentRegistry?: Map<string, BaseAgent>
) {
  // TODO Management Tools

  const writeTodosTool = new DynamicTool({
    name: "write_todos",
    description: "Create or update the agent's TODO list for task planning and tracking. Use this to organize complex multi-step workflows and maintain focus. Input should be a JSON string with 'todos' array.",
    func: async (input: string) => {
      try {
        const parsed = JSON.parse(input);
        const { todos } = parsed;
        
        if (!Array.isArray(todos)) {
          throw new Error("Input must contain 'todos' array");
        }

        // Clear existing todos and add new ones
        state.todos = [];
        
        for (const todoData of todos) {
          const todo: Todo = {
            content: todoData.content,
            status: "pending",
            priority: todoData.priority || "medium",
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          state.todos.push(todo);
        }
        
        const message = `Updated TODO list with ${todos.length} items:\n${todos.map((t: any, i: number) => `${i + 1}. ${t.content} (${t.priority})`).join('\n')}`;
        
        return JSON.stringify({
          success: true,
          message,
          todoCount: todos.length,
        });
      } catch (error) {
        return JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Failed to update TODOs",
        });
      }
    },
  });

  const readTodosTool = new DynamicTool({
    name: "read_todos",
    description: "Read the current TODO list to review progress and remaining tasks. Use this to stay focused on the workflow. No input required.",
    func: async (_input: string) => {
      try {
        if (state.todos.length === 0) {
          return JSON.stringify({
            success: true,
            message: "No TODOs currently in the list.",
            todos: [],
            summary: {
              total: 0,
              pending: 0,
              inProgress: 0,
              completed: 0,
            },
          });
        }

        const summary = {
          total: state.todos.length,
          pending: state.todos.filter(t => t.status === "pending").length,
          inProgress: state.todos.filter(t => t.status === "in_progress").length,
          completed: state.todos.filter(t => t.status === "completed").length,
        };

        const formattedTodos = state.todos.map((todo, index) => {
          const statusEmoji = {
            pending: "⏳",
            in_progress: "🔄",
            completed: "✅",
          };
          
          return `${index + 1}. ${statusEmoji[todo.status]} ${todo.content} (${todo.status}, ${todo.priority})`;
        }).join('\n');

        return JSON.stringify({
          success: true,
          message: `Current TODO List (${summary.completed}/${summary.total} completed):\n${formattedTodos}`,
          todos: state.todos,
          summary,
          progress: DeepAgentStateUtils.calculateTodoProgress(state),
        });
      } catch (error) {
        return JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Failed to read TODOs",
        });
      }
    },
  });

  const updateTodoTool = new DynamicTool({
    name: "update_todo",
    description: "Update the status of a specific TODO item. Use this to track progress through the workflow. Input should be JSON with 'content' and 'status' fields.",
    func: async (input: string) => {
      try {
        const { content, status } = JSON.parse(input);
        
        if (!content || !status) {
          throw new Error("Both 'content' and 'status' are required");
        }

        const updated = DeepAgentStateUtils.updateTodoStatus(state, content, status);
        
        if (updated) {
          const progress = DeepAgentStateUtils.calculateTodoProgress(state);
          return JSON.stringify({
            success: true,
            message: `Updated TODO "${content}" to status: ${status}. Overall progress: ${progress}%`,
            newStatus: status,
            progress,
          });
        } else {
          return JSON.stringify({
            success: false,
            error: `TODO with content "${content}" not found`,
          });
        }
      } catch (error) {
        return JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Failed to update TODO",
        });
      }
    },
  });

  // File System Tools

  const listFilesTool = new DynamicTool({
    name: "ls",
    description: "List all files in the virtual file system. Use this to see what data and context has been stored. No input required.",
    func: async (_input: string) => {
      try {
        const files = DeepAgentStateUtils.listFiles(state);
        const summary = DeepAgentStateUtils.getFileSystemSummary(state);
        
        if (files.length === 0) {
          return JSON.stringify({
            success: true,
            message: "No files in the virtual file system.",
            files: [],
            summary,
          });
        }

        const fileList = files.map(filename => {
          const content = state.files[filename];
          const size = content.length;
          const type = filename.endsWith('.json') ? 'json' : 
                      filename.endsWith('.md') ? 'markdown' : 'text';
          return `${filename} (${size} chars, ${type})`;
        }).join('\n');

        return JSON.stringify({
          success: true,
          message: `Virtual File System (${summary.totalFiles} files, ${summary.totalSize} total chars):\n${fileList}`,
          files,
          summary,
        });
      } catch (error) {
        return JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Failed to list files",
        });
      }
    },
  });

  const readFileTool = new DynamicTool({
    name: "read_file",
    description: "Read the contents of a file from the virtual file system. Use this to retrieve stored data and context. Input should be JSON with 'filename' field.",
    func: async (input: string) => {
      try {
        const { filename } = JSON.parse(input);
        
        if (!filename) {
          throw new Error("'filename' is required");
        }

        const content = DeepAgentStateUtils.readFile(state, filename);
        
        if (content === null) {
          return JSON.stringify({
            success: false,
            error: `File "${filename}" not found in virtual file system`,
          });
        }

        return JSON.stringify({
          success: true,
          message: `Read file "${filename}" (${content.length} characters)`,
          filename,
          content,
          size: content.length,
        });
      } catch (error) {
        return JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Failed to read file",
        });
      }
    },
  });

  const writeFileTool = new DynamicTool({
    name: "write_file",
    description: "Write content to a file in the virtual file system. Use this to store analysis results, context, and intermediate data. Input should be JSON with 'filename' and 'content' fields.",
    func: async (input: string) => {
      try {
        const { filename, content } = JSON.parse(input);
        
        if (!filename || content === undefined) {
          throw new Error("Both 'filename' and 'content' are required");
        }

        DeepAgentStateUtils.writeFile(state, filename, content);
        
        return JSON.stringify({
          success: true,
          message: `Wrote ${content.length} characters to file "${filename}"`,
          filename,
          size: content.length,
        });
      } catch (error) {
        return JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Failed to write file",
        });
      }
    },
  });

  const taskDelegationTool = new DynamicTool({
    name: "task",
    description: "Delegate a task to a specialized sub-agent. Use this for complex operations that require specialized knowledge or capabilities. Input should be JSON with 'taskType', 'agentType', 'parameters', and optional 'priority', 'description' fields.",
    func: async (input: string) => {
      try {
        const { 
          taskType, 
          agentType, 
          parameters, 
          priority = "medium",
          description 
        } = JSON.parse(input);

        if (!taskType || !agentType || !parameters) {
          throw new Error("'taskType', 'agentType', and 'parameters' are required");
        }

        if (!agentRegistry) {
          return JSON.stringify({
            success: false,
            error: "Agent registry not available for task delegation",
          });
        }

        const agent = agentRegistry.get(agentType);
        if (!agent) {
          return JSON.stringify({
            success: false,
            error: `Agent "${agentType}" not found in registry`,
            availableAgents: Array.from(agentRegistry.keys()),
          });
        }

        // Create delegation task
        const delegationTask: DelegationTask = {
          id: uuidv4(),
          type: taskType,
          priority,
          assignedAgent: agentType,
          parameters,
          status: "pending",
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        // Create execution context
        const context: AgentExecutionContext = {
          sessionId: state.sessionId,
          requestId: uuidv4(),
          timestamp: new Date(),
          parameters,
          metadata: {
            delegatedFrom: "deep-agent-supervisor",
            taskDescription: description,
          },
        };

        // Execute the task
        const result = await agent.executeTask(delegationTask, context);

        // Store result in virtual file system for context offloading
        const resultFilename = `task_${taskType}_${Date.now()}.json`;
        const resultContent = JSON.stringify({
          task: delegationTask,
          result,
          executedAt: new Date(),
        }, null, 2);
        
        DeepAgentStateUtils.writeFile(state, resultFilename, resultContent);

        return JSON.stringify({
          success: result.success,
          message: result.success 
            ? `Task "${taskType}" completed successfully by ${agentType} agent`
            : `Task "${taskType}" failed: ${result.error}`,
          taskId: delegationTask.id,
          agentType,
          result: result.data,
          error: result.error,
          executionTime: result.executionTime,
          resultFile: resultFilename,
        });
      } catch (error) {
        return JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Task delegation failed",
        });
      }
    },
  });

  const researchContextTool = new DynamicTool({
    name: "research_context",
    description: "Get, update, or summarize the current research context. Use this to understand the scope and parameters of the analysis. Input should be JSON with 'operation' field and optional 'data' field.",
    func: async (input: string) => {
      try {
        const { operation, data } = JSON.parse(input);
        
        if (!operation) {
          throw new Error("'operation' is required");
        }

        switch (operation) {
          case "get":
            return JSON.stringify({
              success: true,
              message: "Retrieved research context",
              context: state.researchContext,
            });
            
          case "update":
            if (data) {
              state.researchContext = { ...state.researchContext, ...data };
            }
            return JSON.stringify({
              success: true,
              message: "Updated research context",
              context: state.researchContext,
            });
            
          case "summary":
            const summary = `Research Context Summary:
- Restaurant Type: ${state.researchContext.restaurantType}
- Cuisine: ${state.researchContext.cuisine}
- Location: ${state.researchContext.location.address}
- Business Model: ${state.researchContext.businessModel}
- Analysis Depth: ${state.researchContext.analysisDepth}
- Priority Areas: ${state.researchContext.priorityAreas.join(', ')}
- Budget Range: ${state.researchContext.budget.currency} ${state.researchContext.budget.min}-${state.researchContext.budget.max}
- Target Customers: ${state.researchContext.targetCustomers.join(', ')}`;

            return JSON.stringify({
              success: true,
              message: summary,
              context: state.researchContext,
            });
            
          default:
            throw new Error(`Unknown operation: ${operation}`);
        }
      } catch (error) {
        return JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Research context operation failed",
        });
      }
    },
  });

  return {
    writeTodos: writeTodosTool,
    readTodos: readTodosTool,
    updateTodo: updateTodoTool,
    listFiles: listFilesTool,
    readFile: readFileTool,
    writeFile: writeFileTool,
    taskDelegation: taskDelegationTool,
    researchContext: researchContextTool,
    // Array of all tools for easy iteration
    all: [
      writeTodosTool,
      readTodosTool,
      updateTodoTool,
      listFilesTool,
      readFileTool,
      writeFileTool,
      taskDelegationTool,
      researchContextTool,
    ],
  };
}

// Export type for the tools
export type DeepAgentTools = ReturnType<typeof createDeepAgentTools>;
