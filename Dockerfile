# Build context is the REPO ROOT, not backend/ — backend/src/utils/seo.js
# resolves FRONTEND_ROOT as three directories up from backend/src/utils,
# i.e. the repo root, and serves css/js/images/admin/*.html straight from
# there via express.static. This is one Express process serving both the
# JSON API and the entire public/admin frontend, so one image covers both.

# ---- deps: install once, cached unless package*.json or the Prisma schema change ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./backend/
COPY backend/prisma ./backend/prisma
RUN cd backend && npm ci

# ---- runtime ----
FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# node:20-alpine already ships a non-root "node" user (uid 1000) — run as
# that instead of root, standard container-hardening practice.
COPY --from=deps --chown=node:node /app/backend/node_modules ./backend/node_modules
COPY --chown=node:node backend/src ./backend/src
COPY --chown=node:node backend/prisma ./backend/prisma
COPY --chown=node:node backend/package.json backend/package-lock.json ./backend/

# Frontend static assets — served directly by the same Express app.
COPY --chown=node:node css ./css
COPY --chown=node:node js ./js
COPY --chown=node:node images ./images
COPY --chown=node:node admin ./admin
COPY --chown=node:node *.html ./

USER node

EXPOSE 5001

# Container-level liveness only (cheap, no DB hit) — this is separate from
# Render's own healthCheckPath (configured in render.yaml against the full
# /api/health, which does check the database) that gates rolling deploys.
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-5001}/api/health/live" || exit 1

CMD ["node", "backend/src/server.js"]
