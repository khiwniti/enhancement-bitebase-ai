import { VercelRequest, VercelResponse } from '@vercel/node';
import stateRoutes from '../routes/state';

export default function handler(req: VercelRequest, res: VercelResponse) {
  return new Promise((resolve, reject) => {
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
      // Set CORS headers
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

      if (req.method === 'OPTIONS') {
        res.status(200).end();
        resolve(null);
        return;
      }

      const path = req.url?.replace('/api/state', '') || '/';
      
      if (path === '/test') {
        // Test state management
        expressReq.url = '/test';
        stateRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'State test route not found' });
          resolve(null);
        });
      } else if (path === '/global') {
        // Global state operations
        expressReq.url = '/global';
        stateRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Global state route not found' });
          resolve(null);
        });
      } else if (path.startsWith('/session/')) {
        // Session state operations
        const sessionId = path.replace('/session/', '');
        expressReq.params = { session_id: sessionId };
        expressReq.url = `/session/${sessionId}`;
        stateRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Session state route not found' });
          resolve(null);
        });
      } else if (path === '/sync') {
        // Synchronize component states
        expressReq.url = '/sync';
        stateRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'State sync route not found' });
          resolve(null);
        });
      } else {
        res.status(404).json({ error: 'State route not found' });
        resolve(null);
      }
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
      reject(error);
    }
  });
}