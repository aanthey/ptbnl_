# Player to Be Named Later (PTBNL_)

An MLB trade target board with an Express API in `backend/` and a Next.js frontend in `web/`.

## Local setup

Use Node.js 22 or newer and npm. Open the `ptbnl_` folder in VS Code and
start two PowerShell terminals in that folder. If your prompt ends in
`repos>`, run `cd ptbnl_` in each terminal first.

Run `npm.cmd ci` inside each app folder after cloning or when its lockfile changes.
For a fresh clone, copy `backend/.env.example` to `backend/.env` and fill in
the Supabase URL, publishable key and server secret. Keep the secret in the backend.

### Terminal 1 — Express API

```powershell
cd backend
npm.cmd run typecheck
npm.cmd run dev
```

Express listens on port 3000 by default. The server restarts automatically
when you save changes to imported TypeScript files. Restart manually after
editing `backend/.env`. Try the examples in `backend/requests.http`.

### Terminal 2 — Next.js frontend

```powershell
cd web
npm.cmd run dev
```

Open [Home](http://localhost:3001/) or the [Trade board](http://localhost:3001/board).
Keep both terminals running. Press Ctrl+C in each to stop its server.
To check the frontend production build, run `npm.cmd run build` from `web/`.

## API health check

Open [the health endpoint](http://localhost:3000/api/health) or run this in another terminal.

```powershell
curl.exe -i http://localhost:3000/api/health
```

Expect HTTP 200 and `{"status":"ok"}`.

`backend/src/app.ts` exports the Express app for Vercel. Only `backend/src/dev.ts` starts a local listener.
Run Supabase CLI commands from `backend/` to use the migrations in `backend/supabase/`.
