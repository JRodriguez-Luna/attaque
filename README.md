# Attaque

A cycling ride-logging app: track rides (distance, speed, power, duration, elevation), see your current week at a glance, and build toward stats and progress features.

## Stack

- **Frontend:** Vite, React 19, React Router 8, Tailwind CSS 4, Chart.js (`src/`)
- **Backend:** Express 5, Postgres (`pg`), argon2, JWT (`server/`)
- **Tooling:** TypeScript, oxlint, Vitest

## Setup

Prerequisites: Node with native TypeScript type stripping, and a local Postgres server.

1. Install dependencies:
   ```sh
   npm install
   ```
2. Create a `.env` file with a token secret (the server throws at startup without it):
   ```sh
   TOKEN_SECRET=your-secret-here
   ```
3. Create the `ridelog` database and load the schema + seed data (this **drops existing `users` and `rides` tables**):
   ```sh
   npm run db:reset
   ```
   Seed login: `waddle` / `password123`

The Postgres URL is hardcoded as `postgresql://localhost:5432/ridelog` in `server/server.ts` and the `db:reset` script.

## Running the app

Run both processes in separate terminals:

```sh
npm run dev     # SPA on http://localhost:5173
npm run server  # API on http://localhost:3000 (node --watch)
```

The client currently hardcodes `http://localhost:3000/api` (no Vite proxy).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run server` | Start the API with Node watch mode |
| `npm run build` | Typecheck `src/` and build the production bundle |
| `npm run lint` | Run oxlint |
| `npm test` | Run Vitest (`src/lib/*.test.ts`) |
| `npm run preview` | Preview the production build |
| `npm run db:reset` | Destructively reset the database from `schema.sql` + `seed.sql` |
| `npm start` | Currently broken (`npm run open` is undefined); use `dev` and `server` separately |

## Project structure

```text
server/
  server.ts              Express API and routes
  lib/                   Auth middleware, error middleware, ClientError
  database/              schema.sql and seed.sql
src/
  pages/                 Rides, Stats, SignIn, SignUp, Modal
  components/            Nav, Input, AddLogForm, Rides/*, Profile/*
  lib/                   api.ts, date.ts, week.ts (+ tests)
  types.ts               Shared Ride type (matches snake_case DB columns)
```

Units are miles, mph, feet, and watts; there is no unit conversion anywhere.

## Current status

**Working**
- Sign-up and sign-in with argon2 + JWT; token stored in `localStorage`
- Rides page: ride list, totals, current-week Mon–Sun chart with hover details, Add Log modal
- API: sign-up, sign-in, create ride, list rides, get ride by id (ownership-checked)

**Incomplete / known gaps**
- `Stats` page is a placeholder; `Routes`, `Gear`, and `Import` nav items have no pages/routes yet
- Nav profile info is hardcoded, and `SignOut` is not wired into the UI
- Auth forms swallow errors (console only) and lack loading states; no protected-route wrapper
- Rides have no edit, delete, detail view, filtering, or pagination; chart only shows the current week
- `xp_earned` is never calculated; no level/streak logic yet
- Backend input validation has gaps (allowed ride types, date format, length/range limits); duplicate sign-up emails/usernames surface as 500s; JWT has no expiry
- Production serving (`express.static` + SPA catch-all) is not implemented

## Next steps

1. **Harden the existing slice**
   - Surface errors/loading states on SignIn/SignUp; map Postgres unique violations to 409; add JWT expiry
   - Add a protected route wrapper; wire `SignOut` and real user info into `Nav`
   - Tighten server validation and stop exposing raw error messages on 500s
   - Include `server/` in TypeScript checking and fix the `start` script
2. **Finish the Rides feature**
   - Add `PUT/PATCH /api/rides/:id` and `DELETE /api/rides/:id` with ownership checks, plus edit/delete UI
   - Add ride detail view, filtering/sorting, and week navigation for the chart
   - Decide and implement XP/level/streak rules
3. **Build or trim the remaining nav sections**
   - Implement the Stats page (totals, trends, ride-type breakdown)
   - Either implement minimal placeholder pages for `Routes`/`Gear`/`Import` or hide them from the nav until ready
4. **Deployment & quality**
   - Add production static serving, configurable API/DB URLs, and restricted CORS
   - Add API/component tests around auth, validation, and ownership isolation
   - Improve accessibility (chart keyboard/tap fallback, label associations)
