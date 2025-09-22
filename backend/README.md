# BiteBase AI Backend

Backend API server for the BiteBase AI Restaurant Intelligence Platform. Built with Express.js, TypeScript, and Prisma ORM, deployed on Vercel.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (we use Neon)
- Environment variables configured

### Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your database URL and secrets
   ```

3. **Generate Prisma client:**
   ```bash
   npm run db:generate
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

The server will start at `http://localhost:3002`

## 📋 API Endpoints

### Health & Status
- `GET /api/health` - Server health check
- `GET /api/health/status` - Detailed server status

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration  
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update user profile
- `POST /api/auth/refresh` - Refresh JWT token

### Restaurants
- `GET /api/restaurants/search` - Search restaurants by location/filters
- `GET /api/restaurants/:id` - Get restaurant details
- `POST /api/restaurants/analyze` - Analyze restaurant data

### AI Agent
- `POST /api/agent/chat` - Chat with AI assistant
- `POST /api/agent/stream` - Streaming chat responses
- `GET /api/agent/capabilities` - Get agent capabilities

### Reports
- `GET /api/reports` - Get user reports
- `GET /api/reports/:id` - Get specific report
- `POST /api/reports` - Create new report
- `DELETE /api/reports/:id` - Delete report
- `GET /api/reports/templates/list` - Get report templates

## 🛠 Development

### Available Scripts

```bash
# Development
npm run dev              # Start with hot reload
npm run dev:vercel       # Start with Vercel dev environment

# Building
npm run build            # Build for production
npm run type-check       # TypeScript type checking

# Database
npm run db:generate      # Generate Prisma client
npm run db:migrate       # Run database migrations

# Linting
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues

# Production
npm run start            # Start production server
npm run start:prod       # Start with production environment
```

### Project Structure

```
backend/
├── api/                 # API source code
│   ├── routes/         # Route handlers
│   │   ├── auth.ts     # Authentication routes
│   │   ├── restaurants.ts # Restaurant routes
│   │   ├── agent.ts    # AI agent routes
│   │   ├── reports.ts  # Reports routes
│   │   └── health.ts   # Health check routes
│   ├── middleware/     # Express middleware
│   │   ├── auth.ts     # JWT authentication
│   │   ├── logger.ts   # Request logging
│   │   └── errorHandler.ts # Error handling
│   ├── lib/           # Utilities and configuration
│   │   └── db.ts      # Database connection
│   └── app.ts         # Express app configuration
├── server.ts          # Server startup script
├── vercel.json        # Vercel deployment config
├── .env.example       # Environment variables template
└── package.json       # Dependencies and scripts
```

## 🔐 Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```bash
Authorization: Bearer <your-jwt-token>
```

### Protected Routes

All routes except `/api/health` and authentication routes (`/api/auth/login`, `/api/auth/register`) require authentication.

## 🗃 Database

Using PostgreSQL with Prisma ORM. Database schema includes:

- **Users** - User accounts and authentication
- **Sessions** - NextAuth session management  
- **Accounts** - OAuth provider accounts
- **Reports** - Generated reports and analytics

### Database Commands

```bash
# Generate Prisma client after schema changes
npm run db:generate

# Push schema changes to database
npx prisma db push

# View data in Prisma Studio
npx prisma studio

# Reset database (development only)
npx prisma migrate reset
```

## 📊 Environment Variables

Required environment variables:

```env
# Database
DATABASE_URL="postgresql://..."

# Authentication
JWT_SECRET="your-jwt-secret"
NEXTAUTH_SECRET="your-nextauth-secret"  
NEXTAUTH_URL="http://localhost:3001"

# Server
PORT=3002
FRONTEND_URL="http://localhost:3001"
NODE_ENV="development"

# Optional API Keys
OPENAI_API_KEY=""
GOOGLE_PLACES_API_KEY=""
YELP_API_KEY=""
```

## 🚢 Deployment

### Vercel Deployment

1. **Configure environment variables in Vercel dashboard**
2. **Deploy:**
   ```bash
   vercel deploy
   ```

### Manual Deployment

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Start production server:**
   ```bash
   npm run start:prod
   ```

## 🔧 Configuration

### CORS Configuration

Configured to allow requests from:
- `http://localhost:3001` (development frontend)
- Production frontend URL (set via FRONTEND_URL)

### Rate Limiting

- 100 requests per 15 minutes per IP
- Applied to all `/api/*` routes

### Security

- Helmet.js for security headers
- CORS protection
- Request compression
- Body size limits (10MB)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode  
npm run test:watch

# Test specific endpoints
curl http://localhost:3002/api/health
```

## 📝 API Documentation

### Example Requests

#### Login
```bash
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.com", "password": "password123"}'
```

#### Search Restaurants
```bash
curl -X GET "http://localhost:3002/api/restaurants/search?location=New York&cuisine=Italian" \
  -H "Authorization: Bearer <token>"
```

#### Chat with AI Agent
```bash
curl -X POST http://localhost:3002/api/agent/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"message": "Find Italian restaurants in Manhattan"}'
```

## 🐛 Troubleshooting

### Common Issues

1. **Database connection errors**
   - Check DATABASE_URL format
   - Verify database is accessible
   - Run `npm run db:generate`

2. **Authentication failures**
   - Verify JWT_SECRET is set
   - Check token expiration
   - Ensure user exists in database

3. **CORS errors**
   - Check FRONTEND_URL matches your frontend
   - Verify origin in CORS configuration

4. **Build errors**
   - Run `npm run type-check`
   - Check for TypeScript errors
   - Verify all dependencies are installed

### Debug Mode

Set `NODE_ENV=development` for detailed error messages and request logging.

## 📄 License

MIT License - see LICENSE file for details.