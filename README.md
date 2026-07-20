# PRAHARI-X: KSP Crime Intelligence Platform

Phase 1 delivers the core system architecture, local deployment setup, database schema, and authentication foundation for the Karnataka State Police intelligence platform.

## Project Structure

- `backend/` — Node.js + Express + TypeScript API.
- `frontend/` — React 19 + Vite + Tailwind UI prototype.
- `docs/` — architecture reference and ER diagram.
- `docker-compose.yml` — local Docker development stack.
- `.env.example` — environment variables for local deployment.

## Phase 1 Deliverables

1. System architecture and folder structure.
2. PostgreSQL + Prisma schema with pgvector support.
3. JWT authentication + RBAC module.
4. Docker Compose for PostgreSQL, MinIO, Neo4j, frontend, backend.
5. Local-first architecture without paid AI or cloud services.

## Getting Started

1. Copy `.env.example` to `.env`.
2. Run `docker compose up -d --build`.
3. Open the app at `http://localhost:5173` after the services finish starting.

## Verification

- Run `cd backend && npm test` to verify auth, registration, and protected API routes.
- The backend container now validates required env vars on startup and bootstraps the seeded admin account automatically.

## Trained Model

- The crime-risk model is trained from the public Chicago crimes dataset API as a stand-in for the missing local historical dataset.
- Run `cd backend && npm run train:crime-risk` to download the dataset and regenerate the model artifact.
- The live prediction endpoint is `POST /api/predictions/risk`.

## Local AI

- The assistant now connects to the `ollama` container through `OLLAMA_HOST` and `OLLAMA_MODEL`.
- If the model is missing, pull it with `docker compose exec ollama ollama pull phi3:mini`.
- The AI status endpoint is `GET /api/ai/status`.

## Default Login

The backend bootstrap creates a seeded admin account for local testing:

- Username: `admin`
- Password: `Admin@1234`

If the database is empty, the backend container will apply the Prisma schema and recreate the seed auth data on startup.

## Local Services

- PostgreSQL
- Neo4j Community Edition
- MinIO object storage
- Express backend API
- React frontend client

## Next Approval

After review of Phase 1, I will continue with Phase 2 implementation modules.
