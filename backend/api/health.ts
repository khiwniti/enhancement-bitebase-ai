import { VercelRequest, VercelResponse } from '@vercel/node';
import healthRoutes from '../routes/health';

export default function handler(req: VercelRequest, res: VercelResponse) {
  return new Promise((resolve, reject) => {
    // Mock Express request/response for Vercel compatibility
    const expressReq = {
      ...req,
      params: {},
      query: req.query || {},
      body: req.body || {},
      method: req.method,
      url: req.url
    };

    const expressRes = {
      json: (data: any) => {
        res.json(data);
        resolve(data);
      },
      status: (code: number) => {
        res.status(code);
        return expressRes;
      },
      send: (data: any) => {
        res.send(data);
        resolve(data);
      }
    };

    try {
      // Route to appropriate handler based on path
      const path = req.url?.replace('/api/health', '') || '/';
      
      if (path === '/' || path === '') {
        // Health check
        healthRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Route not found' });
          resolve(null);
        });
      } else if (path === '/status') {
        // Status check
        expressReq.url = '/status';
        healthRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Route not found' });
          resolve(null);
        });
      } else if (path === '/deep') {
        // Deep health check
        expressReq.url = '/deep';
        healthRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Route not found' });
          resolve(null);
        });
      } else {
        res.status(404).json({ error: 'Health route not found' });
        resolve(null);
      }
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
      reject(error);
    }
  });
}