#!/usr/bin/env node

/**
 * BiteBase AI Backend Server
 * Production-ready Express.js server with proper error handling
 */

import app from './api/app';
import { createServer } from 'http';
import { prisma } from './api/lib/db';

const PORT = parseInt(process.env.PORT || '3002', 10);
const HOST = process.env.HOST || '0.0.0.0';

// Create HTTP server
const server = createServer(app);

// Server startup
async function startServer() {
  try {
    // Test database connection
    console.log('🔗 Testing database connection...');
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connected successfully');

    // Start server
    server.listen(PORT, HOST, () => {
      console.log('🚀 BiteBase AI Backend Server started');
      console.log(`📍 Server running on http://${HOST}:${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🎯 API Base URL: http://${HOST}:${PORT}/api`);
      console.log(`📊 Health Check: http://${HOST}:${PORT}/api/health`);
      
      if (process.env.NODE_ENV === 'development') {
        console.log('\n📋 Available API Endpoints:');
        console.log('  • GET  /api/health - Health check');
        console.log('  • POST /api/auth/login - User login');
        console.log('  • POST /api/auth/register - User registration');
        console.log('  • GET  /api/restaurants/search - Search restaurants');
        console.log('  • POST /api/agent/chat - Chat with AI agent');
        console.log('  • GET  /api/reports - Get user reports');
        console.log('  • POST /api/reports - Create new report');
      }
    });

    // Handle server errors
    server.on('error', (error: any) => {
      if (error.syscall !== 'listen') {
        throw error;
      }

      const bind = typeof PORT === 'string' ? 'Pipe ' + PORT : 'Port ' + PORT;

      switch (error.code) {
        case 'EACCES':
          console.error(`❌ ${bind} requires elevated privileges`);
          process.exit(1);
          break;
        case 'EADDRINUSE':
          console.error(`❌ ${bind} is already in use`);
          process.exit(1);
          break;
        default:
          throw error;
      }
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully...');
  await prisma.$disconnect();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('\n🛑 SIGINT received, shutting down gracefully...');
  await prisma.$disconnect();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
startServer();