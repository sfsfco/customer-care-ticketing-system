# Customer Care Ticketing System

A full-stack customer care ticketing system that allows operators to manage and respond to customer messages. Built with **Angular** frontend and **Fastify** backend.

## Features

- **Ticket Management** - View, filter, and manage customer support tickets
- **Real-time Messaging** - Reply to customers within ticket conversations
- **Bulk Send** - Send the same message to multiple unresolved tickets simultaneously
- **Job History** - Track bulk send job progress and history
- **API Documentation** - Interactive Swagger UI for API exploration

## Tech Stack

### Backend
- **Runtime:** Node.js 22
- **Framework:** Fastify 5
- **Database:** PostgreSQL
- **Language:** TypeScript
- **ORM:** PgTyped (type-safe SQL)
- **API Docs:** Swagger/OpenAPI 3.0

### Frontend
- **Framework:** Angular 16
- **UI Library:** Angular Material
- **Testing:** Playwright (E2E), Karma/Jasmine (Unit)
- **Language:** TypeScript

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── api/           # Routes and plugins
│   │   ├── lib/           # Utilities and config
│   │   ├── queries/       # SQL queries (PgTyped)
│   │   ├── seed/          # Database seeding
│   │   └── workers/       # Background job processing
│   └── migrations/        # Database migrations
│
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── api/       # Backend API services
│   │       ├── ticket/    # Ticket detail components
│   │       ├── tickets-list/
│   │       ├── bulk-send-modal/
│   │       ├── bulk-send-history/
│   │       └── home/
│   └── e2e/               # Playwright tests
```

## Quick Start

### Prerequisites
- Node.js 22+
- Docker & Docker Compose

### Backend

```bash
cd backend

# Start database, run migrations, and launch API
docker compose up api

# Seed the database (in another terminal)
docker compose up seed
```

The API will be available at `http://localhost:8000`

**Swagger Documentation:** `http://localhost:8000/documentation`

### Frontend

```bash
cd frontend
npm install
npm start
```

The app will be available at `http://localhost:4200`

## Development

### Backend Development (without Docker)

```bash
cd backend
npm ci
docker compose up -d db     # Start only the database
npm run migrate:up           # Run migrations
npm run seed                 # Seed data
npm start                    # Start API server
```

### Frontend Development

```bash
cd frontend
npm install
npm start    # Development server with hot reload
npm test     # Unit tests
npm run e2e  # E2E tests with Playwright
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/tickets` | List all tickets |
| GET | `/api/v1/tickets/:id` | Get ticket with messages |
| POST | `/api/v1/tickets/:id/messages` | Send a message |
| POST | `/api/v1/bulk-send-jobs` | Create bulk send job |
| GET | `/api/v1/bulk-send-jobs` | List bulk send jobs |
| GET | `/api/v1/bulk-send-jobs/:id` | Get job details |

## Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PGUSER=api
PGPASSWORD=apiPassword
PGDATABASE=api
PGHOST=localhost
```

## License

UNLICENSED
