# Deployment

## Architecture, in one sentence

There is exactly one deployable service: a single Express process
(`backend/src/server.js`) that serves the JSON API under `/api/*` **and**
the entire public/admin frontend (every `.html`, `css/`, `js/`, `images/`,
`admin/`) as static files with server-side `<head>` injection for SEO. One
Docker image, one Render service, covers "frontend" and "backend" both —
there's no separate static-site deploy or build pipeline to coordinate.

Postgres (Supabase) and image storage (Cloudinary) are both external
managed services in every environment, dev and prod alike — nothing to
provision or containerize for them.

## Prerequisites

- A [Render](https://render.com) account, with this repo's GitHub
  connected.
- The production Supabase project's pooled connection string (Session
  mode — see the note in `backend/.env.example`).
- The production Cloudinary credentials (cloud name, API key, API
  secret).
- Two long random secrets for `JWT_SECRET` / `JWT_REFRESH_SECRET` — e.g.
  `openssl rand -hex 32`, run twice, **must differ from each other**
  (enforced at boot by `validateEnv.js`).

## Environment variables

Full reference: [backend/.env.example](backend/.env.example). The
production gate is `backend/src/config/validateEnv.js`, run at the top of
`server.js` before the app starts listening — a missing/invalid var
prints one clear itemized list and the process exits immediately, rather
than booting into a half-broken state. Notably it enforces in production:

- `CORS_ORIGIN` must be set (no permissive any-origin fallback).
- `JWT_SECRET` / `JWT_REFRESH_SECRET` each ≥32 chars, and must differ.
- Cloudinary vars are all-or-nothing (partial config is rejected).

None of these are committed anywhere — `render.yaml` lists every secret
with `sync: false`, which makes Render prompt you to paste the real value
in its dashboard the first time the Blueprint is applied.

## Local Docker build

```bash
docker compose up --build
curl http://localhost:5001/api/health
```

`docker-compose.yml` runs the exact image that ships to Render, reading
secrets from `backend/.env` (gitignored, never built into the image
itself — see `.dockerignore`). This is for local smoke-testing only; there
is no `db` service in the compose file because Supabase is external in
every environment.

The image is built from the **repo root**, not `backend/` — `Dockerfile`
copies `backend/` alongside `css/`, `js/`, `images/`, `admin/`, and the
root `*.html` files, because `backend/src/utils/seo.js` resolves the
frontend root as three directories up from `backend/src/utils`, i.e. the
repo root.

## Deploying to Render

1. **Render Dashboard → New → Blueprint**, point it at this repo. Render
   reads [render.yaml](render.yaml) and creates one Docker web service
   named `360-wraps` on the `starter` plan (not `free` — see
   [Zero-downtime deploys](#zero-downtime-deploys) below for why that
   matters), region `singapore` (closest to Nagercoil; change freely).
2. Render will prompt for every `sync: false` env var — paste in the
   real Supabase/Cloudinary/JWT values from the Prerequisites step.
3. **Settings → Deploy Hook** on the new service → copy the URL → add it
   to this repo as a GitHub Actions secret named `RENDER_DEPLOY_HOOK_URL`
   (Settings → Secrets and variables → Actions, in GitHub).
4. Push to `main`. GitHub Actions runs the full test job, and only if
   that passes, calls the deploy hook — see
   [CI/CD](#cicd-github-actions) below.

`autoDeploy` is deliberately `false` in `render.yaml`: a raw push to
`main` alone does **not** trigger a Render deploy. Only a passing CI run
does, via the hook. This is what makes the pipeline a real CI**/**CD gate
rather than Render's default "deploy on every push."

### Database migrations on deploy

`render.yaml` sets:

```yaml
preDeployCommand: cd backend && npx prisma migrate deploy
```

`prisma migrate deploy` (not `migrate dev`) is the non-interactive,
production-safe form — it applies any pending migrations and never
prompts or resets data. Render runs this once per deploy, before
traffic is switched to the new instance, so a migration that fails
aborts the deploy instead of going live broken.

## Health checks

Two endpoints, deliberately different depth:

- **`GET /api/health/live`** — process-up check only, no DB touch. Used
  by the Docker `HEALTHCHECK` instruction (container-level, fast,
  doesn't fail just because the DB hiccuped for a moment).
- **`GET /api/health`** — real readiness: pings Postgres
  (`SELECT 1` via Prisma) and reports whether Cloudinary is configured.
  Returns `503` if the DB is unreachable. This is what `render.yaml`'s
  `healthCheckPath` points at, because gating a rolling deploy on mere
  liveness would happily route real traffic to an instance whose
  `DATABASE_URL` is wrong.

Both are mounted ahead of the rate limiter in `app.js` on purpose — a
platform polling health every few seconds should never get rate-limited
into a false "down" reading.

## Zero-downtime deploys

Render performs a health-check-gated rolling deploy automatically once
`healthCheckPath` is set and the plan is not `free`:

1. Render builds the new image and starts a new instance alongside the
   currently-running one.
2. It polls `/api/health` on the new instance until it returns `200`.
3. Only then does it shift traffic to the new instance and send `SIGTERM`
   to the old one — never the reverse.

That last step relies on the app shutting down cleanly, which
`server.js` already does:

```js
function shutdown(signal) {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
```

`server.close()` stops accepting *new* connections but lets in-flight
requests finish before exiting — verified directly in this pass: booted
the server in production mode, sent `SIGTERM`, confirmed the port was
released cleanly with no hung connections. This is the actual mechanism
that makes the rolling deploy zero-downtime rather than a brief outage.

The Render **free** plan spins a service down after inactivity and cold
starts it on the next request — that breaks the "always two instances
briefly overlapping" model above, which is why `render.yaml` specifies
`starter`.

## Logging

`backend/src/utils/logger.js` emits single-line JSON when
`NODE_ENV=production` (`{"timestamp","level","message"}`), human-readable
text otherwise. Render's own log viewer (and any log drain you point at
it later — Datadog, Better Stack, etc.) can parse JSON lines without a
custom pattern. HTTP access logs (via `morgan`) are piped through the
same logger, so they show up in the same structured stream. Verified
live in this pass — booting in production mode produces lines like:

```json
{"timestamp":"2026-06-30T15:25:09.687Z","level":"info","message":"::1 - - [30/Jun/2026...] \"GET /api/health/live HTTP/1.1\" 200 77"}
```

## Monitoring

No third-party account was wired in this pass (by choice — see below).
What's already in place:

- `GET /api/health` is ready to be polled by any external uptime checker
  (UptimeRobot, Better Stack, Pingdom, etc.) — point it there and alert
  on non-200.
- Render's dashboard has built-in CPU/memory/request metrics and a log
  stream for the service with no extra setup.
- The audit log (`/api/audit-logs`, admin-only, built in the prior
  hardening pass) covers *who did what*; it is not error/uptime
  monitoring and shouldn't be conflated with it.

If exception tracking (e.g. Sentry) is wanted later, that's a deliberate
follow-up — it requires creating a third-party account and handing over a
DSN, which wasn't done here per the explicit choice to stay
self-contained for this pass.

## CI/CD (GitHub Actions)

[.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml) has two jobs:

- **`test`** (every push and PR to `main`): installs deps, validates the
  Prisma schema, `require()`s `app.js` to catch load-time errors without
  needing a database, runs `npm test`, and does a real `docker build .`
  to catch a broken Dockerfile before it ever reaches Render.
- **`deploy`** (push to `main` only, `needs: test`): POSTs to the Render
  deploy hook stored in the `RENDER_DEPLOY_HOOK_URL` repo secret. If that
  secret isn't set yet, the job fails loudly with a pointer back to this
  file instead of silently no-opping.

## Rollback

Render keeps every previous deploy. **Dashboard → Events → pick a prior
deploy → Rollback** — this re-promotes the previous image through the
same health-check-gated process described above, so a rollback is itself
zero-downtime. A migration applied by a bad deploy's `preDeployCommand`
is **not** automatically reverted — if a deploy included a destructive
migration, fix forward with a new migration rather than relying on
rollback to undo schema changes.

## What was intentionally left out of this pass

- **Sentry / third-party error tracking** — explicit choice, see
  [Monitoring](#monitoring).
- **A second Render region / multi-region deploy** — not asked for, and
  premature for current traffic; `region: singapore` is a single-region
  choice, easy to revisit.
- **Migrating the remaining 581MB `images/` folder off local disk** — it
  is still genuinely referenced by several pages (`about.html`,
  `bikes.html`, `cars.html`, `index.html`, `css/style.css`,
  `js/slider.js`) and gets baked into the Docker image as-is. This makes
  the image larger and slower to build than it would be if those were on
  Cloudinary like the CMS-managed images already are. Worth a follow-up,
  out of scope here since it would mean rewriting working markup/CSS, not
  a deployment-config change.
