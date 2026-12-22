# Player to Be Named Later (PTBNL_)

Express and TypeScript backend for an MLB trade target board.

## Local setup

Use Node.js 22 or newer and npm. From the repo folder in PowerShell, run

```powershell
npm.cmd ci
npm.cmd run typecheck
npm.cmd run dev
```

The server defaults to port 3000. To change it, copy `.env.example` to
`.env` and edit `PORT` before starting the server.

## Health check

In a second terminal, run

```powershell
curl.exe -i http://localhost:3000/api/health
```

Expect HTTP 200 and `{"status":"ok"}`. Press Ctrl+C in the server terminal to stop it.

`src/app.ts` exports the Express app for Vercel. Only `src/dev.ts` starts a local listener.
