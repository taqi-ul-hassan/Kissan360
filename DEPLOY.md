# Kissan360 — Deployment Guide

Architecture (recommended): **Vercel** serves the React/Vite frontend and
proxies `/api/*` to the backend via a rewrite, so the browser only ever talks
to one origin. **Render** (free web service, Docker) runs the Express +
Prisma backend. **Postgres**: Render free DB (expires in 30 days) or, better
for a semester demo, **Neon/Supabase free Postgres** (no expiry). The FastAPI
ML service is **optional** — `backend/planning.js` catches ML failures and
falls back to rule-based planning (`rules-1`), so skip it for the demo.

Why the proxy matters (verified in code):
- `frontend/main.jsx` fetches relative `"/api/" + path` with no
  `credentials` option → same-origin only.
- `backend/auth.js` sets the `sid` cookie `sameSite: "strict"`,
  `secure` only when `NODE_ENV=production` → a cross-site frontend would
  never receive/send the session cookie.
- `backend/server.js` rejects any non-GET whose `Origin` host ≠ `Host`
  header (403 "Invalid origin") and sends no CORS headers → direct
  cross-domain calls fail even before cookies.
The Vercel rewrite fixes the first two; one small backend change (below)
fixes the third, because through the proxy the browser sends
`Origin: https://<vercel-domain>` while Render sees its own host.

---

## 1. Backend + Postgres (do this first)

### Option A (recommended): Render web service + Neon Postgres
1. Create a free Neon project (neon.tech) → copy the connection string.
   It must allow `CREATE EXTENSION btree_gist` (migration
   `202612290001_initial` runs it) — Neon and Supabase both do.
   Append `?sslmode=require` if not present.
2. Render dashboard → **New → Blueprint** → select the Kissan360 repo
   (uses `render.yaml` at repo root, included in this prep folder).
   Before applying, delete the `databases:` block in `render.yaml` and
   replace the `DATABASE_URL` `fromDatabase` entry with `sync: false`,
   then paste the Neon string when prompted.
3. Set env vars when prompted: `ALLOWED_ORIGINS` can be left blank until
   the Vercel domain exists (step 2.4), `DEMO_PASSWORD` is auto-generated
   by the blueprint (note it down from Render → Environment; demo logins
   are `farmer1@example.test` / `owner1@example.test` /
   `admin@example.test` with that password).
4. Deploy. `backend/Dockerfile` CMD runs
   `prisma migrate deploy && node seed.js && node server.js`.
   - `NODE_ENV=production` is set from the start (Secure session
     cookies). First boot seeds the demo because the blueprint sets
     `ALLOW_DEMO_SEED=true`; restarts no-op because users already exist.
     Remove `ALLOW_DEMO_SEED` after seeding, before any real user data,
     so a wiped database cannot silently reseed demo accounts.
   - `HOST=0.0.0.0` is set in the blueprint (server defaults to
     `127.0.0.1`, unreachable on a host). Render injects `PORT`.
5. Verify: `https://kissan360-api.onrender.com/api/health` → `{"ok":true}`.
   Free tier sleeps after ~15 min idle; first request takes ~30–60 s.

### Option B: Render Blueprint as-is (Render free Postgres)
Same as A but keep the `databases:` block. Zero extra accounts, but the
free database **expires after 30 days** and data is deleted. Fine for a
viva-week demo, bad for a semester-long link.

### Option C: Railway
One project: add Postgres plugin + service from repo with root directory
`backend`, Dockerfile build. Set the same env vars (`DATABASE_URL` =
`${{Postgres.DATABASE_URL}}`, `HOST=0.0.0.0`, `DEMO_PASSWORD`,
`ALLOWED_ORIGINS`). No free tier anymore (trial credit only), so ranked
below Render+Neon for a student demo.

### After first successful seed
Remove `ALLOW_DEMO_SEED` from the backend environment. `NODE_ENV=production`
stays on (Secure, httpOnly, SameSite=Strict cookies) and restarts are safe:
`seed.js` exits 0 when users already exist.

### Uploads warning
File/photo/video uploads write to `../storage/` on local disk
(`backend/server.js`). On Render free tier this is **ephemeral** — uploads
vanish on restart/redeploy. For persistence set `S3_BUCKET`,
`S3_ENDPOINT`, `AWS_REGION` (+ AWS credentials) to any S3-compatible
store; code already supports it.

---

## 2. Frontend on Vercel

1. Put `vercel.json` (this folder) in **`frontend/`** and replace
   `REPLACE-WITH-BACKEND-HOST` with the real backend host, e.g.
   `kissan360-api.onrender.com`. It contains: Vite framework preset,
   `npm run build`, output `dist`, `/api/:path*` rewrite to the backend,
   SPA fallback rewrite to `/index.html`.
2. Vercel → Add New Project → import `taqi-ul-hassan/Kissan360` →
   **Root Directory: `frontend`** → Framework: Vite (auto) →
   Build `npm run build`, Output `dist` (auto). Node 24.
3. Env vars (optional): `VITE_INTRO_FIRST_VISIT=true` to auto-show the
   intro on first visit; `VITE_INTRO_VIDEO_URL` only if hosting the MP4
   elsewhere (default `/media/kissan360-intro.mp4` ships in
   `frontend/public/media/`). No API URL var is needed — the rewrite
   proxy handles it.
4. Deploy, note the domain (e.g. `kissan360.vercel.app`), then on Render
   set `ALLOWED_ORIGINS=https://kissan360.vercel.app` and restart the
   backend. Add any custom/preview domains to that comma-separated list.
5. Verify: open the site, log in as `farmer1@example.test` with the
   `DEMO_PASSWORD`, load My Farms / Khata / crop plan. A 403
   "Invalid origin" on login means `ALLOWED_ORIGINS` is missing/wrong.

---

## 3. Required code change (integrating agent)

**`backend/server.js`** — origin check (~lines 46–55). Allow configured
origins in addition to same-host:

```js
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",").map((s) => s.trim()).filter(Boolean);
// inside the non-GET origin check, replace:
//   check(origin.host === req.headers.host, 403, "Invalid origin");
// with:
check(
  origin.host === req.headers.host ||
    allowedOrigins.includes(origin.origin),
  403,
  "Invalid origin",
);
```

That's the only change needed for the proxy architecture. No frontend
change, no cookie change, no CORS middleware.

Only if you ever drop the proxy and call the backend cross-domain
directly, you'd additionally need: CORS headers echoing the origin with
`Access-Control-Allow-Credentials: true`, cookie
`sameSite: "none", secure: true` in `backend/auth.js`, and
`credentials: "include"` + an absolute `VITE_API_URL` base in
`frontend/main.jsx` `api()`. Not recommended — the proxy avoids all of it.

---

## 4. If ONLY the frontend is deployed (no backend yet)

Works: landing/presentation page with intro video + subtitles, static
info/learning pages, Urdu/English switching, all client-side UI shells.
Won't work: login/register (403/502 via the rewrite), farms, weather
(served through the API), crop planner, Digital Khata, mandi prices,
machinery bookings, admin, notifications, uploads — everything behind
`/api/*`. The app will look alive but every data screen will error or
stay empty, so don't share the link as "the project" until the backend
is up and `ALLOWED_ORIGINS` is set.

---

## Status (2026-12-29)

- Frontend is **live on Vercel**: https://kissan360-theta.vercel.app
  (project `kissan360`, production deployment verified READY; home and
  `/presentation` return 200). It was deployed by direct file upload
  because the Vercel GitHub integration is not installed on the account
  yet — install it (Vercel → Settings → Git) to get automatic deploys
  from `main`, and set Root Directory to `frontend` at that point.
- `VITE_INTRO_VIDEO_URL` is set on the Vercel project to the MP4 in this
  repo (`frontend/public/media/kissan360-intro.mp4` via raw.githubusercontent.com),
  so the presentation video plays. Replacing that file in the repo
  updates the deployed video with no redeploy.
- `/api/*` still returns 502: no backend host yet. Next steps are
  section 1 above (Neon Postgres + Render Blueprint from `render.yaml`),
  then replace `REPLACE-WITH-BACKEND-HOST` in `frontend/vercel.json`,
  set `ALLOWED_ORIGINS=https://kissan360-theta.vercel.app` on Render,
  and redeploy the frontend.
