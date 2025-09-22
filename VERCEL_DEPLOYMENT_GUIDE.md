# 🚀 Vercel Deployment Guide for BiteBase AI

## Overview

This guide walks you through deploying your BiteBase AI application to Vercel using **separate deployments** for frontend and backend. This approach provides better scalability, independent deployments, and easier management.

## 🏗️ Architecture

```
┌─────────────────────┐    ┌─────────────────────┐
│   Frontend Vercel   │    │   Backend Vercel    │
│   (Next.js App)     │◄──►│   (Serverless API)  │
│                     │    │                     │
│ Domain: your-app    │    │ Domain: your-api    │
│ .vercel.app         │    │ .vercel.app         │
└─────────────────────┘    └─────────────────────┘
```

## 📋 Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **Vercel CLI**: Install globally
   ```bash
   npm i -g vercel
   vercel login
   ```
3. **Database**: Set up a production database (Neon, PlanetScale, or Supabase recommended)
4. **API Keys**: Gather all required API keys (OpenAI, Anthropic, Mapbox, etc.)

## 🔧 Step-by-Step Deployment

### Step 1: Deploy Backend First

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables in Vercel**:
   ```bash
   vercel env add DATABASE_URL
   vercel env add OPENAI_API_KEY
   vercel env add ANTHROPIC_API_KEY
   vercel env add GOOGLE_API_KEY
   vercel env add MAPBOX_ACCESS_TOKEN
   vercel env add JWT_SECRET
   vercel env add NEXTAUTH_SECRET
   vercel env add NODE_ENV
   ```

4. **Deploy backend**:
   ```bash
   # For staging/preview
   vercel

   # For production
   vercel --prod
   ```

5. **Note the backend URL** (e.g., `https://bitebase-ai-backend-xxx.vercel.app`)

### Step 2: Deploy Frontend

1. **Navigate to frontend directory**:
   ```bash
   cd ../frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables in Vercel**:
   ```bash
   vercel env add NEXT_PUBLIC_BACKEND_URL
   vercel env add NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN
   vercel env add NEXT_PUBLIC_GOOGLE_ANALYTICS_ID
   vercel env add NEXTAUTH_SECRET
   vercel env add NEXTAUTH_URL
   ```

4. **Deploy frontend**:
   ```bash
   # For staging/preview
   vercel

   # For production
   vercel --prod
   ```

5. **Note the frontend URL** (e.g., `https://bitebase-ai-frontend-xxx.vercel.app`)

### Step 3: Update CORS Configuration

1. **Update backend environment variables**:
   ```bash
   cd ../backend
   vercel env add FRONTEND_URL production
   # Enter your frontend URL: https://your-frontend-domain.vercel.app
   ```

2. **Redeploy backend to apply CORS changes**:
   ```bash
   vercel --prod
   ```

## 🌐 Environment Variables Reference

### Backend Variables (Required)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Production database connection | `postgresql://user:pass@host/db` |
| `OPENAI_API_KEY` | OpenAI API key for AI features | `sk-...` |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude | `ant_...` |
| `GOOGLE_API_KEY` | Google API key for Places | `AIza...` |
| `MAPBOX_ACCESS_TOKEN` | Mapbox token for maps | `pk.ey...` |
| `JWT_SECRET` | JWT signing secret | Random 32+ character string |
| `NEXTAUTH_SECRET` | NextAuth signing secret | Random 32+ character string |
| `FRONTEND_URL` | Frontend domain for CORS | `https://your-app.vercel.app` |
| `NODE_ENV` | Environment | `production` |

### Frontend Variables (Required)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_BACKEND_URL` | Backend API URL | `https://your-api.vercel.app` |
| `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` | Mapbox token (public) | `pk.ey...` |
| `NEXTAUTH_URL` | Frontend URL for auth | `https://your-app.vercel.app` |
| `NEXTAUTH_SECRET` | NextAuth secret (same as backend) | Random 32+ character string |

### Optional Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | Google Analytics tracking | `G-XXXXXXXXXX` |
| `NEXT_PUBLIC_SENTRY_DSN` | Error tracking with Sentry | `https://...@sentry.io/...` |

## 🗄️ Database Setup

### Option 1: Neon (Recommended)

1. Go to [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string
4. Add to Vercel: `vercel env add DATABASE_URL`

### Option 2: PlanetScale

1. Go to [planetscale.com](https://planetscale.com)
2. Create a new database
3. Create a production branch
4. Get connection string
5. Add to Vercel: `vercel env add DATABASE_URL`

### Option 3: Supabase

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings > Database
4. Copy PostgreSQL connection string
5. Add to Vercel: `vercel env add DATABASE_URL`

## 🎯 Custom Domains (Optional)

### Backend Domain
```bash
cd backend
vercel domains add api.yourdomain.com
```

### Frontend Domain
```bash
cd frontend
vercel domains add yourdomain.com
vercel domains add www.yourdomain.com
```

## 🔍 Testing Your Deployment

### 1. Health Check
```bash
curl https://your-backend-domain.vercel.app/health
```

### 2. API Test
```bash
curl -X POST https://your-backend-domain.vercel.app/api/session/create \
  -H "Content-Type: application/json" \
  -d '{"user_id": "test"}'
```

### 3. Frontend Test
Visit `https://your-frontend-domain.vercel.app` and test:
- Page loads correctly
- Chat interface works
- Map displays
- Brand styling is applied

## 📊 Monitoring & Analytics

### 1. Vercel Analytics
- Enable in your Vercel dashboard
- Provides performance metrics
- Real user monitoring

### 2. Error Tracking
```bash
# Add Sentry for error tracking
vercel env add NEXT_PUBLIC_SENTRY_DSN
```

### 3. Custom Monitoring
- Set up uptime monitoring (UptimeRobot, Pingdom)
- Configure alerts for API failures
- Monitor database performance

## 🚀 Automated Deployments

### GitHub Integration

1. **Connect repositories** to Vercel in the dashboard
2. **Configure automatic deployments**:
   - Production deploys from `main` branch
   - Preview deploys from feature branches

### Manual Deployment Script

Use the provided `deploy-vercel.sh` script:
```bash
./deploy-vercel.sh
```

## 🛠️ Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure `FRONTEND_URL` is set in backend
   - Check Vercel headers configuration

2. **Database Connection Errors**
   - Verify `DATABASE_URL` format
   - Check database server status
   - Ensure SSL is enabled

3. **Environment Variables Not Loading**
   - Check variable names (exact match required)
   - Ensure they're set for correct environment
   - Redeploy after adding variables

4. **Build Failures**
   - Check build logs in Vercel dashboard
   - Verify all dependencies are installed
   - Ensure TypeScript types are correct

### Debug Commands

```bash
# Check deployment status
vercel ls

# View deployment logs
vercel logs [deployment-url]

# Test environment variables
vercel env ls

# Force redeploy
vercel --force
```

## 🔄 Update Workflow

### For Code Changes
1. Push to Git repository
2. Vercel auto-deploys (if connected)
3. Or manually: `vercel --prod`

### For Environment Variables
1. Update via Vercel CLI: `vercel env add VAR_NAME`
2. Or via Vercel dashboard
3. Redeploy affected service

## 📈 Performance Optimization

### Backend Optimizations
- ✅ Serverless functions auto-scale
- ✅ Edge network distribution
- ✅ Built-in caching headers
- ✅ Gzip compression enabled

### Frontend Optimizations
- ✅ Static site generation (SSG)
- ✅ Image optimization
- ✅ Font optimization
- ✅ Code splitting

## 🎉 Deployment Checklist

- [ ] Backend deployed and responding to health checks
- [ ] Frontend deployed and loading correctly
- [ ] Database connected and accessible
- [ ] All environment variables configured
- [ ] CORS configured correctly
- [ ] Custom domains set up (if needed)
- [ ] Monitoring and analytics enabled
- [ ] Error tracking configured
- [ ] Backup and recovery plan in place

## 📞 Support

If you encounter issues:

1. Check Vercel documentation
2. Review deployment logs
3. Test locally first
4. Verify environment variables
5. Check database connectivity

Your BiteBase AI application is now ready for production! 🚀