# Dayako API

NestJS (Fastify) + Drizzle + PostgreSQL modular monolith. Read `docs/` and the
Backend Engineering Standard (NestJS edition) before changing code.

## Run

    cp .env.example env/development/.env
    npm install
    npm run start:dev        # PGlite in memory by default

## Checks

    npm run check && npm run typecheck && npm test && npm run build

Health: GET /health/live, GET /health/ready. API: /api/v1.
