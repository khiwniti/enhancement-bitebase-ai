#!/bin/bash

# BiteBase AI - Vercel Deployment Script
# Deploys both frontend and backend to separate Vercel projects

set -e

echo "🚀 BiteBase AI - Vercel Deployment"
echo "=================================="

# Check if we're in the project root
if [ ! -d "frontend" ] || [ ! -d "backend" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Error: Vercel CLI is not installed"
    echo "📥 Install it with: npm i -g vercel"
    exit 1
fi

# Environment selection
echo "🔧 Select deployment environment:"
echo "1) Production"
echo "2) Staging/Preview"
read -p "Enter choice (1-2): " ENV_CHOICE

if [ "$ENV_CHOICE" = "1" ]; then
    DEPLOY_FLAG="--prod"
    ENV_NAME="production"
elif [ "$ENV_CHOICE" = "2" ]; then
    DEPLOY_FLAG=""
    ENV_NAME="staging"
else
    echo "❌ Invalid choice. Exiting."
    exit 1
fi

echo ""
echo "🎯 Deploying to $ENV_NAME environment..."

# Deploy Backend First
echo ""
echo "📡 Deploying Backend API..."
echo "=========================="
cd backend

# Ensure dependencies are installed
echo "📦 Installing backend dependencies..."
npm install

# Run build
echo "🔨 Building backend..."
npm run vercel-build

# Deploy to Vercel
echo "🚀 Deploying backend to Vercel..."
if [ "$ENV_NAME" = "production" ]; then
    vercel $DEPLOY_FLAG --confirm
else
    vercel $DEPLOY_FLAG
fi

# Get backend URL
BACKEND_URL=$(vercel --scope=$VERCEL_ORG_ID ls bitebase-ai-backend | grep "bitebase-ai-backend" | head -1 | awk '{print $2}')
echo "✅ Backend deployed to: https://$BACKEND_URL"

cd ..

# Deploy Frontend
echo ""
echo "🌐 Deploying Frontend..."
echo "======================="
cd frontend

# Ensure dependencies are installed
echo "📦 Installing frontend dependencies..."
npm install

# Update environment with backend URL
echo "🔧 Configuring frontend with backend URL..."
if [ -f ".env.local" ]; then
    # Update existing env file
    sed -i.bak "s|NEXT_PUBLIC_BACKEND_URL=.*|NEXT_PUBLIC_BACKEND_URL=https://$BACKEND_URL|" .env.local
else
    # Create env file from example
    cp .env.example .env.local
    sed -i.bak "s|NEXT_PUBLIC_BACKEND_URL=.*|NEXT_PUBLIC_BACKEND_URL=https://$BACKEND_URL|" .env.local
fi

# Run build
echo "🔨 Building frontend..."
npm run build

# Deploy to Vercel
echo "🚀 Deploying frontend to Vercel..."
if [ "$ENV_NAME" = "production" ]; then
    vercel $DEPLOY_FLAG --confirm
else
    vercel $DEPLOY_FLAG
fi

# Get frontend URL
FRONTEND_URL=$(vercel --scope=$VERCEL_ORG_ID ls bitebase-ai-frontend | grep "bitebase-ai-frontend" | head -1 | awk '{print $2}')
echo "✅ Frontend deployed to: https://$FRONTEND_URL"

cd ..

# Update backend CORS settings
echo ""
echo "🔧 Updating backend CORS configuration..."
cd backend

# Note: In production, you would update Vercel environment variables here
echo "⚠️  Remember to update the following Vercel environment variables for the backend:"
echo "   - FRONTEND_URL: https://$FRONTEND_URL"
echo "   - Update CORS settings to allow the frontend domain"

cd ..

echo ""
echo "🎉 Deployment Complete!"
echo "======================"
echo ""
echo "📱 Frontend:  https://$FRONTEND_URL"
echo "🔧 Backend:   https://$BACKEND_URL"
echo ""
echo "🔍 Next Steps:"
echo "1. Update Vercel environment variables for both projects"
echo "2. Test the integration between frontend and backend"
echo "3. Set up custom domains if needed"
echo "4. Configure monitoring and analytics"
echo ""
echo "📋 Environment Variables to Set:"
echo ""
echo "Backend (bitebase-ai-backend):"
echo "- DATABASE_URL"
echo "- OPENAI_API_KEY"
echo "- ANTHROPIC_API_KEY"
echo "- GOOGLE_API_KEY"
echo "- MAPBOX_ACCESS_TOKEN"
echo "- FRONTEND_URL: https://$FRONTEND_URL"
echo "- JWT_SECRET"
echo "- NEXTAUTH_SECRET"
echo ""
echo "Frontend (bitebase-ai-frontend):"
echo "- NEXT_PUBLIC_BACKEND_URL: https://$BACKEND_URL"
echo "- NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN"
echo "- NEXT_PUBLIC_GOOGLE_ANALYTICS_ID"
echo ""
echo "✨ Your BiteBase AI application is now live!"