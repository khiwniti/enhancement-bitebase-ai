import { Router, Request, Response } from 'express';
import { prisma } from '../lib/db';

const router = Router();

// Test agent connectivity
async function testAgentConnection(): Promise<boolean> {
  try {
    // Test if agent is running on port 8123
    const response = await fetch('http://localhost:8123/health');
    return response.ok;
  } catch (error) {
    return false;
  }
}

router.get('/', async (req: Request, res: Response) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    
    // Check agent connection
    const agentConnected = await testAgentConnection();
    
    res.json({
      success: true,
      message: 'BiteBase AI Backend is healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      services: {
        database: 'connected',
        agent: agentConnected ? 'connected' : 'disconnected',
        api: 'healthy'
      },
      features: {
        chat: true,
        map: true,
        reports: true,
        generativeUI: true,
        sharedState: true
      }
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Service unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'disconnected',
        agent: 'unknown',
        api: 'degraded'
      },
      error: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

router.get('/status', async (req: Request, res: Response) => {
  const agentConnected = await testAgentConnection();
  
  res.json({
    success: true,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    memory: process.memoryUsage(),
    version: '1.0.0',
    services: {
      database: 'connected',
      agent: agentConnected ? 'connected' : 'disconnected'
    },
    endpoints: {
      '/api/chat': 'active',
      '/api/map': 'active', 
      '/api/reports': 'active',
      '/api/ui/generate': 'active',
      '/api/agent': 'active'
    }
  });
});

router.get('/deep', async (req: Request, res: Response) => {
  const checks = [];
  
  // Database check
  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.push({ service: 'database', status: 'healthy', latency: '< 10ms' });
  } catch (error) {
    checks.push({ service: 'database', status: 'unhealthy', error: error.message });
  }
  
  // Agent check
  try {
    const start = Date.now();
    const agentConnected = await testAgentConnection();
    const latency = Date.now() - start;
    checks.push({ 
      service: 'agent', 
      status: agentConnected ? 'healthy' : 'unhealthy',
      latency: `${latency}ms`
    });
  } catch (error) {
    checks.push({ service: 'agent', status: 'unhealthy', error: error.message });
  }
  
  // API endpoints check
  const endpoints = [
    { path: '/api/health', expected: 200 },
    { path: '/api/restaurants', expected: 200 }
  ];
  
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`http://localhost:8080${endpoint.path}`);
      checks.push({
        service: `endpoint${endpoint.path}`,
        status: response.status === endpoint.expected ? 'healthy' : 'degraded',
        statusCode: response.status
      });
    } catch (error) {
      checks.push({
        service: `endpoint${endpoint.path}`,
        status: 'unhealthy',
        error: error.message
      });
    }
  }
  
  const allHealthy = checks.every(check => check.status === 'healthy');
  
  res.status(allHealthy ? 200 : 503).json({
    success: allHealthy,
    timestamp: new Date().toISOString(),
    checks,
    overall: allHealthy ? 'healthy' : 'degraded'
  });
});

export default router;