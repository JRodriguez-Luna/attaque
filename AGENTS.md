# AGENTS.md

## Stack & layout
- Vite + React 19 + React Router 8 + Tailwind 4 SPA in `src/`; Express 5 + Postgres API in `server/server.ts`.
- `README.md` is the default Vite template, not project documentation.
- Run both processes for the full app: `npm run dev` serves the SPA on Vite's default port 5173; `npm run server` runs the API on port 3000 via `node --watch server/server.ts`.
- The server runs TypeScript directly with Node's native type stripping (no build step). Requires a Node version with TypeScript support.
- Client requests hardcode `http://localhost:3000/api` (no Vite proxy). Routes: `/sign-in`, `/sign-up`, `/` (Rides), `/stats`; authenticated pages render inside the `Nav` layout.

## Setup & database
- `TOKEN_SECRET` must be set in gitignored `.env`; server startup throws without it.
- Postgres URL is hardcoded as `postgresql://localhost:5432/ridelog` in `server/server.ts` and the `db:reset` script; there is no `DATABASE_URL` config.
- `npm run db:reset` is destructive: runs `server/database/schema.sql` (drops `users`/`rides`) then `seed.sql`. Seed login: `waddle` / `password123`.
- Units are miles, mph, feet, and watts; schema and app perform no unit conversion.

## Auth & API conventions
- JWT is stored in `localStorage` under `token` and sent as `Authorization: Bearer <token>`.
- `src/lib/api.ts` (`apiFetch`) is the centralized client. On a 401 response it clears the stored token and redirects to `/sign-in`.
- `authMiddleware` sets `req.user = { id, username }`. All `/api/rides` routes use it and scope DB queries by `user_id`; preserve that ownership check.
- Handlers validate input and throw `ClientError(status, message)`, wrapping in try/catch and calling `next(error)`. `errorMiddleware` is registered after all routes.
- `pg` returns `DECIMAL` columns (`distance`, `avg_speed`) as strings. Convert with `Number()` before arithmetic or charting.
- DB columns are snake_case and match `src/types.ts`.

## Commands & checks
- `npm run lint` — oxlint (only React hooks rule and non-type-aware rules configured).
- `npm run build` — `tsc -b && vite build`. `tsc -b` only covers `src/` and `vite.config.ts`; `server/` is not typechecked by the build.
- `npm test` — `vitest run`; unit tests for date/week helpers live in `src/lib/*.test.ts`.
- `npm start` is broken (`npm run open` is undefined); use `npm run dev` and `npm run server` separately.
- TS configs enforce `erasableSyntaxOnly`, `verbatimModuleSyntax`, `allowImportingTsExtensions`, and unused checks. Server files run directly in Node: use `.ts` extensions on relative imports and avoid non-erasable TS syntax (enums, namespaces, parameter properties).
- Tailwind v4 theme colors are defined in `src/index.css` under `@theme` (e.g. `bg-surface`, `text-lime`); prefer those tokens over arbitrary hex values.
