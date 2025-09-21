#!/bin/bash

# BiteBase AI Unifie# Check if yarn CLI is installed
if ! command -v yarn &> /dev/null; then
    print_error "Yarn is not installed. Please install it first:"
    echo "npm i -g yarn"
    exit 1
fi

# Check if vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    print_error "Vercel CLI is not installed. Please install it first:"
    echo "npm i -g vercel"
    exit 1
fioyment Script
# This script deploys both frontend and backend to Vercel

set -e

echo "🚀 Starting BiteBase AI Unified Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if vercel CLI is installed
if ! command -v yarn &> /dev/null; then
    print_error "Yarn is not installed. Please install it first:"
    echo "npm i -g yarn"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "package.json" ] || [ ! -d "frontend" ] || [ ! -d "backend" ]; then
    print_error "Please run this script from the bitebase-ai root directory"
    exit 1
fi

print_status "Checking project structure..."

# Deploy Backend First
print_status "Deploying Backend (API + Agent)..."
cd backend

# Install dependencies
print_status "Installing backend dependencies..."
yarn install

# Generate Prisma client
print_status "Generating Prisma client..."
npx prisma generate

# Build backend
print_status "Building backend..."
yarn build

# Deploy to Vercel
print_status "Deploying backend to Vercel..."
vercel --prod

# Get backend URL
BACKEND_URL=$(vercel --scope bitebase-ai ls | grep "bitebase-ai-backend" | awk '{print $2}' | head -n1)
if [ -z "$BACKEND_URL" ]; then
    BACKEND_URL="https://bitebase-ai-backend.vercel.app"
    print_warning "Could not detect backend URL, using default: $BACKEND_URL"
else
    print_success "Backend deployed to: $BACKEND_URL"
fi

cd ..

# Deploy Frontend
print_status "Deploying Frontend..."
cd frontend

# Install dependencies
print_status "Installing frontend dependencies..."
yarn install

# Build frontend
print_status "Building frontend..."
yarn build

# Deploy to Vercel
print_status "Deploying frontend to Vercel..."
vercel --prod

# Get frontend URL
FRONTEND_URL=$(vercel --scope bitebase-ai ls | grep "bitebase-intelligence" | awk '{print $2}' | head -n1)
if [ -z "$FRONTEND_URL" ]; then
    FRONTEND_URL="https://bitebase-intelligence.vercel.app"
    print_warning "Could not detect frontend URL, using default: $FRONTEND_URL"
else
    print_success "Frontend deployed to: $FRONTEND_URL"
fi

cd ..

# Summary
print_success "🎉 Deployment Complete!"
echo ""
echo "📋 Deployment Summary:"
echo "  Frontend: $FRONTEND_URL"
echo "  Backend:  $BACKEND_URL"
echo ""
echo "🔧 Next Steps:"
echo "  1. Update environment variables in Vercel dashboard"
echo "  2. Configure custom domains if needed"
echo "  3. Test agent integration: $FRONTEND_URL/chat"
echo "  4. Monitor logs: vercel logs [deployment-url]"
echo ""
print_status "Deployment script completed successfully!"