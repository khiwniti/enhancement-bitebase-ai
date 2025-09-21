import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/auth';
import { agentService, AgentRequest } from '../services/langgraph-agent';

const router = Router();

interface StreamResponse {
  type: 'message' | 'data' | 'error' | 'done';
  content?: string | undefined;
  data?: any;
  error?: string;
}

// Chat with AI agent
router.post('/chat', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const agentRequest: AgentRequest = req.body;

    if (!agentRequest.message) {
      res.status(400).json({
        success: false,
        message: 'Message is required'
      });
      return;
    }

    const result = await agentService.processMessage(agentRequest);
    const userId = (req as any).user?.userId;

    res.json({
      success: true,
      data: {
        ...result,
        conversationId: `conv_${Date.now()}_${userId}`,
      }
    });
  } catch (error) {
    console.error('Agent chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process agent request'
    });
  }
});

// Stream chat with AI agent (Server-Sent Events)
router.post('/stream', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const agentRequest: AgentRequest = req.body;

    if (!agentRequest.message) {
      res.status(400).json({
        success: false,
        message: 'Message is required'
      });
      return;
    }

    // Set up SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // Stream the response
    const streamResponse = (data: StreamResponse) => {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const stream = await agentService.streamMessage(agentRequest);
      
      for await (const chunk of stream) {
        streamResponse({
          type: chunk.type as any,
          content: chunk.content || undefined,
          data: chunk.data
        });
      }
    } catch (error) {
      streamResponse({
        type: 'error',
        error: 'Failed to process request'
      });
    }

    res.end();
  } catch (error) {
    console.error('Agent stream error:', error);
    res.write(`data: ${JSON.stringify({
      type: 'error',
      error: 'Failed to process request'
    })}\n\n`);
    res.end();
  }
});

// Get agent capabilities and available tools
router.get('/capabilities', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    res.json({
      success: true,
      data: {
        name: 'BiteBase AI Restaurant Intelligence Agent',
        version: '1.0.0',
        capabilities: [
          {
            category: 'Restaurant Discovery',
            features: [
              'Location-based search',
              'Cuisine filtering',
              'Price range analysis',
              'Rating aggregation'
            ]
          },
          {
            category: 'Market Analysis',
            features: [
              'Competition mapping',
              'Demographics analysis',
              'Market size estimation',
              'Growth trend analysis'
            ]
          },
          {
            category: 'Performance Insights',
            features: [
              'Revenue analytics',
              'Operational metrics',
              'Customer satisfaction tracking',
              'Benchmark comparisons'
            ]
          },
          {
            category: 'Strategic Intelligence',
            features: [
              'Menu optimization',
              'Pricing strategy',
              'Location intelligence',
              'Trend forecasting'
            ]
          }
        ],
        tools: [
          'Restaurant Search API',
          'Market Research Database',
          'Analytics Engine',
          'Trend Analysis System',
          'Location Intelligence Platform'
        ],
        supportedQueries: [
          'Find restaurants near [location]',
          'Analyze competition for [restaurant/location]',
          'What are the trends in [cuisine/area]?',
          'Show me performance data for [restaurant]',
          'Help me optimize my menu',
          'What\'s the market potential in [location]?'
        ]
      }
    });
  } catch (error) {
    console.error('Agent capabilities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get agent capabilities'
    });
  }
});

export default router;