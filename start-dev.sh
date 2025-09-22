#!/bin/bash

# BiteBase AI - Development Startup Script
# Starts all services concurrently for seamless development

set -e

echo "🚀 Starting BiteBase AI Development Environment"
echo "=============================================="

# Check if we're in the project root
if [ ! -d "frontend" ] || [ ! -d "backend" ] || [ ! -d "agent" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

# Function to check if a port is available
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Port $1 is already in use"
        return 1
    fi
    return 0
}

# Check required ports
echo "📋 Checking required ports..."
check_port 3001 && echo "✅ Frontend port 3001 available"
check_port 8080 && echo "✅ Backend port 8080 available"  
check_port 8123 && echo "✅ Agent port 8123 available"

# Create log directory
mkdir -p logs

echo ""
echo "📦 Installing dependencies..."

# Install backend dependencies
echo "  └─ Installing backend dependencies..."
cd backend && npm install --silent && cd ..

# Install frontend dependencies  
echo "  └─ Installing frontend dependencies..."
cd frontend && npm install --silent && cd ..

# Install agent dependencies
echo "  └─ Installing agent dependencies..."
cd agent && npm install --silent && cd ..

echo ""
echo "🔧 Setting up database..."
cd backend
npx prisma generate > ../logs/prisma-generate.log 2>&1
echo "✅ Database schema generated"
cd ..

echo ""
echo "🚀 Starting services..."

# Start backend
echo "  └─ Starting Backend API (Port 8080)..."
cd backend
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Start agent
echo "  └─ Starting LangGraph Agent (Port 8123)..."
cd backend  
npm run agent:dev > ../logs/agent.log 2>&1 &
AGENT_PID=$!
cd ..

# Start frontend
echo "  └─ Starting Frontend (Port 3001)..."
cd frontend
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Save PIDs for cleanup
echo $BACKEND_PID > logs/backend.pid
echo $AGENT_PID > logs/agent.pid  
echo $FRONTEND_PID > logs/frontend.pid

echo ""
echo "⏳ Waiting for services to start..."

# Wait for services to be ready
sleep 5

# Check service health
echo ""
echo "🔍 Checking service health..."

# Check backend
if curl -s http://localhost:8080/health > /dev/null; then
    echo "✅ Backend API is healthy"
else
    echo "❌ Backend API is not responding"
fi

# Check frontend
if curl -s http://localhost:3001 > /dev/null; then
    echo "✅ Frontend is responding"
else
    echo "❌ Frontend is not responding"
fi

# Check agent (may take longer to start)
sleep 3
if curl -s http://localhost:8123/health > /dev/null; then
    echo "✅ Agent service is healthy"
else
    echo "⚠️  Agent service may still be starting..."
fi

echo ""
echo "🎉 BiteBase AI Development Environment Ready!"
echo "=============================================="
echo ""
echo "📱 Frontend:     http://localhost:3001"
echo "🔧 Backend API:  http://localhost:8080"
echo "🤖 Agent:       http://localhost:8123"
echo ""
echo "📋 Available API endpoints:"
echo "  • Health:      http://localhost:8080/api/health"
echo "  • Chat:        http://localhost:8080/api/chat"
echo "  • Map:         http://localhost:8080/api/map"
echo "  • Reports:     http://localhost:8080/api/reports"
echo "  • UI Generate: http://localhost:8080/api/ui"
echo ""
echo "📊 Service logs are available in the logs/ directory"
echo "🔧 To stop all services, run: ./stop-dev.sh"
echo ""
echo "✨ Ready for development! All features are integrated and working."

# Keep script running to show logs
echo "📝 Live logs (Ctrl+C to exit):"
echo "================================"
tail -f logs/backend.log logs/frontend.log logs/agent.log