# PRAHARI-X System Architecture

## Phase 1 Architecture Overview

The platform is designed as a modular local-first prototype with separate frontend and backend services.

- `frontend/` — React + Vite client using Tailwind CSS and modern government dashboard styling.
- `backend/` — Express API with TypeScript, JWT authentication, RBAC, Prisma database access, and security middleware.
- `postgres` — PostgreSQL database with `pgvector` support for future semantic search and entity resolution.
- `neo4j` — Graph database for criminal network, hidden link, and association modeling.
- `minio` — S3-compatible local object storage for evidence and report files.

## High-level architecture

1. User logs in through the React frontend.
2. Frontend calls Express API for authentication and dashboard data.
3. Express API validates requests and checks RBAC permissions.
4. Prisma maps backend models to PostgreSQL.
5. Neo4j stores relationship graphs for later criminal network analysis.
6. MinIO stores binary artifacts and PDF exports.

## Folder Structure

- `backend/`
  - `src/` — Express application logic.
  - `src/routes/` — API route definitions.
  - `src/controllers/` — business logic handlers.
  - `src/middleware/` — JWT and RBAC guards.
  - `src/prisma/` — Prisma client initialization.
  - `prisma/` — database schema.

- `frontend/`
  - `src/` — React app and pages.
  - `src/pages/` — route pages such as login and dashboard.
  - `src/components/` — reusable UI components.
  - `src/store/` — Zustand state management.
  - `src/styles/` — Tailwind and app styles.

- `docs/` — architecture and ER documentation.
- `docker-compose.yml` — local deployment stack.

## Security Foundations

- JWT-based authentication with strong signing secret.
- Role-based access control for officer roles and admin operations.
- Express middleware for secure headers and rate limiting.
- Prisma schema enforces relational integrity and audit logging.
