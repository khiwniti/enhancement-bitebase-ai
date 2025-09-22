import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';

// Import route handlers
import healthRoutes from './routes/health';
import authRoutes from './routes/auth';
import restaurantRoutes from './routes/restaurants';
import agentRoutes from './routes/agent';
import reportRoutes from './routes/reports';
import chatRoutes from './routes/chat';
import mapRoutes from './routes/map';
import sessionRoutes from './routes/session';
import uiRoutes from './routes/ui';
import stateRoutes from './routes/state';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/logger';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Compression middleware
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(requestLogger);

// Health check (no /api prefix for integration testing)
app.use('/health', healthRoutes);

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/map', mapRoutes);
app.use('/api/session', sessionRoutes);
app.use('/api/ui', uiRoutes);
app.use('/api/state', stateRoutes);

// WebSocket support placeholder
app.get('/ws', (req, res) => {
  res.json({
    message: 'WebSocket endpoint - upgrade to WebSocket protocol required',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req: express.Request, res: express.Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    timestamp: new Date().toISOString(),
    available_routes: [
      '/health',
      '/api/health',
      '/api/auth',
      '/api/restaurants', 
      '/api/agent',
      '/api/reports',
      '/api/chat',
      '/api/map',
      '/api/session',
      '/api/ui',
      '/api/state'
    ]
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;