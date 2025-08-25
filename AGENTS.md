# Repository Guidelines

## Project Structure & Module Organization
- `backend/`: Node.js API (Express) with SQLite storage (`config/database-sqlite.js`), routes, controllers, middleware, and `uploads/` for files.
- `frontend/`: React + Vite app (`src/` with `components/`, `pages/`, `utils/`, `hooks/`).
- `database/`: SQL scripts for a MySQL-based setup and documentation.
- `docs/`: Project documentation assets; `uploads/`: persisted media; `backend/data/contingencia.db`: SQLite DB (auto-created).

## Build, Test, and Development Commands
- Backend: `cd backend && npm install`
  - `npm run dev`: start API with nodemon on `http://localhost:3001`.
  - `npm start`: start API with Node.
- Frontend: `cd frontend && npm install`
  - `npm run dev`: start Vite dev server (default `http://localhost:5173`).
  - `npm run build`: production build to `frontend/dist/`.
  - `npm run preview`: serve built assets locally.
- Lint: `cd frontend && npm run lint` (ESLint rules applied to `*.{js,jsx}`).

## Coding Style & Naming Conventions
- Indentation: 2 spaces; prefer concise, readable functions.
- JavaScript: camelCase for variables/functions; PascalCase for React components (e.g., `PanelAdmin.jsx`).
- Files: React components `PascalCase.jsx`; utilities/hooks `camelCase.js` (e.g., `imageCompression.js`, `useAuth.js`).
- Quotes: Frontend uses double quotes; be consistent within a file.
- Linting: ESLint configured in `frontend/eslint.config.js` (includes React Hooks rules and `no-unused-vars`).

## Testing Guidelines
- Current status: no formal test suite is configured.
- Suggested layout if adding tests: `frontend/src/__tests__/` (Vitest/RTL), `backend/tests/` (Jest or supertest for routes).
- Aim for smoke tests of critical flows: form submit, file upload, admin panel filters, and API health (`/contingencia/api/health`).

## Commit & Pull Request Guidelines
- Commits: concise, imperative subject (e.g., “Implement export tools for admin”). Group related changes.
- Branches: `feature/<short-name>`, `fix/<short-name>`, `chore/<task>`.
- PRs: include summary, linked issues, testing steps, and screenshots/GIFs for UI changes. Note any schema or API changes.

## Security & Configuration Tips
- Backend env: copy `backend/.env.example` to `backend/.env`; never commit secrets.
- CORS: allowed origins are explicitly whitelisted in `backend/server.js`—update if ports change.
- Storage: uploaded files live under `uploads/`; ensure the directory exists and is writable in your environment.
- Database: SQLite is the default for the API; `database/` contains optional MySQL scripts and notes for migration.

