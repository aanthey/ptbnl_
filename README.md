[![PTBNL_ — Player to Be Named Later](docs/ptbnl.svg)](https://ptbnl-web.vercel.app/)

**[Open the trade board](https://ptbnl-web.vercel.app/board)** · [Live site](https://ptbnl-web.vercel.app/) · [Live API](https://ptbnl-api.vercel.app) · [API health](https://ptbnl-api.vercel.app/api/health)

**Player to Be Named Later** is a private MLB trade board. Build a shortlist, compare regular-season stats, and keep scouting notes as trade talks progress.

## Using the board

1. Open Trade board and sign up with an email and password. If prompted, confirm your email, then return to the site and log in.
2. Choose **Add target**, enter at least two letters and select an MLB player. Set the club, position, notes and priority (1 is highest). A new target defaults to Watching and priority 3.
3. Select a player to see scouting notes and MLB stats. Edit the target or confirm removal on the board.
4. Filter by club, position and status or sort by priority or newest first. The URL saves your view. Another person opening it sees only their own matching players.

## Architecture and privacy

The home page, MLB lookups and health check are public. **Only the owner can read or change a saved target.**

- [Next.js frontend](web/) uses React and TypeScript. The [account controls](web/app/auth.tsx) send email/password credentials directly to Supabase Auth. Supabase handles password storage. The browser restores the session with `getSession()` and listens for changes with `onAuthStateChange()`. Logging out clears the local session and unmounts the private board.
- [The API helper](web/app/supabase.ts) sends the current access token as an Authorization bearer header to the Express deployment. Express never receives the password. [Middleware](backend/src/supabase.ts) asks Supabase Auth to verify the token with `getUser(token)`. Missing or invalid tokens get 401. Each request gets a separate Supabase client with the publishable key and that user's token.
- [Express routes](backend/src/trade-targets.ts) reject ownership fields in request bodies. Reads, edits and deletes filter on the verified user ID. Another user's UUID gets the same 404 as a missing target.
- [Database migrations](backend/supabase/migrations/) give `user_id` a default of `auth.uid()`. The column is required and references the Auth user. Column grants prevent clients from supplying or changing the owner. Four row-level security policies enforce ownership on SELECT, INSERT, UPDATE and DELETE, even for direct Supabase requests.
- [CORS](backend/src/app.ts) accepts the exact configured origins, handles OPTIONS and permits Authorization and Content-Type. Production allows `https://ptbnl-web.vercel.app`, `http://localhost:3001` and `http://127.0.0.1:3001`. Requests without a browser Origin still need authentication to access targets.

## Local setup

Use Node.js 22 or newer, npm and a Supabase project with email/password Auth. Open this repository in VS Code.

For a fresh database, run the SQL files in [backend/supabase/migrations](backend/supabase/migrations/) once in filename order in Supabase's SQL Editor. The first migration creates the schema. Apply both ownership migrations before exposing the API. Existing pre-auth rows are retained in a private holding table until an administrator verifies the owner. New accounts start empty.

In Supabase Auth URL configuration, set the Site URL to the live frontend and allow its `/board` URL plus `http://localhost:3001/board` for local confirmation redirects.

Copy [backend/.env.example](backend/.env.example) to `backend/.env` and [web/.env.example](web/.env.example) to `web/.env.local` on first setup. Keep local environment files out of Git.

On macOS, run these commands from the repository root. The `-n` flag preserves any existing files.

```sh
cp -n backend/.env.example backend/.env
cp -n web/.env.example web/.env.local
```

Fill in the Supabase settings in both files before starting the servers.

| App | Variable | Purpose |
| --- | --- | --- |
| Backend | `PORT` | Local Express port, defaults to 3000 |
| Backend | `SUPABASE_URL` | Supabase project URL |
| Backend | `SUPABASE_PUBLISHABLE_KEY` | Auth verification and user-scoped database requests |
| Backend | `CORS_ORIGINS` | Comma-separated frontend origins without trailing slashes |
| Web | `NEXT_PUBLIC_API_URL` | Express origin without a trailing slash or /api suffix |
| Web | `NEXT_PUBLIC_SUPABASE_URL` | Same Supabase project URL |
| Web | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public client key for signup and login |

Next.js exposes `NEXT_PUBLIC_` variables at build time. Only public configuration belongs there. Track A uses the publishable key plus each user's JWT for database operations. The app does not require `SUPABASE_SECRET_KEY`. Reserve any administrative key for trusted provisioning outside the app.

Open two terminals at the repository root and follow the section for your operating system. Run the `ci` step on first setup or after lockfile changes.

### macOS · Terminal

**Terminal 1 · Express**

```sh
cd backend
npm ci
npm run typecheck
npm run dev
```

**Terminal 2 · Next.js**

```sh
cd web
npm ci
npm run typecheck
npm run dev
```

### Windows · PowerShell

**Terminal 1 · Express**

```powershell
cd backend
npm.cmd ci
npm.cmd run typecheck
npm.cmd run dev
```

**Terminal 2 · Next.js**

```powershell
cd web
npm.cmd ci
npm.cmd run typecheck
npm.cmd run dev
```

### Verify the local setup

Open [localhost:3001](http://localhost:3001/) and [the local API health check](http://localhost:3000/api/health). Keep both terminals running while using the app. Press Ctrl+C in each terminal to stop the servers. Restart them after changing environment files.

To check the production build, run `npm run build` on macOS or `npm.cmd run build` on Windows from the `web/` folder.

## API and verification

[requests.http](backend/requests.http) contains examples. Its optional local `PTBNL_TOKEN` variable is a short-lived test access token for REST Client. Never paste credentials into tracked files.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Public health check |
| GET | `/api/mlb/players?search=Soto` | Search real MLB players |
| GET | `/api/mlb/players/:id` | Bio and regular-season stats by MLB ID |
| GET | `/api/trade-targets` | Private list with team, position, status and sort filters |
| POST | `/api/trade-targets` | Save a verified player |
| GET, PATCH, DELETE | `/api/trade-targets/:id` | Read, edit or remove your own target by UUID |

### Two-account verification

Use two dedicated accounts and one disposable target per account. Check both directions.

- In a private window, sign in, save a target, refresh and verify the email and target persist. Log out and verify the board requests login.
- Confirm missing and invalid bearer tokens return 401. Verify each signed-in list contains only its owner's rows.
- Using the other test account's ID for a target, expect GET, PATCH and DELETE to return 404. A request body containing `user_id` must be rejected.
- Repeat through the Supabase Data API with the publishable key and each user's JWT. Cross-user operations must return no rows or a permission error. Read the row as its owner afterward to confirm it remains unchanged. Anonymous access must reveal nothing.
- Check the browser preflight permits the production web origin and refuses unlisted origins.

## Deployment

The Vercel projects are `ptbnl-api` (Express, `backend/`) and `ptbnl-web` (Next.js, `web/`). Set each project's production variables separately as listed above. Deploy the API first, then rebuild and deploy the web app with the production API origin. Recheck both short production URLs in a private window after deployment.

[MIT license](LICENSE)
