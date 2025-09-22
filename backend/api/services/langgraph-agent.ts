import { BaseMessage, HumanMessage, AIMessage } from '@langchain/core/messages';
import { ChatOpenAI } from '@langchain/openai';
import { ChatAnthropic } from '@langchain/anthropic';

export interface AgentMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AgentRequest {
  message: string;
  context?: {
    location?: string;
    restaurantId?: string;
    analysisType?: string;
    previousMessages?: AgentMessage[];
  };
}

export interface AgentResponse {
  response: string;
  data?: any;
  timestamp: string;
  conversationId: string;
  context: any;
}

export class LangGraphAgentService {
  private model: ChatOpenAI | ChatAnthropic;

  constructor() {
    // Initialize the model based on environment
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'dummy') {
      this.model = new ChatOpenAI({
        model: 'gpt-4',
        temperature: 0.7,
        apiKey: process.env.OPENAI_API_KEY,
      });
    } else if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'your-anthropic-api-key') {
      this.model = new ChatAnthropic({
        model: 'claude-3-sonnet-20240229',
        temperature: 0.7,
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    } else {
      // Fallback to mock responses when no API key is available
      this.model = null;
    }
  }

  async processMessage(request: AgentRequest): Promise<AgentResponse> {
    try {
      const { message, context = {} } = request;
      let response: string;
      let data: any = null;

      if (this.model) {
        // Use actual AI model
        const messages: BaseMessage[] = [
          new HumanMessage(`You are a restaurant intelligence AI assistant. Help with: ${message}`)
        ];
        
        const aiResponse = await this.model.invoke(messages);
        response = aiResponse.content.toString();
      } else {
        // Use mock responses when no AI model is available
        response = this.generateMockResponse(message, context);
        data = this.generateMockData(message, context);
      }

      return {
        response,
        data,
        timestamp: new Date().toISOString(),
        conversationId: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        context,
      };
    } catch (error) {
      console.error('Agent processing error:', error);
      return {
        response: 'I encountered an error processing your request. Please try again.',
        timestamp: new Date().toISOString(),
        conversationId: `conv_${Date.now()}_error`,
        context,
      };
    }
  }

  private generateMockResponse(message: string, context: any): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('restaurant') && lowerMessage.includes('find')) {
      return "I'd be happy to help you find restaurants! I can search by location, cuisine type, price range, and ratings. What specific criteria are you looking for?";
    } else if (lowerMessage.includes('analyze') || lowerMessage.includes('analysis')) {
      return "I can provide detailed restaurant analysis including competition analysis, market research, trend analysis, and performance metrics. What type of analysis would you like me to perform?";
    } else if (lowerMessage.includes('trend')) {
      return "Based on current market data, here are the top restaurant trends I'm seeing:\n\n1. **Plant-based options** - 32% increase in demand\n2. **Local sourcing** - Customers prefer locally-sourced ingredients\n3. **Delivery optimization** - 45% of orders now come through delivery platforms\n4. **Experience dining** - Interactive and themed dining experiences\n\nWould you like me to analyze any specific trends for your location?";
    } else if (lowerMessage.includes('location') || lowerMessage.includes('area')) {
      return "I can help you analyze any location for restaurant opportunities. I have access to data on foot traffic, demographics, competition density, and market potential. What location would you like me to analyze?";
    } else {
      return "I'm your AI restaurant intelligence assistant! I can help you with:\n\n🔍 **Restaurant Discovery** - Find restaurants by location, cuisine, and preferences\n📊 **Market Analysis** - Competition, demographics, and market trends\n📈 **Performance Insights** - Revenue metrics and operational data\n🎯 **Strategic Recommendations** - Data-driven business advice\n\nWhat would you like to explore today?";
    }
  }

  private generateMockData(message: string, context: any): any {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('restaurant') && lowerMessage.includes('find')) {
      return {
        suggestions: [
          'Show me Italian restaurants in Manhattan',
          'Find budget-friendly options near me',
          'What are the highest-rated sushi places?'
        ]
      };
    } else if (lowerMessage.includes('analyze') || lowerMessage.includes('analysis')) {
      return {
        analysisTypes: [
          { type: 'competition', description: 'Analyze competitors in the area' },
          { type: 'market', description: 'Market size and demographics' },
          { type: 'trends', description: 'Industry and cuisine trends' },
          { type: 'performance', description: 'Restaurant performance metrics' }
        ]
      };
    } else if (lowerMessage.includes('trend')) {
      return {
        trends: [
          {
            name: 'Plant-based menu items',
            growth: '+32%',
            impact: 'High',
            recommendation: 'Add 2-3 vegan options to menu'
          },
          {
            name: 'Local ingredient sourcing',
            growth: '+28%',
            impact: 'Medium',
            recommendation: 'Partner with local farms'
          },
          {
            name: 'Delivery platform integration',
            growth: '+45%',
            impact: 'High',
            recommendation: 'Optimize for delivery services'
          }
        ]
      };
    } else if (lowerMessage.includes('location') || lowerMessage.includes('area')) {
      return {
        locationInsights: {
          metrics: ['Foot traffic patterns', 'Demographics', 'Competition density', 'Market potential'],
          examples: ['Manhattan, NY', 'Downtown Austin, TX', 'Beverly Hills, CA']
        }
      };
    } else {
      return {
        capabilities: [
          'Restaurant search and discovery',
          'Competitive analysis',
          'Market research and trends',
          'Performance analytics',
          'Location intelligence',
          'Menu optimization suggestions'
        ]
      };
    }
  }

  async streamMessage(request: AgentRequest): Promise<AsyncIterable<{type: string, content?: string, data?: any}>> {
    const self = this;
    
    async function* streamGenerator() {
      yield { type: 'start' };
      
      try {
        const response = await self.processMessage(request);
        
        // Simulate streaming by yielding chunks
        const words = response.response.split(' ');
        let currentText = '';
        
        for (const word of words) {
          currentText += (currentText ? ' ' : '') + word;
          yield { type: 'message', content: currentText };
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        if (response.data) {
          yield { type: 'data', data: response.data };
        }
        
        yield { type: 'done' };
      } catch (error) {
        yield { type: 'error', content: 'Failed to process request' };
      }
    }

    return streamGenerator();
  }
}

// Singleton instance
export const agentService = new LangGraphAgentService();