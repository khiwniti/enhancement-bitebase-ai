# BiteBase AI - Unified Deployment Guide

This project uses a unified deployment strategy with separate Vercel projects for optimal performance and scalability.

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐
│    Frontend     │────│     Backend     │
│   (Next.js)     │    │  (Express.js)   │
│                 │    │                 │
│  ┌───────────┐  │    │  ┌───────────┐  │
│  │    UI     │  │    │  │    API    │  │
│  │   Chat    │◄─┼────┼─►│   Agent   │  │
│  │   Maps    │  │    │  │  Routes   │  │
│  └───────────┘  │    │  └───────────┘  │
│                 │    │                 │
│                 │    │  ┌───────────┐  │
│                 │    │  │ LangGraph │  │
│                 │    │  │   Agent   │  │
│                 │    │  │  System   │  │
│                 │    │  └───────────┘  │
└─────────────────┘    └─────────────────┘
```

## Deployment Strategy

### Two-Project Approach
1. **Frontend Project**: Handles UI, authentication, and static content
2. **Backend Project**: Handles API, agent system, and database operations

### Benefits
- **Independent Scaling**: Frontend and backend can scale independently
- **Optimized Performance**: Each service optimized for its specific workload
- **Easier Debugging**: Isolated deployments simplify troubleshooting
- **Cost Efficiency**: Pay only for resources each service actually uses

## Quick Deployment

### Automated Deployment
```bash
# Run the unified deployment script
./deploy.sh
```

### Manual Deployment

#### 1. Deploy Backend First
```bash
cd backend
npm install
npx prisma generate
npm run build
vercel --prod
```

#### 2. Deploy Frontend
```bash
cd frontend
npm install
npm run build
vercel --prod
```

## Environment Configuration

### Backend Environment Variables
Set these in Vercel dashboard for backend project:

```env
# Database
DATABASE_URL="your-postgresql-connection-string"

# Authentication
NEXTAUTH_SECRET="your-secret-key"
JWT_SECRET="your-jwt-secret"

# AI Services
OPENAI_API_KEY="your-openai-key"
ANTHROPIC_API_KEY="your-anthropic-key"

# Configuration
NODE_ENV="production"
FRONTEND_URL="https://your-frontend-domain.vercel.app"
```

### Frontend Environment Variables
Set these in Vercel dashboard for frontend project:

```env
# Application
NODE_ENV="production"
NEXT_PUBLIC_APP_ENV="production"

# Backend Connection
NEXT_PUBLIC_BACKEND_URL="https://your-backend-domain.vercel.app"

# External Services
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN="your-mapbox-token"

# Features
NEXT_PUBLIC_ENABLE_ANALYTICS="true"
NEXT_PUBLIC_ENABLE_REAL_DATA="true"
```

## API Routing

The frontend automatically routes agent requests to the backend:

```
Frontend Request: /api/agent/chat
↓ (Vercel Rewrite)
Backend Endpoint: https://backend-domain.vercel.app/api/agent/chat
```

## Testing Deployment

### Health Checks
```bash
# Test backend health
curl https://your-backend-domain.vercel.app/health

# Test agent endpoint
curl -X POST https://your-backend-domain.vercel.app/api/agent/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -d '{"message": "Hello"}'
```

### Frontend Testing
1. Visit your frontend URL
2. Navigate to `/chat`
3. Test agent interactions
4. Verify map functionality

## Monitoring & Debugging

### Vercel Logs
```bash
# Backend logs
vercel logs https://your-backend-domain.vercel.app

# Frontend logs
vercel logs https://your-frontend-domain.vercel.app
```

### Common Issues

#### Agent Connection Failed
- Check backend deployment status
- Verify CORS configuration
- Confirm environment variables are set

#### Map Not Loading
- Verify MAPBOX_ACCESS_TOKEN is set
- Check browser console for errors
- Confirm token permissions

#### Database Connection Issues
- Verify DATABASE_URL format
- Check Neon database status
- Confirm SSL requirements

## Production Checklist

- [ ] Backend deployed successfully
- [ ] Frontend deployed successfully
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Agent system responding
- [ ] Map functionality working
- [ ] Authentication flow tested
- [ ] Custom domains configured (optional)
- [ ] Monitoring setup
- [ ] Backup strategy in place

## Support

For deployment issues:
1. Check Vercel deployment logs
2. Review environment variable configuration
3. Test individual components
4. Check database connectivity
5. Verify API endpoints

## Version Information

- Frontend: Next.js 14.2.23
- Backend: Express.js with LangGraph
- Database: PostgreSQL (Neon)
- Deployment: Vercel Serverless
- Agent: Enhanced LangGraph System