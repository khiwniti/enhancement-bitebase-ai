#!/bin/bash

# BiteBase AI Project Management Script
# Comprehensive development and deployment management

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_header() {
    echo -e "${PURPLE}========================================${NC}"
    echo -e "${PURPLE}🚀 BiteBase AI Project Manager${NC}"
    echo -e "${PURPLE}========================================${NC}"
}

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

print_action() {
    echo -e "${CYAN}[ACTION]${NC} $1"
}

# Function to show usage
show_usage() {
    print_header
    echo "Usage: ./manage.sh [command]"
    echo ""
    echo "Available commands:"
    echo "  setup       - Initial project setup (install all dependencies)"
    echo "  dev         - Start development environment (frontend + backend)"
    echo "  dev:studio  - Start development with LangGraph studio"
    echo "  build       - Build all projects"
    echo "  test        - Run all tests"
    echo "  lint        - Run linting on all projects"
    echo "  lint:fix    - Fix linting issues on all projects"
    echo "  clean       - Clean all build artifacts and node_modules"
    echo "  reset       - Clean and reinstall everything"
    echo "  deploy      - Deploy to production"
    echo "  health      - Check project health"
    echo "  help        - Show this help message"
    echo ""
}

# Function to check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    # Check Node version
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current version: $(node --version)"
        exit 1
    fi
    
    print_success "Prerequisites check passed"
}

# Function to setup the project
setup_project() {
    print_action "Setting up BiteBase AI project..."
    
    check_prerequisites
    
    print_status "Installing root dependencies..."
    npm install
    
    print_status "Installing frontend dependencies..."
    cd frontend && npm install && cd ..
    
    print_status "Installing backend dependencies..."
    cd backend && npm install && cd ..
    
    print_status "Installing agent dependencies..."
    cd backend/agent && npm install && cd ../..
    
    print_status "Generating Prisma client..."
    cd backend && npx prisma generate && cd ..
    
    print_success "Project setup completed successfully!"
}

# Function to start development
start_dev() {
    print_action "Starting development environment..."
    check_prerequisites
    npm run dev
}

# Function to start development with studio
start_dev_studio() {
    print_action "Starting development environment with LangGraph studio..."
    check_prerequisites
    npm run dev:studio
}

# Function to build all projects
build_all() {
    print_action "Building all projects..."
    check_prerequisites
    
    print_status "Building backend..."
    cd backend && npm run build && cd ..
    
    print_status "Building frontend..."
    cd frontend && npm run build && cd ..
    
    print_success "All projects built successfully!"
}

# Function to run all tests
test_all() {
    print_action "Running all tests..."
    check_prerequisites
    
    print_status "Running backend tests..."
    cd backend && npm test && cd ..
    
    print_status "Running frontend tests..."
    cd frontend && npm test && cd ..
    
    print_status "Running agent tests..."
    cd backend/agent && npm test && cd ../..
    
    print_success "All tests completed!"
}

# Function to run linting
lint_all() {
    print_action "Running linting on all projects..."
    
    print_status "Linting backend..."
    cd backend && npm run lint && cd ..
    
    print_status "Linting frontend..."
    cd frontend && npm run lint && cd ..
    
    print_status "Linting agent..."
    cd backend/agent && npm run lint && cd ../..
    
    print_success "Linting completed!"
}

# Function to fix linting issues
lint_fix_all() {
    print_action "Fixing linting issues on all projects..."
    
    print_status "Fixing backend linting..."
    cd backend && npm run lint:fix && cd ..
    
    print_status "Fixing frontend linting..."
    cd frontend && npm run lint:fix && cd ..
    
    print_status "Fixing agent linting..."
    cd backend/agent && npm run lint:fix && cd ../..
    
    print_success "Linting fixes applied!"
}

# Function to clean all projects
clean_all() {
    print_action "Cleaning all projects..."
    
    print_status "Cleaning frontend..."
    cd frontend && npm run clean 2>/dev/null || rm -rf .next node_modules && cd ..
    
    print_status "Cleaning backend..."
    cd backend && npm run clean 2>/dev/null || rm -rf dist node_modules && cd ..
    
    print_status "Cleaning agent..."
    cd backend/agent && npm run clean 2>/dev/null || rm -rf dist node_modules && cd ../..
    
    print_status "Cleaning root..."
    rm -rf node_modules
    
    print_success "All projects cleaned!"
}

# Function to reset everything
reset_all() {
    print_action "Resetting entire project..."
    clean_all
    setup_project
    print_success "Project reset completed!"
}

# Function to deploy
deploy_project() {
    print_action "Deploying to production..."
    
    if [ ! -f "./deploy.sh" ]; then
        print_error "Deployment script not found!"
        exit 1
    fi
    
    ./deploy.sh
}

# Function to check project health
check_health() {
    print_action "Checking project health..."
    
    print_status "Checking package.json files..."
    [ -f "package.json" ] && print_success "Root package.json exists" || print_error "Root package.json missing"
    [ -f "frontend/package.json" ] && print_success "Frontend package.json exists" || print_error "Frontend package.json missing"
    [ -f "backend/package.json" ] && print_success "Backend package.json exists" || print_error "Backend package.json missing"
    [ -f "backend/agent/package.json" ] && print_success "Agent package.json exists" || print_error "Agent package.json missing"
    
    print_status "Checking configuration files..."
    [ -f ".prettierrc" ] && print_success "Prettier config exists" || print_warning "Prettier config missing"
    [ -f "frontend/jest.config.js" ] && print_success "Frontend Jest config exists" || print_warning "Frontend Jest config missing"
    [ -f "backend/jest.config.js" ] && print_success "Backend Jest config exists" || print_warning "Backend Jest config missing"
    
    print_status "Checking environment files..."
    [ -f ".env" ] && print_success "Root .env exists" || print_warning "Root .env missing"
    [ -f "frontend/.env.local" ] && print_success "Frontend .env.local exists" || print_warning "Frontend .env.local missing"
    
    print_status "Checking deployment files..."
    [ -f "vercel.json" ] && print_success "Root vercel.json exists" || print_warning "Root vercel.json missing"
    [ -f "frontend/vercel.json" ] && print_success "Frontend vercel.json exists" || print_warning "Frontend vercel.json missing"
    [ -f "backend/vercel.json" ] && print_success "Backend vercel.json exists" || print_warning "Backend vercel.json missing"
    [ -f "deploy.sh" ] && print_success "Deploy script exists" || print_warning "Deploy script missing"
    
    print_success "Health check completed!"
}

# Main script logic
case "${1:-help}" in
    setup)
        setup_project
        ;;
    dev)
        start_dev
        ;;
    dev:studio)
        start_dev_studio
        ;;
    build)
        build_all
        ;;
    test)
        test_all
        ;;
    lint)
        lint_all
        ;;
    lint:fix)
        lint_fix_all
        ;;
    clean)
        clean_all
        ;;
    reset)
        reset_all
        ;;
    deploy)
        deploy_project
        ;;
    health)
        check_health
        ;;
    help|*)
        show_usage
        ;;
esac