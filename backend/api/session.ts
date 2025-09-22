import { VercelRequest, VercelResponse } from '@vercel/node';
import sessionRoutes from '../routes/session';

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

      const path = req.url?.replace('/api/session', '') || '/';
      
      if (path === '/create') {
        // Create session
        expressReq.url = '/create';
        sessionRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Session create route not found' });
          resolve(null);
        });
      } else if (path.match(/^\/[^\/]+$/)) {
        // Get session (session_id)
        const sessionId = path.replace('/', '');
        expressReq.params = { session_id: sessionId };
        expressReq.url = `/${sessionId}`;
        sessionRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Session get route not found' });
          resolve(null);
        });
      } else if (path.match(/^\/[^\/]+\/state$/)) {
        // Update session state
        const sessionId = path.replace('/state', '').replace('/', '');
        expressReq.params = { session_id: sessionId };
        expressReq.url = `/${sessionId}/state`;
        sessionRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Session state route not found' });
          resolve(null);
        });
      } else {
        res.status(404).json({ error: 'Session route not found' });
        resolve(null);
      }
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
      reject(error);
    }
  });
}