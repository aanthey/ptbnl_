# Player to Be Named Later (PTBNL_)

[Visit the live site](https://ptbnl-web.vercel.app/) · [Open the trade board](https://ptbnl-web.vercel.app/board)

PTBNL_ is a full-stack web app for building an MLB trade shortlist. Search for real players, rank potential targets, and keep scouting notes alongside regular-season stats.

## How to use the board

1. Choose **Add target**, type at least two letters of a player's name, and select an MLB search result.
2. Review the club and position, set a priority from **1 (highest)** to **5 (lowest)**, and add optional scouting notes. New targets default to priority 3 and **Watching**.
3. Select a player's name to open the scouting report. Use **Edit target** to update the report or move a player to **Contacted**, **Offer made**, **Acquired**, or **Passed**.
4. Filter by club, position, and status, then sort by priority or newest first. Copy the URL to share the same view.

The board is shared. Anyone with access can add, edit, or remove targets without signing in. Keep sensitive information out of scouting notes.

## How it works

| Component | Role |
| --- | --- |
| [Frontend](web/) | Next.js App Router, React, and TypeScript render the board, forms, and scouting drawer. |
| [Backend](backend/src/) | Express and TypeScript handle API requests. Zod validates inputs. |
| [Database](backend/supabase/) | Supabase Postgres stores trade targets, priorities, statuses, and notes. |
| [MLB client](backend/src/lib/mlb.ts) | The MLB Stats API supplies player search, identity verification, bios, and hitting and pitching stats. |

The browser calls `/api/*` on the frontend. [Next.js rewrites](web/next.config.ts) forward those requests to Express. The saved scouting report stays readable if MLB data is unavailable.

## Run locally

Use Node.js 22 or newer, npm, and a Supabase project. Open the folder containing this README in VS Code. Both apps have their own `package.json` and lockfile.

### 1. Configure Supabase

For a new Supabase project, run the [trade targets migration](backend/supabase/migrations/20261222160228_create_trade_targets.sql) once in the Supabase SQL Editor. Skip this step if the project already has the schema. The board starts empty.

From the repository root in PowerShell, create the backend environment file if it doesn't already exist.

```powershell
if (!(Test-Path backend/.env)) {
  Copy-Item backend/.env.example backend/.env
}
```

Fill in [the example variables](backend/.env.example) in `backend/.env`.

| Variable | Value |
| --- | --- |
| `PORT` | Local Express port, default `3000` |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key for reads |
| `SUPABASE_SECRET_KEY` | Server secret for creating, editing, and deleting targets |

Keep the secret key in the backend environment only. Never commit it or put it in `web/`.

### 2. Start both apps

Open two VS Code terminals at the repository root. Run `npm.cmd ci` on first setup and whenever the corresponding lockfile changes.

**Terminal 1 — Express API**

```powershell
cd backend
npm.cmd ci
npm.cmd run dev
```

**Terminal 2 — Next.js frontend**

```powershell
cd web
npm.cmd ci
npm.cmd run dev
```

Open [Home](http://localhost:3001/) or the [Trade board](http://localhost:3001/board). Keep both terminals running. Press Ctrl+C in each to stop the servers.

The frontend defaults to `http://127.0.0.1:3000` for Express. To change it, set `EXPRESS_ORIGIN` in `web/.env.local` using [web/.env.example](web/.env.example). Restart the affected server after changing environment variables.

## Checks and API examples

Run `npm.cmd run typecheck` in each app folder. Run `npm.cmd run build` in `web/` to check the production build.

The [API health check](http://localhost:3000/api/health) should return HTTP 200 with `{"status":"ok"}`. See [requests.http](backend/requests.http) for sample requests, including a complete create, edit, and delete flow.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/trade-targets` | List targets with optional `team`, `position`, `status`, and `sort=priority` or `sort=newest` |
| POST | `/api/trade-targets` | Add a verified MLB player |
| GET, PATCH, DELETE | `/api/trade-targets/:id` | Fetch, update, or remove a target by its saved UUID |
| GET | `/api/mlb/players?search=Soto` | Search MLB players by name |
| GET | `/api/mlb/players/:id` | Fetch a profile and regular-season stats by numeric MLB ID |

## License

[MIT](LICENSE)
