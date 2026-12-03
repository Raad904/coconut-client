# AGENTS.md

KALAPA client — Next.js 15 App Router landing experience + auth/basket API. This directory (`client/`) is its own git repo (root = `client/`, remote `Raad904/coconut-client`).

## Commands
- `npm run dev` / `npm run build` / `npm run start`. **No lint/test/typecheck scripts exist — `npm run build` is the only verification gate.**
- **Node must be 22.** better-sqlite3 has no prebuilds for Node ≥24 and won't compile without VS Build Tools. Portable Node 22: `%LOCALAPPDATA%\Temp\opencode\node22\node-v22.23.5-win-x64` (prepend to PATH). Vercel project `coconut-client` is pinned to 22.x for the same reason.
- Never run `next build` while `next dev` is running: both use `.next/`, the build wipes dev chunks and the dev server dies with `Cannot find module './chunks/...'`. Kill the dev server first.

## Architecture
- Plain JS/JSX (no TypeScript), `@/*` → `./*` via `jsconfig.json`.
- All API is same-origin route handlers under `app/api/` (`flavours`, `basket`, `auth`). The Express `../server` and `NEXT_PUBLIC_API_URL`/`localhost:4000` are gone — never reintroduce cross-origin fetches; client code calls `/api/...` directly.
- Auth (`lib/auth.js`): better-auth. DB branches on `TURSO_DATABASE_URL` — set → Turso via `@libsql/kysely-libsql` as `{ dialect, type: "sqlite" }`; unset → `./auth.db` locally, `/tmp/auth.db` on Vercel (stopgap: works, resets on cold start, until Turso vars are added). `ensureSchema()` runs the better-auth migration plan once per process on first request; it is awaited by the `app/api/auth/[...all]` wrapper and by `lib/session.js#getUser`. Fresh DBs bootstrap themselves — the migrate CLI is optional.
- Basket (`lib/basket.js`): Turso table when `TURSO_DATABASE_URL` is set, else in-memory Map (local only, resets on restart).
- `next.config.mjs` lists native/external packages (`better-sqlite3`, `@libsql/*`, `libsql`) in `serverExternalPackages` — add new native deps there.

## Contracts
- **DOM-ID contract**: `components/engine.js` looks up fixed IDs in its `el` map (`bg, heroImg, heroCv, storyVid, story, dissA, dissB, glow, orbitBack, gl, orbit, chunks, car, storyUI, nav, hint, oT, oS, cT, cS, cN, cD, cR, prev, next, add, menu, storyText`) plus `[data-co]`, `[data-i]`, `[data-t]` attributes — `components/Kalapa.jsx` must render every one, same spelling. Renaming an ID in JSX without engine.js breaks the page silently (engine reads `null`).
- engine fetches `/api/flavours` and only applies it when there are exactly **6** flavours.
- `/account` toggles `body.page` on mount/unmount (styles in `app/globals.css`).

## Env
- Local: `.env.local` — `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` (dev value ok). Turso vars unset locally.
- Vercel (team `raad13`, project `coconut-client`): `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` set; **`TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` still pending** (add for production+preview before deployed auth works).
- Known local-only warning: Next infers workspace root from stray `C:\Project\package-lock.json` (outside this repo). Harmless; Vercel never sees it.

## Deploy
- `vercel --prod` from `client/` (linked via gitignored `.vercel/`). Node version, framework, and env vars are project settings — don't put them in `vercel.json`.
