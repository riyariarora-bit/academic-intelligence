# Academic Intelligence — backend foundation

Node.js 20+, Express and Supabase PostgreSQL backend intended to sit beside the existing React + Vite frontend. This is a development foundation, not a production-ready system. The seeded question bank contains original demo questions; the diagnostic selects up to 40 active questions. These should be teacher-reviewed before a real classroom pilot. and must be reviewed by a qualified teacher before being described as reviewed assessment content.

## Setup
1. Install Node.js 20 or newer.
2. Create a Supabase project and copy its PostgreSQL connection string.
3. In Supabase SQL Editor, run `sql/schema.sql`.
4. Copy `.env.example` to `.env` and set `DATABASE_URL`, a long random `JWT_SECRET`, and `FRONTEND_URL=http://localhost:5173`.
5. In this folder run:
   ```bash
   npm install
   npm run seed
   npm run dev
   ```
6. Check `http://localhost:5000/api/health`.

PowerShell copy command: `Copy-Item .env.example .env`

## API routes
- `POST /api/auth/register` — create a student or teacher account (demo role selection; restrict teacher creation before any real deployment).
- `POST /api/auth/login` — returns a bearer token.
- `GET /api/competencies` — authenticated competency list.
- `GET /api/questions` — teacher-only question list (answer keys are not returned).
- `POST /api/diagnostics/start` — starts a diagnostic and returns up to 40 active questions.
- `POST /api/diagnostics/:attemptId/answer` — marks MCQ/numeric answer on server; numeric tolerance applied; under 3 seconds saved but excluded from mastery. Repeated answer submissions replace the prior response after applying the migration.
- `POST /api/diagnostics/:attemptId/finish` — closes the attempt and returns score plus competency summary.
- `POST /api/practice/start` — starts a three-question competency practice set.
- `GET /api/mastery` — current BKT estimate by competency.
- `GET /api/misconceptions` — aggregated misconception-tag counts.
- `POST /api/practice/assign` — teacher assigns up to 3 question IDs.
- `POST /api/lab/ohms-law` — server calculates resistance from voltage/current.
- `POST /api/lesson-plans` and `PATCH /api/lesson-plans/:id/approve` — deterministic lesson-plan draft and teacher approval.

Send `Authorization: Bearer <token>` for authenticated routes. Register at least one teacher and one student account for local testing. Never expose `DATABASE_URL`, `JWT_SECRET`, or model API keys in frontend code or GitHub.

## Database update for the P0 assessment flow
After applying the original schema to an existing database, run `sql/migrations/20261229_p0_assessment.sql` in the Supabase SQL Editor. It adds safe indexes and idempotent answer replacement support.

## Connect the Vite frontend
Create `frontend/.env` (or the root `.env` if the Vite app is at the repository root) containing `VITE_API_URL=http://localhost:5000/api`. In React, call `fetch(`${import.meta.env.VITE_API_URL}/...`)` and attach the token in the Authorization header. Do not put secrets in `VITE_*` variables.

## Current limitations / next implementation work
- This foundation does not yet implement institution/class isolation, CSV roster import, complete 38-learner teacher dashboard, audit history, full practice delivery/retest workflow, lab notebook/review UI, source-grounded LLM lesson planning, or comprehensive automated integration tests.
- The diagnostic now selects up to 40 active questions and supports server-side answer marking and final score summaries. It is not yet a balanced competency blueprint and the seeded question bank still needs a human content-review sign-off.
- Misconception aggregation is an early version; exact opportunity denominators, teacher confirmation and last-three resolution history still need completion before final demo sign-off.
- Add teacher review state and evidence provenance for every question before using them in the demo as reviewed questions.
- Add authorization, tenant isolation, password reset, audit logging, validation, backups and security review before real learner data. Use fictional demo data only.
- Run `npm test` for the included unit tests. Database/API integration still requires a configured Supabase database and manual end-to-end testing.
