# Academic Intelligence

Academic Intelligence is a full-stack learning and teacher assessment platform built with React, Vite, Node.js, Express, and Supabase PostgreSQL.

## Project structure

- `learnwise-ai-frontend/` - React + Vite student and teacher interface.
- `LearnWise AI backend/` - Express API, authentication, diagnostics, mastery tracking, and SQL schema.

## Prerequisites

- Node.js 20 or newer
- A Supabase PostgreSQL database

## Frontend setup

```powershell
cd "learnwise-ai-frontend"
npm install
npm run dev
```

Create `learnwise-ai-frontend/.env.local` with:

```text
VITE_API_URL=http://localhost:5000/api
```

Do not place secrets in `VITE_*` variables.

## Backend setup

```powershell
cd "LearnWise AI backend"
npm install
Copy-Item .env.example .env
```

Configure `.env` with a PostgreSQL connection string and a strong JWT secret, then run the schema in Supabase SQL Editor:

- `sql/schema.sql`
- `sql/migrations/20261229_p0_assessment.sql` for an existing database

Then start the backend:

```powershell
npm run seed
npm run dev
```

The API health endpoint is `http://localhost:5000/api/health`.

## Included features

- Student and teacher interfaces
- JWT authentication
- Diagnostic assessment flow
- Competency and mastery tracking
- Practice assignments and misconception summaries
- AI tutor demo interface
- Lab, lesson-plan, and teacher workflow prototypes

## Security and content status

This repository is a development prototype. Review authentication, authorization, tenant isolation, audit logging, validation, database security, and assessment content before using it with real learner data. Only use fictional demo data until those controls are in place.
