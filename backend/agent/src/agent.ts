import { StateGraph, END } from "@langchain/langgraph";
import { Annotation } from "@langchain/langgraph";
import { BaseMessage } from "@langchain/core/messages";

// Define the state
const GraphState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => x.concat(y),
  }),
});

// Simple agent function
async function agentNode(state: typeof GraphState.State) {
  return {
    messages: state.messages,
  };
}

// Create the graph
const workflow = new StateGraph(GraphState)
  .addNode("agent", agentNode)
  .addEdge("__start__", "agent")
  .addEdge("agent", END);

// Compile the graph
export const graph = workflow.compile();