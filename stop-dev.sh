#!/bin/bash

# BiteBase AI - Stop Development Services Script

echo "🛑 Stopping BiteBase AI Development Services"
echo "============================================"

# Function to stop a process by PID file
stop_service() {
    local service=$1
    local pidfile="logs/${service}.pid"
    
    if [ -f "$pidfile" ]; then
        local pid=$(cat "$pidfile")
        if kill -0 "$pid" 2>/dev/null; then
            echo "  └─ Stopping $service (PID: $pid)..."
            kill "$pid"
            rm "$pidfile"
            echo "✅ $service stopped"
        else
            echo "⚠️  $service was not running"
            rm "$pidfile"
        fi
    else
        echo "⚠️  No PID file found for $service"
    fi
}

# Stop all services
echo "🔧 Stopping services..."
stop_service "backend"
stop_service "agent"
stop_service "frontend"

# Kill any remaining processes on our ports
echo ""
echo "🔍 Checking for remaining processes..."

# Check and kill processes on specific ports
for port in 3001 8080 8123; do
    local pid=$(lsof -ti:$port 2>/dev/null)
    if [ ! -z "$pid" ]; then
        echo "  └─ Killing process on port $port (PID: $pid)"
        kill -9 "$pid" 2>/dev/null || true
    fi
done

echo ""
echo "🧹 Cleaning up..."
rm -f logs/*.pid

echo ""
echo "✅ All BiteBase AI development services stopped"
echo "🔧 To restart, run: ./start-dev.sh"