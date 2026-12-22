# Player to Be Named Later (PTBNL_)

An MLB trade target board with an Express API at the repo root and a Next.js frontend in `web/`.

## Local setup

Use Node.js 22 or newer and npm. Open the `ptbnl_` folder in VS Code and
start two PowerShell terminals in that folder. If your prompt ends in
`repos>`, run `cd ptbnl_` in each terminal first.

Run `npm.cmd ci` once per app after cloning or when its lockfile changes.

### Terminal 1 — Express API

```powershell
npm.cmd ci
npm.cmd run typecheck
npm.cmd run dev
```

The server defaults to port 3000. To change it, copy `.env.example` to
`.env` and edit `PORT` before starting the server.

### Terminal 2 — Next.js frontend

```powershell
cd web
npm.cmd ci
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

`src/app.ts` exports the Express app for Vercel. Only `src/dev.ts` starts a local listener.
