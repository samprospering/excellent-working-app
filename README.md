# prosPer (Monorepo)

Monorepo using pnpm workspaces with React (Vite) frontend and Express + Prisma backend.

- Frontend: Vite + React + TypeScript + Tailwind + PWA plugin
- Backend: Node.js + Express + Prisma (PostgreSQL) + JWT Auth
- Tooling: ESLint, Prettier, Husky, Commitlint, Docker, GitHub Actions CI

## Structure

/packages
/backend
/frontend

## Quickstart

- Copy `.env.example` to `.env` and adjust values
- Install deps: `pnpm install`
- Start db: `docker compose up -d db`
- Migrate + seed: `pnpm --filter @era/backend db:migrate && pnpm --filter @era/backend db:seed`
- Run dev: `pnpm dev`

Frontend: http://localhost:5173
Backend: http://localhost:4000
