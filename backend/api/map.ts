import { VercelRequest, VercelResponse } from '@vercel/node';
import mapRoutes from '../routes/map';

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

      const path = req.url?.replace('/api/map', '') || '/';
      
      if (path === '/locations') {
        // Get locations
        expressReq.url = '/locations';
        mapRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Map locations route not found' });
          resolve(null);
        });
      } else if (path === '/search') {
        // Search locations
        expressReq.url = '/search';
        mapRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Map search route not found' });
          resolve(null);
        });
      } else if (path.startsWith('/location/')) {
        // Get location details
        const locationId = path.replace('/location/', '');
        expressReq.params = { id: locationId };
        expressReq.url = `/location/${locationId}`;
        mapRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Map location details route not found' });
          resolve(null);
        });
      } else if (path === '/state') {
        // Update map state
        expressReq.url = '/state';
        mapRoutes.handle(expressReq as any, expressRes as any, () => {
          res.status(404).json({ error: 'Map state route not found' });
          resolve(null);
        });
      } else {
        res.status(404).json({ error: 'Map route not found' });
        resolve(null);
      }
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
      reject(error);
    }
  });
}