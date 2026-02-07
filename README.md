# GoalTracker

A goal tracking app with wish list management, savings tracking, and todo planning.

## Tech Stack

- **Mobile**: React Native (Expo) - iOS & Android
- **Backend**: Go (Chi router, sqlx)
- **Database**: PostgreSQL
- **Cache**: Redis (Upstash)
- **Deployment**: AWS ECS Fargate (Docker)

## Features

- **Wish List**: Create and manage wish items with name, price, image, and priority levels
- **Savings Tracking**: Log savings toward specific wish items, track progress with visual progress bars
- **Price Updates**: Update item prices and automatically recalculate goal progress
- **Todo Planner**: Create tasks with categories, due dates, and completion tracking
- **Progress Dashboard**: View overall savings and todo completion statistics

## Project Structure

```
├── backend/                 # Go REST API
│   ├── cmd/server/          # Entry point
│   ├── internal/
│   │   ├── config/          # Environment config
│   │   ├── model/           # Data models
│   │   ├── store/           # PostgreSQL data access
│   │   ├── handler/         # HTTP handlers
│   │   ├── cache/           # Redis client
│   │   ├── middleware/      # CORS, logging
│   │   └── router/          # Route definitions
│   └── database/migrations/ # SQL migrations
├── mobile/                  # Expo React Native app
│   ├── app/                 # Screens (Expo Router)
│   ├── components/          # Reusable UI components
│   ├── hooks/               # TanStack Query hooks
│   ├── services/            # API client layer
│   └── types/               # TypeScript interfaces
├── deploy/aws/              # ECS task definition, buildspec
├── docker-compose.yml       # Local dev environment
└── Makefile                 # Dev commands
```

## Getting Started

### Prerequisites

- Go 1.23+
- Node.js 20+
- Docker & Docker Compose
- Expo CLI (`npm install -g expo-cli`)

### Backend

```bash
# Start PostgreSQL and Redis
make dev-up

# Run the API server
make dev-backend
```

The API runs at `http://localhost:8080`. Health check: `GET /health`.

### Mobile App

```bash
cd mobile
npm install
npx expo start
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/wish-items` | List wish items |
| POST | `/api/v1/wish-items` | Create wish item |
| GET | `/api/v1/wish-items/:id` | Get wish item |
| PUT | `/api/v1/wish-items/:id` | Update wish item |
| DELETE | `/api/v1/wish-items/:id` | Delete wish item |
| GET | `/api/v1/wish-items/:id/savings` | List savings for item |
| POST | `/api/v1/wish-items/:id/savings` | Add saving entry |
| DELETE | `/api/v1/savings/:id` | Delete saving |
| GET | `/api/v1/todos` | List todos |
| POST | `/api/v1/todos` | Create todo |
| GET | `/api/v1/todos/:id` | Get todo |
| PUT | `/api/v1/todos/:id` | Update todo |
| PATCH | `/api/v1/todos/:id/toggle` | Toggle todo completion |
| DELETE | `/api/v1/todos/:id` | Delete todo |
| GET | `/api/v1/todos/progress` | Get completion stats |

### Environment Variables

Copy `.env.example` files in `backend/` and `mobile/` and configure:

- `DATABASE_URL` - PostgreSQL connection string
- `UPSTASH_REDIS_URL` - Redis/Upstash connection URL
- `EXPO_PUBLIC_API_URL` - Backend API URL for mobile app
