# 360 Wraps Nagercoil — Master Project Handoff

This document is the authoritative, standalone source of project knowledge.
It is written so that an engineer or AI assistant with **zero prior context**
can pick up development immediately. Where a section of the standard
handoff template does not apply to this project (e.g. payments, SMS, OAuth),
that is stated explicitly rather than omitted, so nobody re-investigates a
dead end.

Repository root: `/Users/prad/Downloads/360_wraps_project_files`
Git remote: none configured (local-only repo as of this writing).
Default branch: `main`.

---

## 1. Executive Project Overview

**Project name:** 360 Wraps Nagercoil (working title used throughout code/copy).

**What it is:** A marketing/showcase website plus an admin CMS + REST API
backend for a real-world vehicle wrap and customization business
("360 Wraps") operating in Nagercoil, Tamil Nadu, India. The business
installs paint protection film (PPF), vinyl wraps, ceramic coating, and
related cosmetic/protective services on two-wheelers (bikes) and
four-wheelers (cars).

**Project purpose:** Replace a purely static, hand-edited HTML/CSS/JS
brochure site with a system where:
1. The public-facing site looks and animates exactly like the original
   cinematic, motion-heavy design (GSAP/Three.js/Lenis), but
2. All business content (services, prices, packages, gallery photos,
   brand/model catalogs, testimonials, FAQs, blog posts, contact details,
   statistics, hero slides, etc.) is **owned and editable by the business
   owner through an admin dashboard**, backed by a real database — not by
   editing HTML/JS source files by hand.

**Business goals:**
- Let non-technical shop staff update prices, photos, and offers without
  a developer.
- Capture leads/enquiries/appointment requests directly into a backend the
  owner can triage (replacing WhatsApp-only inbound contact).
- Present a premium, high-production-value brand image (the motion design
  system) competitive with larger franchise wrap/detailing chains.

**Target users:**
- **Public site visitors** — prospective customers researching bike/car
  wrap services in Nagercoil, browsing the gallery, comparing packages,
  submitting contact/enquiry forms.
- **Shop admin (owner + possibly staff)** — logs into `/admin` to manage
  every piece of site content, view/triage leads, enquiries, and
  appointments.

**Project vision:** A small but "enterprise-shaped" CMS-driven business
site — proof that a single local business can have an editing experience
on par with a much larger company's marketing site, without needing a
generic SaaS website builder.

**Long-term roadmap (see also §25):** finish wiring the public site to
live API data (current phase), then harden auth/ops, then layer in
nice-to-haves like image optimization pipeline (Cloudinary is scaffolded
but not yet configured with real credentials), analytics, and
multi-admin role refinement.

**Unique selling points:**
- The motion/animation layer (Three.js particle hero, GSAP ScrollTrigger
  reveals, Lenis smooth scroll, 3D tilt cards, SplitType headline reveal)
  is unusually elaborate for a small local-business site and is treated as
  a first-class constraint: **every backend integration must preserve it
  exactly**, not redesign around it.
- A from-scratch generic CRUD factory (`crudFactory.js` / `routeFactory.js`)
  powers ~20 admin-manageable resource types from a few hundred lines of
  shared code instead of 20 bespoke controllers.

**Main objectives (in priority order as of this handoff):**
1. ✅ Cinematic frontend motion system (complete).
2. ✅ Backend REST API + auth + CMS data model (complete).
3. ✅ Admin dashboard wired to real API data (complete).
4. 🚧 **Public site wired to real API data, replacing all hardcoded
   content, with zero loss of animation fidelity** (in progress — this is
   the current active task, see §23/§28).
5. ⏳ Full verification pass (pending, blocked on #4).

---

## 2. Complete Tech Stack

### Frontend (public site — `/`)
- **No framework** — hand-written semantic HTML5 + vanilla JS (ES2017+,
  IIFE-wrapped modules, no bundler, no transpilation step). Files are
  served as-is; there is no build process for the frontend.
- **GSAP 3 + ScrollTrigger plugin** — scroll-driven reveals, parallax,
  pinning, timeline choreography. Loaded via CDN `<script>` tags in each
  HTML `<head>`/before `</body>`.
- **Lenis** — smooth-scroll library, bridged to GSAP ScrollTrigger's
  `scrollerProxy`/`update` in `js/motion/core.js`.
- **SplitType** — splits headline text into per-character spans for the
  hero `revealHeadline()` animation in `js/motion/hero-scene.js`.
- **Three.js** — WebGL particle field + camera dolly in the home hero
  (`js/motion/hero-scene.js`).
- **Google Fonts** — `Poppins` (weights 300/400/500/700), loaded via
  `fonts.googleapis.com` link tag.
- Plain CSS (no preprocessor, no PostCSS pipeline) across
  `css/style.css` (1816 lines — main stylesheet), `css/motion.css`
  (1029 lines — animation/transform-specific rules), `css/animations.css`,
  `css/responsive.css` (both currently empty placeholders, 0 meaningful
  lines — breakpoints live inline in `style.css`/`motion.css` via
  `@media`, these two files are unused scaffolding left from an earlier
  pass and can be deleted or populated later).

### Frontend (admin dashboard — `/admin`)
- Same no-framework vanilla JS approach. No GSAP/Three.js — the admin
  is a plain CRUD dashboard, not part of the motion design.
- `admin/js/cms-engine.js` (677 lines) — hand-built generic data-table +
  modal-form + toast-notification engine, instantiated per-page (one
  config object per resource type) rather than per-page bespoke code.
- `admin/css/dashboard.css` — admin-only styling, separate from the
  public site's `css/*.css`.
- `admin/firebase/firebase-config.js` exists but Firebase is **not**
  actually used for auth/data — this is leftover scaffolding from an
  earlier exploration; the real auth is the custom JWT system in
  `backend/`. Do not wire this file in; flag for deletion if encountered.

### Backend (`backend/`)
- **Runtime:** Node.js, CommonJS (`"type": "commonjs"` in package.json).
- **Framework:** Express 5 (`express@^5.2.1`) — note Express 5, not 4;
  some middleware-ordering/async-error behavior differs from Express 4
  (Express 5 natively forwards rejected promises from async route
  handlers to `next()` in many cases, but this project still wraps every
  handler in `catchAsync` defensively — keep doing so for consistency).
- **ORM:** Prisma 6 (`@prisma/client@^6.19.3`, `prisma@^6.19.3` dev dep).
- **Validation:** Zod 4 (`zod@^4.4.3`).
- **Auth:** `jsonwebtoken@^9.0.3` (custom JWT access+refresh implementation,
  no Passport/Auth0/Firebase Auth), `bcrypt@^6.0.0` for password hashing.
- **Security middleware:** `helmet@^8.2.0` (security headers),
  `cors@^2.8.6`, `express-rate-limit@^8.5.2`, `cookie-parser@^1.4.7`
  (httpOnly refresh-token cookie).
- **Uploads:** `multer@^2.2.0` (multipart parsing) +
  `cloudinary@^2.10.0` SDK (configured but **no real Cloudinary
  credentials are set** — `CLOUDINARY_*` env vars are blank in
  `.env.example`; see §13/§19).
- **Logging:** `morgan@^1.11.0` (HTTP request logs) piped into a custom
  `backend/src/utils/logger.js`.
- **Dev tooling:** `nodemon@^3.1.14` for `npm run dev`.
- **No test framework installed** — `package.json`'s `"test"` script is
  the npm placeholder (`echo "Error: no test specified" && exit 1`).
  There is **no automated test suite anywhere in this repo.** All
  verification so far has been manual `curl` testing (see §22/§24).

### Database
- **PostgreSQL**, hosted on **Supabase** (per the comment in
  `backend/.env.example`: "DATABASE_URL — Supabase Dashboard → Project
  Settings → Database → Connection string (URI)"). Connection string is
  not committed (`.env` is gitignored; `.env.example` is the template).
- Schema is Prisma-managed; 4 migrations exist so far (see §8).
- All primary keys are native Postgres UUIDs
  (`@id @default(uuid()) @db.Uuid`), not auto-increment ints.

### Authentication
Custom-built, not a third-party auth provider. Full detail in §9. No
OAuth, no "Login with Google", no customer-facing accounts at all — only
a single `Admin` role table (`SUPER_ADMIN` / `ADMIN`). Public site
visitors never authenticate.

### Storage
- Static assets (images) currently live as plain files under
  `/images/**` (public site) and are referenced as relative path strings
  in the database (`image: String` fields), **not** as uploaded binary
  blobs in Postgres.
- The `upload.controller.js` + `/api/uploads/image` endpoint exists for
  admin-side image uploads and is wired to Cloudinary's SDK, but since no
  Cloudinary credentials are configured, this path is effectively
  **unconfigured/untested in this environment** — treat as a known gap,
  not a removed feature.

### Cloud / Hosting / CDN
Not yet decided/deployed. No hosting provider, no CDN, no Dockerfile, no
CI/CD config exists anywhere in this repo. This is a local-development
project as of this handoff (see §17 for what setting up production
hosting will require).

### Payment Gateway
**Not applicable.** This business takes payment in person / via UPI
outside the website; there is no e-commerce checkout, no Stripe/Razorpay
integration, and none is planned in current scope. `Package.price` and
`Service.price` are display-only `Int` fields (rupees), not tied to any
payment flow.

### Maps
A single Google Maps **embed iframe** (`mapEmbed: String?` field on the
`ContactInfo` singleton model) — not the Maps JavaScript API, no
geocoding, no places autocomplete. Just an `<iframe src="...">` URL
string the admin can edit.

### Email / SMS
**Not implemented.** No transactional email provider (no SendGrid/SES/
Postmark), no SMS provider (no Twilio/MSG91). Password-reset "emails" are
not actually sent anywhere yet — `passwordResetToken`/`passwordResetExpires`
exist on the `Admin` model and `forgotPasswordLimiter` exists, but the
actual email-sending step is a documented gap (see §22).

### Notifications
**Not implemented.** No push notifications, no in-app real-time
notification system. Admin dashboard toast notifications
(`cms-engine.js`) are purely client-side UI feedback for the admin's own
actions (e.g. "Saved successfully"), not a notification system in the
cross-user sense.

### Analytics
**Not implemented.** `admin/analytics.html` + `admin/js/analytics.js`
exist in the admin dashboard, but as of the last read these display
whatever aggregate data the backend already has (leads/enquiries counts,
etc.) — there is no Google Analytics/Plausible/Mixpanel integration on
the public site itself. Treat "analytics" in the admin as an internal
dashboard view, not third-party web analytics.

### Hosting / CDN / DevOps / CI/CD
None configured. No `Dockerfile`, `docker-compose.yml`, `.github/workflows`,
Vercel/Netlify config, or PM2 config exists in the repo at this time.

### Version Control
Git, single local repo, `main` branch only, no remote configured. Commit
history (oldest → newest) is meaningful — see §27 for what each phase of
commits represents.

### Package Managers
`npm` (there is a `backend/package-lock.json`; no `yarn.lock`/`pnpm-lock.yaml`
anywhere). The frontend (`/`, `/admin`) has **no `package.json` at all** —
it is not an npm project; all frontend libraries are loaded via CDN
`<script>` tags directly in HTML, not installed as node_modules
dependencies. Do not attempt `npm install` at the repo root — there is
nothing to install there.

### Build Tools
None. No Webpack/Vite/esbuild/Rollup/Parcel anywhere. Frontend files are
served and consumed exactly as authored.

### Libraries / Frameworks (consolidated — see §2 backend/frontend above
for full detail; this is the flat list for quick scanning)
Frontend: GSAP, ScrollTrigger, Lenis, SplitType, Three.js (all CDN).
Backend: Express 5, Prisma 6, Zod 4, jsonwebtoken, bcrypt, helmet, cors,
express-rate-limit, cookie-parser, multer, cloudinary SDK, morgan,
nodemon (dev).

### Testing Tools
None installed or configured (see above). All correctness verification
to date has been manual `curl` calls against the running dev server,
plus one independent code-audit pass via a spawned agent that did
`node -c` syntax checks and a `require('./src/app.js')` smoke test on
every backend file (see §22 for what that audit found and fixed).

### Monitoring / Logging
- Backend: `morgan` HTTP request logs piped through
  `backend/src/utils/logger.js` (a thin console-based logger — not
  Winston/Pino, no log shipping/aggregation, no Sentry/error-tracking
  service wired in).
- No frontend error tracking (no Sentry, no LogRocket).

### Security Tools
`helmet` (HTTP security headers), `express-rate-limit` (3 separate
limiters — general API, login, forgot-password — see §9/§15),
account-lockout logic in `Admin.failedLoginAttempts`/`lockedUntil`
(application-level, not a library), bcrypt password hashing
(`BCRYPT_SALT_ROUNDS=12` from env). No WAF, no dependency-vulnerability
scanner (no `npm audit` CI step, no Snyk/Dependabot config observed).

---

## 3. Project Folder Structure

```
360_wraps_project_files/                  <- repo root, served as the public site
├── index.html                            Home page
├── about.html                            About / founder / values / timeline
├── bikes.html                            Bike brand catalog + featured projects
├── cars.html                             Car brand catalog + featured projects
├── gallery.html                          Photo gallery (dynamic shell already)
├── contact.html                          Contact form + business info + map
├── PROJECT_HANDOFF.md                    <- this document
│
├── css/
│   ├── style.css                         Main stylesheet (1816 lines) — layout, components, colors, typography
│   ├── motion.css                        Animation/transform-specific rules (1029 lines)
│   ├── animations.css                    Empty placeholder (0 meaningful lines) — unused, candidate for deletion
│   ├── responsive.css                    Empty placeholder (0 meaningful lines) — unused; breakpoints actually live inline via @media in style.css/motion.css
│   └── variables.css                     Effectively empty (1 line) — NOT where CSS custom properties live; this project does not use CSS custom-property design tokens at all, colors/fonts are hardcoded literals throughout style.css
│
├── images/                                Static image assets, served directly (no CDN)
│   ├── slider/    (7 files)               Home hero rotation source images
│   ├── gallery/   (78 files)               Per-vehicle-model project photos
│   ├── logos/     (22 files)               Bike/car brand logos
│   ├── bikes/     (7), cars/ (6)           Misc bike/car photography
│   ├── services/  (6), founder/ (1)        Service-card images, founder portrait
│   ├── blogs/ (3), projects/ (3), customers/ (3)
│   └── brands/ (0), icons/ (0), testimonals/ (0)  <- empty dirs, leftover/unused
│
├── js/                                    Public-site vanilla JS
│   ├── api.js                             NEW (this phase) — window.SiteAPI client, see §10/§28
│   ├── main.js                            Misc scroll-shadow/UI glue, not content-related
│   ├── navbar.js                          Nav scroll-shadow + active-link logic
│   ├── slider.js                          Home hero crossfade — currently a HARDCODED 7-image array (target for replacement, see §23)
│   ├── brandSlider.js                     Partner-logo marquee scroller (NOT in CMS scope — partner logos stay static per design decision)
│   ├── counter.js                         Generic animateCounter(el, target, duration) — reusable as-is, NOT IIFE-wrapped, needs no change
│   ├── faq.js                             Static-DOM click-to-expand FAQ toggle — no re-init hook (needs a decision, see §23)
│   ├── testimonial.js                     Static-DOM testimonial carousel — no re-init hook (needs a decision, see §23)
│   ├── validation.js                      Fake alert()-based contact-form "validation", no real submission — TARGET FOR FULL REPLACEMENT (see §23)
│   ├── model-galleries.js                 openModelGallery(modelId, modelType, label) — stores real Bike/CarModel UUID + type in sessionStorage, no more hardcoded registry (DONE)
│   ├── gallery.js                         Builds .galleryCard elements from SiteAPI.galleryImages() with server-side combinable filters + infinite scroll, fires `gallery:rendered` CustomEvent, exposes window.GalleryView.setFilter() for gallery-filter.js (DONE)
│   ├── search.js                          (read but not yet characterized in detail in this handoff's source conversation — re-verify before editing)
│   └── motion/                            The animation engine — see breakdown below
│       ├── core.js                        Loaded first. Exposes window.MOTION {reducedMotion, isTouch, isSmallScreen, lenis, onReady()}. Lenis init + GSAP ScrollTrigger bridge + anchor-scroll + resize-refresh.
│       ├── loader.js                      Cinematic page-load progress bar + door-wipe transition, tied to `window.load`
│       ├── hero-scene.js                  Three.js particle field + camera dolly + SplitType headline reveal (`revealHeadline()`) — currently auto-invoked on DOMContentLoaded; PLANNED CHANGE: stop auto-invoking, expose `window.MOTION.revealHero` for explicit call after real text is injected (see §23)
│       ├── reveal.js                      Generic scroll-into-view fade/slide reveal system, defers to `window.load`. PLANNED CHANGE: add per-element `dataset.revealBound` idempotency guard, expose `window.MOTION.refreshReveal` (see §23)
│       ├── parallax.js                    `[data-speed]` scroll-scrubbed translateY + `[data-float]` infinite drift. No re-entrancy guard today. PLANNED CHANGE: add `dataset.parallaxBound`/`dataset.floatBound` guards, expose `window.MOTION.refreshParallax` (see §23)
│       ├── tilt.js                        3D pointer-tilt for `[data-tilt]` elements. No re-entrancy guard today. PLANNED CHANGE: add `dataset.tiltAttached` guard, expose `window.MOTION.refreshTilt` (see §23)
│       ├── nav-motion.js                  Nav-specific motion (glass blur, active indicator)
│       ├── cursor.js                      Custom cursor follower
│       ├── magnetic.js                    Magnetic-pull hover effect for buttons
│       ├── gallery-filter.js              Type/Brand/Category filter bar — listens for `gallery:rendered`, calls window.GalleryView.setFilter() (no client-side filterHidden toggling)
│       ├── gallery-lightbox.js            Gallery lightbox viewer — already handles dynamic `.galleryCard` content, NEEDS NO CHANGES
│       ├── gallery-motion.js              Gallery masonry/hover motion — already handles dynamic content via MutationObserver/event, NEEDS NO CHANGES
│       ├── about-motion.js                About-page scroll reveals (scroll-into-view triggered, safe to hydrate content before scroll)
│       ├── contact-motion.js              Contact-page motion polish
│       ├── founder-testimonial.js         Founder cinematic reveal + testimonial carousel motion wrapper
│       └── vehicle-showcase.js            Bikes/cars brand-card 3D motion
│
├── data/                                  LEGACY static JSON "database" — this is what the whole backend migration is replacing. Still present for reference/diffing only; the live source of truth is now Postgres via Prisma.
│   ├── blogs.json, brands.json, faq.json, owner.json, packages.json,
│   │   services.json, settings.json, stastics.json (sic), testimonals.json (sic)
│   └── (Do not edit these to "fix" the site — they are no longer read by anything once §23 is complete. They exist purely as the historical content source that seed-public-content.js mined from.)
│
├── admin/                                  Admin CMS dashboard (separate mini-app, same vanilla-JS-no-build approach)
│   ├── login.html / forgot-password.html  Auth pages
│   ├── dashboard.html                      Landing/overview after login
│   ├── about.html, analytics.html, appointments.html, blogs.html,
│   │   brands.html, enquiries.html, faq.html, gallery.html,
│   │   hero-slides.html, leads.html, offers.html, owner.html,
│   │   packages.html, services.html, settings.html, statistics.html,
│   │   team.html, testimonials.html        One page per manageable resource/resource-group
│   ├── css/dashboard.css                   Admin-only styles
│   ├── assets/                             logo.png, logo-white.png, favicon.ico
│   ├── firebase/firebase-config.js         UNUSED leftover — Firebase is not the real auth system, ignore/do not wire in
│   ├── uploads/                            Local scratch dir referenced by upload flow (mostly empty — Cloudinary is the intended destination once configured)
│   └── js/
│       ├── api.js                          window.API shared client — token-refresh-aware fetch wrapper (see §9 for the auth contract this implements)
│       ├── auth.js                         Login page logic + the page-guard used by every other admin page
│       ├── cms-engine.js                   677-line generic CRUD-table + modal-form + toast engine — the heart of the admin dashboard; every *.js file below instantiates this with a per-resource config object instead of writing bespoke table/form code
│       ├── sidebar.js                      Shared sidebar nav include/active-state logic
│       ├── dashboard.js                    Overview page glue
│       └── about.js, analytics.js, appointments.js, blogs.js, brands.js,
│           enquiries.js, faq.js, forgot-password.js, gallery.js,
│           hero-slides.js, leads.js, offers.js, owner.js, packages.js,
│           services.js, settings.js, statistics.js, team.js,
│           testimonials.js                 One thin config-and-wire-up file per resource, built on cms-engine.js
│       (admin/js/testimonals.js — note the misspelling — was DELETED and
│        replaced by the correctly-spelled testimonials.js; if you see any
│        reference to the old misspelled filename, it is stale.)
│
└── backend/                                 REST API server
    ├── .env                                 Real secrets — gitignored, never commit
    ├── .env.example                         Template, see full var list in §18
    ├── package.json / package-lock.json
    ├── prisma/
    │   ├── schema.prisma                    Full data model — see §8 for the complete annotated schema
    │   ├── seed.js                          One-time SUPER_ADMIN bootstrap (creates the first Admin row; generates a random password if ADMIN_PASSWORD isn't set in .env, prints it once)
    │   ├── seed-public-content.js           One-time content migration: mines data/*.json + the old hardcoded JS arrays and inserts equivalent rows into every CMS table, idempotently (safe to re-run — uses upsert-on-natural-key or count()===0 guards). This is how the database got its real starting content. See §27 for full detail on what it seeded.
    │   └── migrations/                      4 migrations so far (see §8)
    └── src/
        ├── server.js                        Entry point — binds app.js to PORT
        ├── app.js                           Express app wiring: helmet, morgan, CORS, body parsers, cookie-parser, rate limiter, routes, notFound, errorHandler (in that exact order — order matters, errorHandler MUST be last)
        ├── config/
        │   ├── prisma.js                    Exports a single shared PrismaClient instance
        │   └── cloudinary.js                Cloudinary SDK config (inert until real credentials are set)
        ├── routes/                          One *.routes.js per resource — thin, built via routeFactory.js helpers (see §7)
        │   └── index.js                     Mounts every resource router under /api/<resource-path> — the definitive list of every API path prefix that exists (full list in §10)
        ├── controllers/                     One *.controller.js per resource — thin, built via crudFactory.js helpers (see §7)
        ├── services/
        │   └── auth.service.js               Full session lifecycle: login, refresh, logout, password reset, lockout logic
        ├── middleware/
        │   ├── auth.js                       protect (JWT bearer auth) + restrictTo(...roles)
        │   ├── validate.js                   Zod-schema request validator middleware factory
        │   ├── rateLimiter.js                apiLimiter, loginLimiter, forgotPasswordLimiter
        │   ├── upload.js                     multer config for image uploads
        │   ├── errorHandler.js                Central error-to-JSON-response formatter (must be last middleware)
        │   └── notFound.js                    404 catch-all (must be registered after all routes, before errorHandler)
        ├── utils/
        │   ├── crudFactory.js                 createCrudController / createSingletonController — see full annotated source in §7
        │   ├── routeFactory.js                createCrudRouter / createSingletonRouter / createPublicSubmissionRouter — see full annotated source in §7
        │   ├── AppError.js                     Custom operational-error class (statusCode + message)
        │   ├── catchAsync.js                   Wraps async route handlers so rejected promises reach errorHandler
        │   ├── jwt.js                           signAccessToken/verifyAccessToken/signRefreshToken/verifyRefreshToken
        │   ├── crypto.js                        generatePassword() + SHA-256 hashing helper (used for refresh-token-hash and password-reset-token-hash storage)
        │   ├── password.js                      bcrypt hash/compare wrappers
        │   └── logger.js                        Console-based logger, morgan's HTTP log sink
        └── validations/                        Zod schemas, grouped by domain (not 1:1 with resources)
            ├── content.schema.js                 slug, publishStatus, reorderSchema — shared primitives imported by the others
            ├── auth.schema.js
            ├── admin.schema.js
            ├── crm.schema.js                      Lead/Enquiry/Appointment schemas
            ├── gallery.schema.js
            ├── vehicle.schema.js                   Bike/Car brand+model schemas
            └── settings.schema.js                  ContactInfo/SocialMedia/WebsiteSettings/SeoSettings/AboutContent schemas
```

**Future folders that will be needed (not yet created):**
- `js/content/` — planned location for the new per-page content-loader
  scripts (`home.js`, `about.js`, `vehicles.js`, `gallery.js`, `contact.js`)
  that call `window.SiteAPI` and hydrate the DOM. See §23.
- A test directory (`backend/test/` or similar) once automated tests are
  introduced — none exist today.
- A `.github/workflows/` directory if/when CI is set up.
- An `uploads/` or asset-pipeline folder if Cloudinary gets real
  credentials and an actual image-optimization workflow is built out.

---

## 4. Complete Feature List

### Completed
**Frontend motion/design (100% done, predates and is independent of the
CMS work):**
- Vendor libraries wired sitewide (GSAP, ScrollTrigger, Lenis, SplitType,
  Three.js).
- Global micro-interaction layer (cursor follower, magnetic buttons,
  button hover-glow).
- Cinematic home hero (Three.js particles + scroll-driven camera dolly +
  SplitType headline reveal).
- Sitewide multi-layer scroll parallax + 3D depth reveal system.
- Gallery premium motion (masonry depth reveal, hover lift, light sweep,
  optional before/after slider), true masonry layout, category filter
  (All/Bikes/Cars), lightbox viewer.
- Services & packages: floating glass 3D-tilt card grids (replaced an
  earlier expanding-panel layout).
- Bikes & Cars brand showcase: 3D glass cards with orbiting ring,
  floating logo, hover-reveal model panel.
- Founder cinematic portrait reveal + signature draw + glassmorphism
  testimonial 3D carousel.
- About page: cinematic portrait curtain-wipe, animated timeline progress
  line, signature underline, glass 3D tilt value cards.
- Contact page interactive polish (animated map reveal, info-card hover,
  form focus glow, WhatsApp CTA pulse).
- Navigation polish (glass blur, animated active indicator).
- Cinematic loader (push/fade door-wipe transition tied to `window.load`).
- Multiple bug-fix passes: scroll black-flash, scroll lag/speed, dead
  reveal triggers, fixed-position buttons losing `position:fixed`,
  vehicle-card orbit-ring placement, gallery scroll lag, services-panel
  scroll-trigger breakage, founder-section layout gap, SplitType
  word-wrap bug, broken founder image path, image lazy-loading.

**Backend (100% done):**
- Full Express 5 + Prisma 6 + Postgres REST API covering 25+ resources
  (see §8 for the complete model list).
- Generic CRUD factory (`crudFactory.js`/`routeFactory.js`) — soft
  delete, restore, manual reordering, DRAFT/PUBLISHED status filtering,
  pagination, sorting, search, exact-match filters — shared across every
  resource instead of duplicated per-resource.
- Full custom JWT auth system: short-lived access token (15 min,
  in-memory on the client) + long-lived refresh token (30 days, httpOnly
  cookie) + per-session `RefreshToken` rows (list/revoke individual
  sessions) + account lockout after repeated failed logins + IP-based
  rate limiting on login/forgot-password + password-reset-token hashing.
- SUPER_ADMIN vs ADMIN role distinction with a `restrictTo()` middleware
  guard (currently only the admin-management resource is SUPER_ADMIN-only).
- Image upload/delete/replace endpoints (`POST`/`DELETE /api/uploads/image`)
  fully wired to a real, configured Cloudinary account — upload, delete,
  replace-cleanup, folder organization, automatic resizing, compression,
  WebP/format negotiation, and responsive `srcset` generation are all
  live (see §14). Every local `/images/**` reference across all
  image-bearing models has been migrated to a Cloudinary URL; Postgres
  stores only the resulting URL string per the "URLs only" requirement.
- 5 additional CRUD resources (`FounderFeature`, `AboutValue`,
  `TimelineItem`, `WhyChooseItem`, `PartnerLogo`) added so every
  previously-static decorative section (founder highlight cards, About's
  "Our Values" cards and "Our Journey" timeline, Home's "Why Choose Us"
  cards, the partner-logo marquee) is now fully CMS-managed — no section
  on the public site requires a code change to update.
- Full validation-schema coverage (Zod) for every resource, including a
  fix for a prior incomplete bulk `sed` edit that had left several
  validation files with broken imports (see §22).
- `AboutContent` and `SeoSettings` singleton resources (schema + service
  layer + controller + routes + validation) added specifically to support
  the about-page mission/vision copy and sitewide SEO defaults.
- One-time idempotent content-migration script
  (`seed-public-content.js`) that populated the database with real
  starting content mined from the legacy static site, so the database
  is never "blank" once the frontend switches to live data.

**Admin CMS dashboard (100% done):**
- Real login flow (replacing a hardcoded client-side password check) —
  `admin/js/auth.js` now calls the real `/api/auth/login` endpoint.
- Shared `admin/js/api.js` client with automatic access-token refresh via
  the httpOnly cookie and a one-time silent retry on 401.
- A generic data-table + modal-form + toast-notification CMS engine
  (`admin/js/cms-engine.js`, 677 lines) instantiated across 25 admin
  modules — list/search/sort/paginate, create/edit modal forms, soft
  delete + restore (trash view), drag-or-button-based manual reordering
  where applicable, image upload integration, publish-status toggling.
- Every admin page (about, analytics, appointments, blogs, brands,
  enquiries, faq, gallery, hero-slides, home-extras, leads, offers, owner,
  packages, services, settings, statistics, team, testimonials) connected
  to its real backend resource — no more hardcoded admin content anywhere.
  `admin/home-extras.html` (new) manages Why-Choose-Us items and partner
  logos; `admin/owner.html` and `admin/about.html` each gained a second/
  third `CMS.DataTable` for founder features and About's values/timeline
  respectively, alongside their existing singleton forms.
- Optional image fields can now be explicitly cleared (not just replaced)
  from the CMS: `cms-engine.js` renders a "Remove image" button for any
  non-required image field, and sends an explicit `null` (not `undefined`)
  so Prisma actually nulls the column — every optional image-bearing Zod
  schema field was audited and given `.nullable()` to allow this.

### Completed (this section was "Partially Completed" earlier in this
same project phase — now fully done and live-verified, see §28)
**Public site → live API data migration:**
- ✅ `js/api.js` public-site API client (`window.SiteAPI`), included on
  every public page, consumed by per-page content loaders. Now also
  provides: in-memory GET request caching + de-duplication (cleared every
  page load, so admin edits still always show after a refresh), automatic
  exponential-backoff retry for transient network/5xx failures (never for
  4xx, never for non-GET requests), and a uniform `{ data, error }`
  resolution contract on every method so callers can tell "legitimately
  empty" apart from "the fetch failed."
- ✅ Motion-file safety patches (idempotency guards + explicit refresh
  hooks on `tilt.js`/`reveal.js`/`parallax.js`/`hero-scene.js`).
- ✅ Per-page content-loader scripts (`js/content/home.js`, `about.js`,
  `vehicles.js` for bikes+cars, `contact.js`, `gallery-chrome.js`,
  `shared.js`). Every repeated-list section (services, packages,
  testimonials, blog, FAQ, brand grids, featured-project rows, founder
  features, why-choose-us cards, partner-logo marquees, the gallery grid)
  now goes through a shared skeleton → success/empty/error(+retry) state
  machine (`SiteContent.renderSection`/`renderRows`) instead of silently
  showing stale static markup on failure.
- ✅ HTML changes on all six public pages: new `<script>` tags, a
  `.dataLoading` shimmer utility plus `.skeletonBlock`/`.sectionState`
  CSS in `css/motion.css` for in-flight/error/empty sections.
  `gallery.html` previously loaded *no* content-loader script at all —
  its WhatsApp button, social links, and footer copyright were dead
  hardcoded text; it now loads `shared.js` + `gallery-chrome.js` like
  every other page.
- ✅ Sitewide footer copyright (business name + year) was hardcoded
  identically on all six pages; now wired from `WebsiteSettings.siteName`
  + `new Date().getFullYear()` via `SiteContent.wireFooterCopyright`.
- ✅ Real `SiteAPI.submitLead()`-backed contact form with inline
  success/error messaging (`js/validation.js`), no `alert()`.
- ✅ `js/model-galleries.js`'s hardcoded `MODEL_GALLERIES` retired;
  `js/gallery.js` now fetches `/api/gallery-images` directly, with the
  same skeleton/error/retry treatment and Cloudinary `srcset`s.
- ✅ `testimonial.js`/`faq.js` rewritten as safely re-invocable named
  functions.
- ✅ The five previously-undocumented "no backend model" decorative
  sections (founder feature cards, About's Our Values cards and Our
  Journey timeline, Home's Why-Choose-Us cards, the partner-logo
  marquee) now have real backend models and admin CMS pages — see §4's
  Backend/Admin bullets above. Nothing on the public site requires a
  code change to update business content anymore.

**Optimistic UI — considered, deliberately not applied to the one
real mutation on the public site:** the contact form is the only
state-changing action a public visitor performs. True optimistic UI
(show success immediately, roll back on failure) was rejected for it —
for a lead-generation business, a visitor who's shown a false "sent!"
message and walks away on a backend hiccup represents a permanently
lost lead with no recovery path, which is a worse outcome than the
current pessimistic (wait-for-confirmation) flow's slightly slower
perceived response. The admin dashboard's drag-to-reorder already *is*
optimistic (the row moves before the PATCH confirms, reverting via
reload on failure) and was left as-is.

### Not Started
- Automated test suite (unit/integration/e2e) — none exists.
- CI/CD pipeline.
- Production hosting/deployment (no host chosen yet).
- Transactional email (password-reset emails are not actually sent).
- SMS notifications.
- Site analytics (third-party, e.g. GA4) on the public site.
- Internationalization (site is English-only, single locale).

### Future Enhancements (not committed, ideas only — see §25)
- Per-page SEO overrides (currently `SeoSettings` is a single sitewide
  row — no per-page meta title/description).
- Multi-admin granular permissions beyond the current 2-role system.
- Customer-facing accounts (currently there are none — Lead/Enquiry/
  Appointment are anonymous form submissions, not user accounts).
- A real booking/scheduling calendar UI for `Appointment` (currently it's
  just a CRUD list in the admin; there's no calendar view or
  conflict-detection logic).

---

## 5. Page-by-Page Breakdown

For each public page below: purpose, current static sections (with class
names so you can find them instantly), what data each section needs to
become dynamic, and animation/SEO/responsive notes. Admin pages are
covered separately in §11 since they're structurally uniform (cms-engine
instances), not bespoke per page.

### `index.html` (Home) — 1330 lines
**Purpose:** primary landing page — brand intro, services overview,
package pricing, social proof, lead capture funnel entry points.

**Sections (top → bottom), static class names, and target data source:**
| Section | Class | Current state | Target API |
|---|---|---|---|
| Hero | `.hero-slide` (×2 layers, crossfade), `.heroOverlay` (span/h1/p/`.heroCta`) | Hardcoded 7-image array in `js/slider.js`; headline text static in HTML | `SiteAPI.heroSlides()` |
| Founder | `.founderSection` → `.founderLeft` (static narrative + 3 `.founderFeatures` cards), `.founderRight` (`.founderPortrait img`, `.founderName`, title span, `.socialIcons`) | Portrait/name/title/socials hardcoded; the 3 founderFeatures cards have no backend model and **stay static by design** | `SiteAPI.founder()` for the right column only |
| Services | `.serviceShowcase` — 6 hardcoded `.serviceCard3D` | Fully hardcoded | `SiteAPI.services()` |
| Packages | `.packageSection` — 3 hardcoded `.packageCard` | Fully hardcoded | `SiteAPI.packages()` |
| Featured Projects | `.projectsSection` — 3 `.projectRow` | Fully hardcoded | `SiteAPI.galleryImages()` filtered `isFeatured=true` |
| Partners | `.partnerSection` — brand-logo marquees | Fully hardcoded | **Stays static — explicitly out of CMS scope per design decision** |
| Why Us | `.whySection` — 1 big counter + 4 `.whyItem` | Counter target numbers hardcoded | `SiteAPI.siteStatistics()` for the counter; the 4 `.whyItem` cards have no backend model, **stay static** |
| Testimonials | `.testimonialSection` — 3 `.testimonialCard` + dots | Hardcoded | `SiteAPI.testimonials()` |
| Blog | `.blogSection` — 1 `.featuredBlog` + 2 `.smallBlog` | Hardcoded | `SiteAPI.blogs()` |
| FAQ | `.faqSection` — 3 `.faqItem` | Hardcoded | `SiteAPI.faqs()` |
| Contact | `.contactSection` — `.contactInfo` boxes + map iframe | Hardcoded | `SiteAPI.contactInfo()` |
| Footer | services list, social icons | Hardcoded | `SiteAPI.services()` (list only) + `SiteAPI.socialMedia()` |

**Animations to preserve exactly:** hero Three.js particle field +
SplitType char-split headline reveal (`hero-scene.js`), founder portrait
curtain reveal (`founder-testimonial.js`), service/package 3D tilt
(`tilt.js`), scroll parallax on hero/partner layers (`parallax.js`),
counter count-up (`counter.js`), testimonial 3D carousel rotation,
sitewide scroll-reveal (`reveal.js`).

**Business logic:** none beyond display + the contact form's lead
submission (→ `SiteAPI.submitLead()`).

**Responsive/SEO/Perf:** existing responsive breakpoints in
`style.css`/`motion.css` must not be touched. SEO meta tags are currently
static `<head>` tags — once `SeoSettings` is wired, home page meta could
optionally pull from it (not required by task scope, lower priority).
Performance: images are already lazy-loaded per the dc8c16e QA pass —
new dynamically-injected `<img>` elements must replicate the same
`loading="lazy"` attribute pattern.

### `about.html` — 241 lines
**Purpose:** company story, founder bio, stats, team, values, timeline,
CTA.

| Section | Class | Current state | Target API |
|---|---|---|---|
| Hero | `.aboutHero` | Static text | `SiteAPI.aboutContent()` (heading/subheading) |
| Intro | `.aboutIntro` → `.aboutBlock` (text), `.aboutImage`/`.aboutPortrait img` | Static | `SiteAPI.aboutContent()` (missionTitle/missionText/visionTitle/visionText/image) |
| Stats | `.aboutStats` — 4 `.valueCard` with `data-count` | Hardcoded numbers | `SiteAPI.siteStatistics()` |
| Values | `.aboutValues` — 4 static cards | Hardcoded, no model | **Stays static** |
| Timeline | `.aboutTimeline` — 4 static items | Hardcoded, no model | **Stays static** |
| Team | `.aboutTeam` → `.teamCard` (`.teamPortrait img`, `.founderName`, role, bio, `.socialIcons`) | Hardcoded | `SiteAPI` needs a `teamMembers()` method added (backend route `/team-members` already exists, just not yet in `js/api.js` — see §23 gap) |
| CTA | `.aboutCta` | Static | Static (no data need identified) |
| Footer | same as index.html | Hardcoded | Same footer wiring as home |

**Animations to preserve:** portrait curtain-wipe reveal, animated
timeline progress line, signature underline draw, glass 3D tilt on value
cards (`about-motion.js`, `tilt.js`).

### `contact.html` — 218 lines
**Purpose:** lead capture form + business info + map.

| Section | Class | Current state | Target API |
|---|---|---|---|
| Form | `.contactForm`, `onsubmit="return validateForm()"` | Fake `alert()`-based fake validation in `js/validation.js`, no real submission | Replace with async `SiteAPI.submitLead()` call, real success/error UI, no `alert()` |
| Sidebar | `.contactSidebar` → `.infoBox` ×5 | Hardcoded phone/whatsapp/email/address/hours | `SiteAPI.contactInfo()` |
| Map | iframe | Hardcoded embed URL | `SiteAPI.contactInfo().mapEmbed` |
| Footer | same as index.html | Hardcoded | Same footer wiring |

**Business logic:** form fields likely map to the `Lead` model
(`name, email, phone, message, vehicleType?, serviceInterest?, source?`)
— confirm exact field names against `crm.schema.js`'s lead-create schema
before wiring (not yet independently re-verified in this handoff pass).

### `gallery.html`
**Purpose:** browsable photo gallery, filterable by vehicle
type/brand/category, with lightbox viewing.

**Current state (fully API-driven, server-side combinable filtering):**
`js/gallery.js` queries `SiteAPI.galleryImages({ type, bikeBrandId,
carBrandId, categoryId, page, limit })` — every filter combination is
one server request, never client-side `.filterHidden` toggling.
`js/motion/gallery-filter.js` owns building the Type pills + Brand
select (cascading on Type) + Category select, and calls
`window.GalleryView.setFilter(patch)` (exposed by gallery.js) on every
change. Pagination is infinite-scroll (IntersectionObserver on the
"Load More" button, which also works as a plain click target without
JS). `#galleryBrandBanner` shows the selected brand's `banner` image
when one is set in the admin.

Per-model deep links from bikes.html/cars.html now use real
`bikeModelId`/`carModelId` UUIDs (via `sessionStorage`
`galleryModelId`/`galleryModelType`/`galleryModelLabel`, set by
`openModelGallery(modelId, modelType, label)` in
`js/model-galleries.js`) instead of the old slug-based lookup — the
filter bar is hidden in this mode, and "View All Projects" resets back
to the aggregated view in-place (no page reload).

`js/motion/gallery-motion.js` (before/after slider, depth reveal, tilt)
and `js/motion/gallery-lightbox.js` needed **zero changes** — the
before/after slider auto-wires onto any `.galleryCard[data-before]
[data-after]` (which gallery.js sets from `beforeImage`/`afterImage`),
and the lightbox's `:not(.filterHidden)` check is always satisfied now
that the DOM only ever contains the server-filtered set.

### `bikes.html` / `cars.html`
**Purpose:** brand catalog — pick a brand, see its models, jump into that
model's gallery.

| Section | Class | State |
|---|---|---|
| Hero | `.bikeHero` / `.carHero` | Static (no model) |
| Intro | `.introSection` | Static (no model) |
| Brand grid | `.brandSection` — `.brandCard3D` with `.brandModelsOverlay` links | `SiteAPI.bikeBrands()` / `SiteAPI.carBrands()`, client-filtered to `status === "PUBLISHED"` models. Each model link carries the model's real UUID + label via `data-model-id`/`data-model-label` and a delegated click handler calling `openModelGallery(id, type, label)` — no inline onclick, no slug |
| Featured Projects | `.featuredProjects` — 3 `.projectRow` | `SiteAPI.galleryImages({ type, isFeatured: true, limit: 3 })`; each row links to that item's specific model gallery when `bikeModelId`/`carModelId` is set, else to the general gallery |
| Partners | `.partnerSection` | Static (same as home) |
| Why Us | `.whySection` | `SiteAPI.siteStatistics()` |

**Animations preserved:** 3D glass brand cards with orbiting ring,
floating logo, hover-reveal model panel (`vehicle-showcase.js`,
`tilt.js`) — untouched by the data-source rewrite.

---

## 6. Complete UI/UX Design System

**Important caveat:** this project does **not** use a CSS custom-property
("design token") system. `css/variables.css` exists as a file name but is
effectively empty (1 line) — grepping the entire `css/` directory for
`--` custom-property declarations returns nothing. Every color, spacing,
and font value is a hardcoded literal directly in `style.css`/`motion.css`.
**Do not assume a token system exists when making style changes** — you
must edit the literal values in place, or introduce a token system
yourself if asked to (that would be a deliberate refactor, not a "use the
existing system" task).

**Typography:** `Poppins` (Google Fonts, weights 300/400/500/700),
applied via `font-family: 'Poppins', sans-serif;` near the top of
`style.css`. No secondary/display typeface — Poppins is used everywhere.

**Color palette (extracted by frequency from `style.css`'s literal hex
values — there is no single source-of-truth swatch list, this is the
closest approximation):**
- Near-black backgrounds/text: `#111`, `#1a1a1a`, `#1d1d1d`, `#222`
  (dominant dark theme — this is a dark-mode-by-default design, not a
  light site with a dark-mode toggle).
- Grays for secondary text/borders: `#aaa`, `#999`, `#bbb`, `#333`,
  `#2a2a2a`, `#ddd`, `#ccc`, `#888`, `#666`, `#555`, `#444`.
- White: `#fff` (sparingly — accents/highlights, not the dominant
  background).
- Accent/brand red (used for CTAs, highlights, active states):
  `#cc0000`, `#d10000`, `#ce1e1e`, `#a00000` — a cluster of similar reds
  rather than one canonical hex, suggesting **slightly inconsistent reuse
  of an intended single brand-red** rather than an intentional multi-red
  palette. If asked to consolidate the design system, this is the most
  likely actual inconsistency to fix — but that is out of scope unless
  the user requests it.
- There is **no light/dark mode toggle or strategy** — the site has one
  fixed dark visual theme throughout.

**Spacing/Grid:** no documented spacing scale (no 4px/8px grid system
encoded as variables) — spacing values are ad hoc per-component in
`style.css`. CSS Grid and Flexbox are both used throughout for layout
(brand cards, service cards, gallery masonry); exact grid-template values
are component-local, not globally tokenized.

**Components (all are bespoke hand-written CSS classes, not a component
library):**
- **Cards:** `.serviceCard3D`, `.packageCard`, `.brandCard3D`,
  `.testimonialCard`, `.teamCard`, `.valueCard`, `.galleryCard` —
  glassmorphism style (semi-transparent backgrounds, backdrop blur,
  subtle border), most have `[data-tilt]` for the 3D pointer-tilt effect.
- **Buttons:** `.heroCta` and similar CTA buttons — hover-glow + magnetic
  pull (`magnetic.js`) on desktop, plain tap target on touch (tilt/magnetic
  effects are disabled under `window.MOTION.isTouch`).
- **Forms/Inputs:** the contact form (`.contactForm`) uses plain styled
  `<input>`/`<textarea>` elements with a focus-glow effect
  (`contact-motion.js`). No dropdown/select-heavy UI on the public site.
- **Dropdowns:** not used on the public site beyond native form elements
  if any exist in the contact form — re-verify `contact.html` directly if
  building dropdown-dependent features.
- **Tables:** public site has none. Admin dashboard's data tables are
  the core UI of `cms-engine.js` (see §11) — generic sortable/paginated
  HTML tables, styled in `admin/css/dashboard.css`.
- **Dialogs/Modals:** admin-only — `cms-engine.js`'s modal system (create/
  edit forms open in an overlay modal, confirmation dialogs for
  delete/restore). The public site has a lightbox "dialog" for gallery
  images (`gallery-lightbox.js`) but no form modals.
- **Loading States:** the cinematic full-page `loader.js` covers initial
  page load. **Per-section skeleton loaders for async-fetched content do
  not exist yet anywhere on the public site** — these are required new
  work for §23 (the task explicitly calls for "loading states, skeleton
  loaders"). No existing skeleton CSS pattern to reuse; will need to be
  designed fresh, ideally matching each section's card shape (e.g. a
  `.serviceCard3D.skeleton` variant with a shimmer animation) rather than
  a generic spinner, to avoid layout shift when real content swaps in.
- **Empty/Error States:** none exist yet on the public site (no content
  has ever failed to load, because none of it is dynamic yet). The
  `js/api.js` client's fail-soft design (returns `[]`/`null`, never
  throws past its own boundary) means callers MUST render *something*
  reasonable for the empty case — this needs new UI, not reuse of
  existing empty-state markup (there isn't any). The admin dashboard's
  `cms-engine.js` does have an empty-state pattern for "no rows" in a
  table — that could be referenced for visual language consistency but
  is not directly reusable (different DOM shape).
- **Icons:** the `images/icons/` directory is empty — icons in this
  project are likely inline SVG or icon-font glyphs embedded directly in
  HTML; re-check actual markup before assuming a particular icon system.
- **Illustrations:** none — all imagery is photography (vehicle/wrap
  photos), no illustration style to maintain.

**Animation/Transition system (this IS the actual sophisticated part of
the design system — see §3's `js/motion/` breakdown for the full file
list):**
- **GSAP** drives essentially all scroll-triggered animation
  (`ScrollTrigger` plugin) — reveals, parallax, pinning, card tilts'
  underlying transform writes.
- **No Framer Motion** — this is not a React project, Framer Motion is
  not used or applicable.
- **Lenis** provides the smooth-scroll feel; GSAP's `ScrollTrigger.update()`
  is called on every Lenis scroll tick (`js/motion/core.js`) to keep
  scroll-triggered animations in sync with the smoothed scroll position.
- **Hover effects:** 3D pointer-tilt (`tilt.js`), magnetic button pull
  (`magnetic.js`), custom cursor follower (`cursor.js`), card light-sweep
  on gallery hover (`gallery-motion.js`).
- **Scroll effects:** multi-layer parallax (`parallax.js`,
  `[data-speed]`/`[data-float]` declarative attributes), generic
  scroll-into-view reveal (`reveal.js`), pinned scroll-driven hero camera
  dolly (`hero-scene.js`'s `initScrollTransition()`).
- **Snap scrolling:** not used anywhere in this project — confirmed no
  `scroll-snap` CSS or GSAP snap config found in the read files.
- **Micro-interactions:** button hover-glow, magnetic pull, animated nav
  active-indicator, WhatsApp CTA pulse, signature-draw SVG animation on
  the founder/about sections.
- **Reduced-motion handling:** `window.MOTION.reducedMotion` (from
  `prefers-reduced-motion: reduce`) is checked and respected by
  `tilt.js`, `parallax.js`, `loader.js`, and presumably others — any new
  motion code added in §23 must check this flag the same way, not
  introduce a new pattern.
- **Touch handling:** `window.MOTION.isTouch` (from a
  `(hover: none), (pointer: coarse)` media query) disables pointer-only
  effects like tilt — preserve this pattern for any new interactive
  motion code.

**Design philosophy:** cinematic/premium "showroom" feel over a dark
theme — heavy use of glassmorphism, 3D depth via tilt/parallax, and
choreographed scroll-driven reveals, intended to feel more like a luxury
automotive brand site than a typical small-business brochure page. The
explicit project constraint ("do not redesign," "preserve all
animations") means this aesthetic is locked — any future visual changes
should be proposed to the user, not assumed.

---

## 7. Backend Architecture

**Architecture style:** a conventional layered REST API — 
`routes → middleware (auth/validate) → controller → (Prisma) model` —
made uniform across ~25 resources via two shared factory modules instead
of being hand-rolled per resource. This is the single most important
architectural fact about the backend: **do not write a bespoke
controller/router for a new simple CRUD resource — extend the factories
or follow the exact pattern of an existing resource that uses them.**

### `crudFactory.js` (full source, `backend/src/utils/crudFactory.js`)
Exports two factories:

**`createCrudController(model, options)`** — given a Prisma model
delegate (e.g. `prisma.heroSlide`) and an options object, returns
`{ list, getOne, create, update, remove, restore?, reorder? }` handlers:
- `options.name` — human-readable name for error messages.
- `options.softDelete` (default `true`) — whether the model has a
  `deletedAt` column; if true, `remove` sets `deletedAt` instead of
  hard-deleting, and a `restore` handler is added.
- `options.hasStatus` (default `true`) — whether the model has a
  `status` (DRAFT/PUBLISHED) column; if true, `?status=` query filtering
  is enabled in `list`.
- `options.reorderable` (default `false`) — whether to expose a
  `reorder` handler (PATCH `/reorder`, takes `{ items: [{id, order}] }>`,
  applies all updates in one Prisma `$transaction`).
- `options.searchFields` — string fields eligible for `?search=`
  (case-insensitive `contains` OR-matched across all listed fields).
- `options.sortableFields` — fields the client may sort by via
  `?sortBy=&sortOrder=` (falls back to `options.defaultOrderBy`,
  default `{ order: "asc" }`, if the requested field isn't allow-listed
  — this is a deliberate security/correctness guard against arbitrary
  column sorting).
- `options.include` — Prisma `include` for nested relations (e.g.
  `BikeBrand` includes `models`).
- `options.filterFields` — extra exact-match query filters beyond
  status/search (e.g. `categoryId`, `type`), each optionally typed
  `"string"` or `"boolean"`.
- `list` supports pagination (`?page=&limit=`, capped at 100/page) but
  pagination is **optional** — if no `limit` query param is given, it
  returns the full unpaginated set (this is intentional, since most
  public-site list calls want "give me everything" rather than paging
  through a small content set).
- Every list response shape: `{ status: "success", count, total, data,
  [page, pages if paginated] }`.
- Every single-record response shape: `{ status: "success", data }`.

**`createSingletonController(model, defaults)`** — for true one-row
config models (`ContactInfo`, `WebsiteSettings`, `SiteStatistic`,
`SeoSettings`, `AboutContent`): `get` does `findFirst()` and creates the
row from `defaults` on first access if none exists (so these endpoints
are **never** 404 — they self-heal an empty table); `update` does the
same get-or-create then `update()`. No list/delete/status/search
semantics apply — there is conceptually never more than one row.

### `routeFactory.js` (full source, `backend/src/utils/routeFactory.js`)
Exports three factories, each producing an `express.Router`:

**`createCrudRouter(controller, options)`** — standard resource:
`GET /` and `GET /:id` are public by default (`options.publicRead`
defaults to `true` — set `false` to require admin auth even for reads);
`POST /`, `PATCH /:id`, `DELETE /:id` always require `protect`
(admin JWT); `PATCH /reorder` (registered **before** `/:id` — Express
route-matching order matters, a wildcard `/:id` would otherwise swallow
the literal `/reorder` path) and `PATCH /:id/restore` are added only if
the controller exposes those handlers. `validate(schema)` middleware is
inserted for create/update only if a schema was passed.

**`createSingletonRouter(controller, options)`** — `GET /` public by
default, `PUT /` admin-only.

**`createPublicSubmissionRouter(controller, options)`** — for
`Lead`/`Enquiry`/`Appointment`: `POST /` is **public** (anyone can submit
a contact/enquiry/appointment form, no auth), every other verb
(`GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`, `PATCH /:id/restore`)
requires `protect` — only admins can view/triage submissions.

### `app.js` middleware order (this exact order matters and must not be reshuffled)
1. `helmet()` — security headers.
2. `morgan` — HTTP request logging → `logger.js`.
3. `cors()` — origin allow-list from `CORS_ORIGIN` env (comma-separated),
   falling back to `origin: true` (reflect any origin) if the env var is
   empty — **this is why the public site can call the API cross-origin
   in dev without any CORS config on the frontend side.** `credentials: true`
   is set so the refresh-token cookie can be sent cross-origin.
4. `express.json({ limit: "10mb" })` / `express.urlencoded(...)` — body
   parsers.
5. `cookieParser()` — needed for refresh-token cookie reads.
6. `apiLimiter` mounted on `/api` — general rate limiting for every API
   call.
7. `routes` mounted on `/api` — the actual resource routers (see
   `routes/index.js`, full path list in §10).
8. `notFound` — 404 catch-all for anything that didn't match a route.
9. `errorHandler` — central error-to-JSON formatter, **must be the very
   last middleware registered**.

### Controllers / Routes / Validation — naming convention
Every resource follows the pattern `<name>.controller.js` /
`<name>.routes.js`, and validation schemas are grouped by **domain**
rather than 1:1 with resources (`content.schema.js` holds shared
primitives like `slug`/`publishStatus`/`reorderSchema`; `crm.schema.js`
holds Lead/Enquiry/Appointment; `vehicle.schema.js` holds Bike/Car brand
+ model; `settings.schema.js` holds the 5 singleton config schemas).
**When adding a new resource, decide which existing `*.schema.js` file it
domain-fits into rather than always creating a new file.**

### Error Handling
`AppError` (statusCode + message) thrown anywhere inside a `catchAsync`-
wrapped handler is caught and formatted by `errorHandler.js` into a
consistent JSON error shape. `catchAsync` is applied to **every** handler
produced by `crudFactory.js` and to custom handlers in
`auth.controller.js`/`upload.controller.js` etc. — this is the project's
only error-handling pattern; do not introduce try/catch blocks inside
route handlers when `catchAsync` already covers the rejection path.

### Caching
**None implemented.** No Redis, no in-memory response cache, no
`Cache-Control` header strategy beyond whatever Express/Helmet defaults
apply. Every API call hits Postgres directly via Prisma. This is
acceptable at current scale (a single small-business site) but is a
known scaling gap if traffic grows significantly (see §16).

### Logging
`morgan` (HTTP access log, format `"dev"` in development /
`"combined"` in production) is piped into `logger.js`'s `info()` method
rather than printing directly — `logger.js` is a thin console wrapper,
not a structured/leveled logging library (no Winston/Pino). No log
rotation, no external log shipping.

### File Uploads / Image Processing
`multer` (`middleware/upload.js`) parses `multipart/form-data` into
memory/disk (verify exact storage config in `upload.js` before relying
on it for large files), then `upload.controller.js` hands the file to
the Cloudinary SDK (`config/cloudinary.js`) for the actual store-and-CDN
step. **Image processing/optimization (resizing, format conversion) is
whatever Cloudinary does automatically on upload** — there is no custom
Sharp/ImageMagick pipeline in this codebase. Since Cloudinary credentials
are blank, this entire path is currently non-functional end-to-end in
this environment (the multer parsing presumably works; the Cloudinary
API call would fail without credentials — not independently re-tested in
this handoff pass, flagged for verification before relying on it).

### Database Access Layer / ORM
Prisma 6, single shared `PrismaClient` instance exported from
`config/prisma.js` and imported wherever needed (`crudFactory.js`,
`auth.js` middleware, etc.) — **never instantiate a second `PrismaClient`
elsewhere**, that would exhaust connection pool slack unnecessarily.

### API Design
RESTful, resource-per-path, JSON request/response bodies, consistent
`{ status, data, ... }` envelope (see crudFactory detail above). No
GraphQL, no RPC-style endpoints, no API versioning prefix (`/api/...`,
not `/api/v1/...` — if versioning is ever needed, that's a deliberate
future decision, not an existing convention to match).

---

## 8. Database Design

PostgreSQL via Prisma, 4 migrations applied so far:
`20260628182900_init`, `20260628190203_redesign_full_schema`,
`20260629020934_add_auth_security_fields`,
`20260629023641_cms_status_about_seo`. Conventions (from the schema's own
header comment, preserved here verbatim because they encode real
intent): primary keys are native Postgres UUIDs
(`@id @default(uuid()) @db.Uuid`); every model has `createdAt`/`updatedAt`;
admin-managed content models support soft delete via nullable
`deletedAt` (`@@index([deletedAt])` keeps active-row queries fast);
singleton config models (`ContactInfo`, `SocialMedia`, `WebsiteSettings`,
and by extension `SeoSettings`/`AboutContent`/`SiteStatistic`) are
hard-delete-only with no soft delete, since there's no "trash" concept
for site configuration; field-level validation (string length, email
format, rating 1–5, etc.) lives in the Zod layer, not in Prisma schema
syntax (Prisma has no CHECK-constraint/regex syntax).

### Enums
- `VehicleType`: `BIKE`, `CAR`.
- `LeadStatus`: `NEW`, `CONTACTED`, `CONVERTED`, `LOST`, `CLOSED`.
- `LeadActivityType`: `NOTE`, `EMAIL`, `CALL`, `STATUS_CHANGE`,
  `ASSIGNMENT`.
- `EnquiryStatus`: `PENDING`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`.
- `AppointmentStatus`: `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`,
  `NO_SHOW`.
- `SocialPlatform`: `INSTAGRAM`, `FACEBOOK`, `YOUTUBE`, `TWITTER`,
  `LINKEDIN`, `TIKTOK`, `WHATSAPP`.
- `AdminRole`: `SUPER_ADMIN`, `ADMIN`.
- `PublishStatus`: `DRAFT`, `PUBLISHED`.

### Authentication models
**`Admin`** — `id, email (unique), password (bcrypt hash), name, role
(AdminRole, default ADMIN), isActive (default true), lastLoginAt,
failedLoginAttempts (default 0), lockedUntil, passwordResetToken (SHA-256
hash, never the raw token), passwordResetExpires, passwordChangedAt,
refreshTokens (relation), createdAt, updatedAt`. Indexes: `[isActive]`,
`[passwordResetToken]`. Purpose: the only "user" table in this system —
there are no customer accounts. Example record (illustrative, not real
data): `{ email: "owner@360wraps.com", role: "SUPER_ADMIN", isActive: true }`.

**`RefreshToken`** — `id, tokenHash (unique, SHA-256 of the raw refresh
token), userAgent, ip, expiresAt, revokedAt, createdAt, adminId (FK →
Admin, onDelete: Cascade)`. Indexes: `[adminId]`, `[expiresAt]`. Purpose:
one row per issued refresh token — enables real session management
(list/revoke individual sessions, revoke-all-on-password-change) that a
purely stateless JWT cannot provide. The raw token only ever lives in the
admin's httpOnly cookie.

### Home / Hero
**`HeroSlide`** — `id, title, subtitle?, image, ctaText?, ctaLink?, order
(default 0), status (PublishStatus, default PUBLISHED), deletedAt,
createdAt, updatedAt`. Indexes: `[status, order]`, `[deletedAt]`.
Source: `index.html` `.hero-slide` rotation. Currently 7 rows seeded
(matches the original `js/slider.js` 7-image array).

**`Founder`** — `id, name, title, bio, image, facebook?, youtube?,
linkedin?, instagram?, order (default 0), status, deletedAt, createdAt,
updatedAt`. Indexes: `[status, order]`, `[deletedAt]`. Source: `data/owner.json`
+ About page founder section. 1 row seeded (Aravind's bio).

### Services
**`ServiceCategory`** — `id, name, slug (unique), description?, order,
status, deletedAt, createdAt, updatedAt` + `services` relation. Indexes:
`[status, order]`, `[deletedAt]`.

**`Service`** — `id, slug (unique), name, image, description, price?
(Int, rupees), currency (default "INR"), order, status, deletedAt,
createdAt, updatedAt, categoryId? (FK → ServiceCategory, onDelete:
SetNull)` + `enquiries`/`appointments` relations. Indexes: `[categoryId]`,
`[status, order]`, `[deletedAt]`. Source: `data/services.json`. 6 rows
seeded.

**`Package`** — `id, slug (unique), name, price (Int), currency (default
"INR"), popular (Boolean, default false), features (String[]), status,
deletedAt, createdAt, updatedAt`. Indexes: `[status]`, `[deletedAt]`.
Source: `data/packages.json`. 3 rows seeded.

### Gallery (relationally redesigned — no more slug-matching)
**`GalleryCategory`** — `id, name, slug (unique), order, status,
deletedAt, createdAt, updatedAt` + `galleries` relation.

**`Gallery`** — `id, title (String, required), description?, afterImage
(String, required), beforeImage? (String — wires automatically into the
existing before/after slider in js/motion/gallery-motion.js via
data-before/data-after attributes), type (VehicleType), isFeatured
(default false), status, order, deletedAt, createdAt, updatedAt,
categoryId? (FK → GalleryCategory, onDelete: SetNull), bikeBrandId? (FK →
BikeBrand), bikeModelId? (FK → BikeModel), carBrandId? (FK → CarBrand),
carModelId? (FK → CarModel — all four onDelete: SetNull)`. Indexes:
`[categoryId]`, `[type, status]`, `[isFeatured]`, `[deletedAt]`,
`[bikeBrandId]`, `[bikeModelId]`, `[carBrandId]`, `[carModelId]`.

The original schema (`image`/`caption`/`brandModel` string-slug fields)
was replaced in a two-phase migration
(`20260629152122_gallery_relations_and_brand_banners` added the new
nullable columns alongside the legacy ones;
`backend/prisma/migrate-gallery-relations.js` backfilled all 132 existing
rows by resolving each row's `brandModel` slug against the live
BikeModel/CarModel tables; `20260629153401_drop_gallery_legacy_columns`
then dropped `image`/`caption`/`brandModel` and tightened
`title`/`afterImage` to `NOT NULL`). Re-run the backfill script is safe/
idempotent if ever needed against a similar legacy dataset again — it's
kept in `backend/prisma/` for reference even though the legacy columns
are now gone.

Generic **bulk-delete** (`POST /gallery-images/bulk-delete`, body
`{ ids: [...] }`) was added to `crudFactory.js` as an opt-in
`bulkDeletable` flag — any resource can adopt it, not just Gallery.
Gallery additionally has a dedicated **bulk-upload** endpoint (`POST
/gallery-images/bulk-upload`, multipart `images[]` + shared metadata
fields) that uploads each file to Cloudinary and creates one Gallery row
per file, reporting per-file success/failure rather than aborting on the
first bad file.

### Vehicle Brands — Bikes
**`BikeBrand`** — `id, name, slug (unique), logo, banner? (shown on
gallery.html's brand-filtered header when that brand is selected in the
gallery filter bar), order, status, deletedAt, createdAt, updatedAt` +
`models`/`galleryImages` relations. 6 rows seeded.

**`BikeModel`** — `id, name, slug, image?, order, status, deletedAt,
createdAt, updatedAt, bikeBrandId (FK → BikeBrand, onDelete: Cascade)` +
`galleryImages` relation. Unique constraint: `[bikeBrandId, slug]` (slug
only needs to be unique *within* a brand, not globally — e.g. two
different brands could each have a model slugged "sport"). Indexes:
`[bikeBrandId]`, `[deletedAt]`.

### Vehicle Brands — Cars
**`CarBrand`** / **`CarModel`** — structurally identical to the Bike
pair above (including the `banner` field), just for cars. 6 brands
seeded, using canonical brand-logo PNGs rather than the original site's
inconsistent car-photo images — a deliberate content-quality decision
made during seeding, not a redesign of the schema or UI.

### Testimonials
**`Testimonial`** — `id, name, role, text, rating (Int, validated 1–5 in
the Zod layer — Prisma itself has no range constraint), image?,
isFeatured (default false), status, order, deletedAt, createdAt,
updatedAt`. 3 rows seeded.

### Blog
**`BlogCategory`** — `id, name, slug (unique), order, status, deletedAt,
createdAt, updatedAt` + `blogs` relation. 3 rows seeded.

**`Blog`** — `id, slug (unique), title, excerpt?, content?, readTime
(String, e.g. "5 min read"), image, isFeatured (default false), status,
publishedAt?, order, deletedAt, createdAt, updatedAt, categoryId? (FK →
BlogCategory, onDelete: SetNull)`. Indexes: `[categoryId]`,
`[isFeatured]`, `[status, publishedAt]`, `[deletedAt]`. 3 rows seeded.
Note: `SiteAPI.blogs()` sorts by `publishedAt desc`, not the generic
`order` field — confirm this is intentional when wiring the blog section
(it is, per `js/api.js`'s existing implementation).

### FAQ
**`FAQ`** — `id, question, answer, order, status, deletedAt, createdAt,
updatedAt`. 3 rows seeded.

### Decorative Content (full CRUD, same shape as FAQ — added to retire the
last 5 previously-hardcoded "no backend model" sections; see §4/§28)
**`FounderFeature`** — `id, title, description, order, status, deletedAt,
createdAt, updatedAt`. Backs index.html's `.founderFeatures` (3 cards next
to the founder story). Admin: `admin/owner.html`'s second table.

**`AboutValue`** — `id, icon, title, description, order, status,
deletedAt, createdAt, updatedAt`. `icon` is a free-text Font Awesome
class string (e.g. `"fa-solid fa-shield-halved"`), typed directly by the
admin — no icon picker. Backs about.html's `.valuesGrid` ("Our Values").
Admin: `admin/about.html`'s second table.

**`TimelineItem`** — `id, year, title, description, order, status,
deletedAt, createdAt, updatedAt`. `year` is a `String`, not an `Int`
(allows non-numeric labels later, e.g. "Today"). Backs about.html's
`.timeline` ("Our Journey"). Rendering preserves the `.timelineLine`
progress-bar element and calls `ScrollTrigger.refresh()` after inserting
items, since that scrub animation's bounds are measured against
`.timeline`'s height at creation time. Admin: `admin/about.html`'s third
table.

**`WhyChooseItem`** — `id, title, description, order, status, deletedAt,
createdAt, updatedAt`. Backs index.html's `.whyRight` ("Why Choose Us").
The displayed `01`/`02`/... numbering is derived from list position at
render time, not stored. Admin: `admin/home-extras.html` (new page).

**`PartnerLogo`** — `id, name, logo, category, order, status, deletedAt,
createdAt, updatedAt`. `imageFields: ["logo"]`. `category` is free text
(e.g. "PPF", "Wraps", "Sun Film", "Ceramic") rather than an enum, so a
new marquee group needs an admin entry, not a code change — the frontend
groups logos by distinct `category` value, in first-seen order, and
alternates `.marquee`/`.reverseMarquee` direction by track index. Backs
index.html's `.partnerSection` logo marquees (wrapped in
`#partnerMarquees`, with `.sectionTitle` as a preserved sibling). Admin:
`admin/home-extras.html`'s second table.

### Site Configuration (singletons — no soft delete, exactly one row each)
**`ContactInfo`** — `id, phone, whatsapp, email, address, workingHours,
mapEmbed?, isActive (default true), createdAt, updatedAt`. Seeded with
real business data: phone/whatsapp `+91 90034 23638`, email
`info@360wraps.com`, address `Nagercoil, Tamil Nadu, India`.

**`SocialMedia`** — `id, platform (SocialPlatform, @unique), url, icon?,
order, status, createdAt, updatedAt`. Unique constraint on `platform`
itself (one row per platform max). Only `WHATSAPP` was seeded with a real
URL — the original static site only had `"#"` placeholder links for
Instagram/Facebook/YouTube, so those were intentionally left for the
admin to fill in rather than seeding fake URLs.

**`WebsiteSettings`** — `id, siteName, tagline, logo?, favicon?,
maintenanceMode (default false), createdAt, updatedAt`.

**`SeoSettings`** — `id, siteUrl?, metaTitle?, metaDescription?,
metaKeywords?, ogTitle?, ogDescription?, ogImage?, twitterCard?,
canonicalUrl?, robotsTxt?, organizationSchema? (Json), createdAt,
updatedAt`. `siteUrl` and `organizationSchema` were added in the SEO
module phase (see below) — `siteUrl` is the base used to build absolute
canonical/`og:url` values and the sitemap; `organizationSchema` is a
JSON-LD object (or array of objects) rendered on every page in addition
to that page's own `SeoPage.structuredData`. Default values when
auto-created: `metaTitle: "360 Wraps Nagercoil"`, `metaDescription:
"Premium Vehicle Protection & Customization"`.

### SEO Module
Per-page SEO is server-rendered, not client-injected — this matters
because link-preview bots (WhatsApp/Facebook/Twitter/LinkedIn unfurlers)
and most non-Google crawlers never execute JavaScript, so a client-side
`document.title = ...` approach would never actually show up in a shared
link's preview card. To make that possible, **the backend now serves the
frontend's static pages itself** (`backend/src/app.js` mounts
`backend/src/staticPages.js` before `express.static(FRONTEND_ROOT)`) —
there is no longer a separate static file server needed; `index.html`,
`about.html`, `bikes.html`, `cars.html`, `gallery.html`, and
`contact.html` are now requested through Express
(`http://localhost:5001/...` in dev), which reads the file fresh off
disk on every request and replaces a `<!-- SEO_HEAD -->` placeholder
(now sitting where each page's old hardcoded `<title>`/`<meta
description>`/`og:*` tags used to be) with a server-built block —
see `backend/src/utils/seo.js`'s `renderPage()`/`resolveSeoForPage()`/
`buildHeadBlock()`. **This is `<head>`-only injection, not full SSR** —
the page body still loads its content client-side via `SiteAPI` exactly
as before (§16/§27's "static-first, hydrate-after" reasoning is
unaffected; only the `<head>` tag generation moved server-side).

**Scope (deliberately limited, by explicit user choice):** only the 6
static pages above have their own `SeoPage` row — individual blog posts
and standalone service pages were excluded because neither has a public
page to begin with yet (blogs are CMS-only; services render as cards
within `index.html`) — building per-page SEO for content that has no
page would have meant building the pages themselves first, which was
out of scope for this pass.

**`SeoPage`** — one row per static page (fixed set, no admin
create/delete — see `seoPage.controller.js`'s comment for why):
`id, slug (@unique: "home"|"about"|"bikes"|"cars"|"gallery"|"contact"),
path (@unique), metaTitle?, metaDescription?, metaKeywords?,
canonicalUrl?, robotsDirective? (default "index, follow"), ogTitle?,
ogDescription?, ogImage?, ogType? (default "website"), twitterCard?
(default "summary_large_image"), structuredData? (Json), includeInSitemap
(default true), sitemapPriority (Float, default 0.5), sitemapChangeFreq
(default "weekly"), createdAt, updatedAt`. Seeded via
`backend/prisma/seed-seo-pages.js` (idempotent, upserts by slug) with
each page's previous hardcoded title/description as the starting value —
nothing changed for visitors the moment this shipped.

**Resolution order** (`resolveSeoForPage()` in `seo.js`): for
title/description, `SeoPage` → `SeoSettings` → a hardcoded last-resort
default baked into `seo.js` itself (so a request never breaks even if a
row is somehow missing). For `og:title`/`og:description` specifically,
the page's *own already-resolved* title/description take priority over
`SeoSettings.ogTitle`/`ogDescription` — those sitewide OG fields are an
effectively-unreachable final fallback now, kept only for backward
compatibility with the pre-existing admin form field, not because
they're expected to matter in practice (verify this is still the desired
behavior if revisiting — it was a deliberate fix made during this
phase's own verification, see Known Issues if this resurfaces).
`canonicalUrl`/`og:url` are only emitted once `SeoSettings.siteUrl` is
set (or a page sets its own `canonicalUrl` override) — no canonical tag
is safer than a wrong one, so nothing is emitted until then.

**Security note:** all interpolated values are HTML-attribute-escaped
(`escapeAttr()`); JSON-LD blocks are emitted via a `jsonLdSafe()` helper
that escapes `<` to `<` in the `JSON.stringify()` output —
`JSON.stringify` alone does **not** escape `<`, so a string value
containing literal `</script>` would otherwise terminate the script tag
early and let an attacker-controlled JSON-LD field (e.g. a `name`) break
out into raw HTML. Verified directly against this exact payload during
this phase's own testing.

**`/robots.txt`** and **`/sitemap.xml`** are generated on every request,
not cached or pre-built — `robots.txt` serves `SeoSettings.robotsTxt`
verbatim if set, else a generated default pointing at `/sitemap.xml`;
`sitemap.xml` lists every `SeoPage` row where `includeInSitemap` is true,
using `siteUrl` (falling back to the request's own `protocol://host` if
unset) to build absolute `<loc>` values.

**CSP note:** `helmet()`'s default Content-Security-Policy was
overridden in `app.js` specifically because Express now serves real
HTML pages (not just JSON) — the default `img-src 'self' data:` would
have silently broken every Cloudinary-hosted image sitewide, and the
default `script-src 'self'` would have blocked the GSAP/Lenis/SplitType/
Three.js CDN `<script src>` tags every page already depended on, plus
contact.html's one inline `<script>` (package-preselect) and the new
JSON-LD blocks. Current directives: see `app.js`'s `helmet()` call —
`img-src` now allows `res.cloudinary.com`; `script-src` allows
`cdn.jsdelivr.net`/`cdnjs.cloudflare.com` plus `'unsafe-inline'` (a real
tradeoff — there is no nonce/hash system, so this does meaningfully
reduce CSP's XSS-mitigation value; revisit with a nonce-based approach
if this site's threat model ever calls for it).

Admin surface: `admin/seo.html`/`admin/js/seo.js` — sitewide defaults
(formerly a section on `admin/settings.html`, moved here), 6 page cards
each opening a rich edit modal (all fields above, including a JSON
textarea for `structuredData` with client-side `JSON.parse` validation
before submit — see `cms-engine.js`'s new generic `"json"` field type),
and direct links to view the live `/sitemap.xml` and `/robots.txt`.

**`AboutContent`** — `id, heading?, subheading?, missionTitle?,
missionText?, visionTitle?, visionText?, image?, createdAt, updatedAt`.
Also added this phase. Default values: `heading: "About 360 Wraps
Nagercoil"`, `subheading: "Premium Vehicle Protection & Customization"`.

**`SiteStatistic`** — `id, vehiclesProtected (Int), yearsExperience
(Int), happyClients (Int), projectsCompleted (Int), createdAt, updatedAt`.
Seeded values: `vehiclesProtected: 1500, yearsExperience: 7,
happyClients: 1200 (estimated — not in original static content),
projectsCompleted: 1650 (estimated)`. **Flag the two estimated numbers to
the business owner for correction** — they were not present in the
original static site's content and were filled in as reasonable
placeholders during migration, not sourced from real business records.

### CRM: Leads / Enquiries / Appointments / Offers
**`Lead`** is the single CRM hub record — every Enquiry, Appointment, and
contact-form submission auto-links to (or creates) a Lead matched by
email, via `findOrCreateLeadForSubmission()` in
`backend/src/utils/leadLinking.js`, called from
`enquiry.controller.js`/`appointment.controller.js`'s `create` override.
Fields: `id, name, email, phone, message, vehicleType? (VehicleType),
serviceInterest?, source?, status (LeadStatus: NEW/CONTACTED/CONVERTED/
LOST/CLOSED, default NEW), assignedToId? (FK → Admin, onDelete: SetNull),
deletedAt, createdAt, updatedAt`. Reverse relations: `enquiries[]`,
`appointments[]`, `activities[]` (LeadActivity). Indexes: `[status]`,
`[createdAt]`, `[deletedAt]`, `[assignedToId]`, `[email]`. Public `POST`
(contact form), admin-only everything else. Admin surface
(`admin/leads.html` / `admin/js/leads.js`) is the full CRM hub: dashboard
stats (`GET /leads/stats`), recent-activity feed (`GET
/leads/recent-activity`), search/filter (status, assignee, source),
assign-to-teammate (dropdown sourced from `GET /admins/assignable` — any
authenticated admin, not just SUPER_ADMIN), CSV export (`GET /leads/export`,
respects current filters), bulk delete, and a per-lead detail modal with
a manually-logged Note/Email/Call timeline plus auto-logged
status-change/assignment activity (`LeadActivity` model, `type`:
NOTE/EMAIL/CALL/STATUS_CHANGE/ASSIGNMENT). **Scoping note: "Email
history"/"Call history" are logged records an admin types in after the
fact — there is no SMTP/telephony integration that actually sends email
or places calls; that would need a provider (Resend/SendGrid/Twilio etc.)
and credentials, and was out of scope for this pass.**

**`Enquiry`** — `id, name, email, phone, subject?, message, status
(EnquiryStatus, default PENDING), deletedAt, createdAt, updatedAt,
serviceId? (FK → Service, onDelete: SetNull), leadId? (FK → Lead,
onDelete: SetNull)`. Purpose: service-specific enquiries (e.g. a "Get a
quote" click on one particular service card). Always linked to a Lead on
creation.

**`Appointment`** — `id, name, email, phone, vehicleType? (VehicleType),
preferredDate (DateTime), preferredTime?, notes?, status
(AppointmentStatus, default PENDING), deletedAt, createdAt, updatedAt,
serviceId? (FK → Service, onDelete: SetNull), leadId? (FK → Lead,
onDelete: SetNull)`. Purpose: booking requests for an in-person
consultation/installation slot. Always linked to a Lead on creation.
**This is the closest thing to a "booking system" in this project — see
§12 for why it does not resemble a hotel/room booking system.**

**`LeadActivity`** — `id, leadId (FK → Lead, onDelete: Cascade), type
(LeadActivityType: NOTE/EMAIL/CALL/STATUS_CHANGE/ASSIGNMENT), content,
metadata? (Json), createdById? (FK → Admin, onDelete: SetNull),
createdAt`. Indexes: `[leadId, createdAt]`, `[type]`, `[createdAt]`.
NOTE/EMAIL/CALL are admin-logged via `POST /leads/:id/activities`;
STATUS_CHANGE/ASSIGNMENT are written automatically by
`lead.controller.js`'s custom `update` handler whenever `status` or
`assignedToId` actually changes — this is what makes the timeline (and
the dashboard's CRM-wide "recent activity" feed) show pipeline movement
without any extra admin effort.

**Generic CRUD-factory additions backing this** (reusable by any future
resource, not Lead-specific): `crudFactory.js`'s `bulkDeletable` option
(`POST /bulk-delete`, soft-deletes/hard-deletes a `{ ids: [] }` array) and
`exportable`/`exportFields` option (`GET /export`, streams a CSV of every
row matching the current list filters, unpaginated, with CSV-formula-
injection-safe cell escaping). `routeFactory.js` gained an `extraRoutes`
option on both `createCrudRouter` and `createPublicSubmissionRouter` —
an array of `{ method, path, middleware }` spliced in before the `/:id`
wildcard, used here for `/stats`, `/recent-activity`, and the
`/:id/activities` sub-resource.

**`Offer`** — `id, title, description?, image?, code? (unique),
discountPercent?, discountAmount?, validFrom?, validTo?, order, status,
deletedAt, createdAt, updatedAt`. Indexes: `[status, validFrom, validTo]`,
`[deletedAt]`. Purpose: promotional discounts/coupons surfaced on the
site — admin-manageable, not yet consumed by any public page in `js/api.js`
(the `offers()` method exists in the client but no page calls it yet —
flagged as a gap, see §23).

### Team
**`TeamMember`** — `id, name, role, bio?, image?, facebook?, instagram?,
linkedin?, order, status, deletedAt, createdAt, updatedAt`. Distinct from
`Founder` — staff/technician profiles. Source: `about.html`'s
`.aboutTeam` section. **Note: `js/api.js` does not currently expose a
`teamMembers()` method even though the `/team-members` route exists
server-side — this must be added when wiring `about.html`.**

### Future fields/tables to consider (not committed)
- Per-page SEO overrides (currently one sitewide `SeoSettings` row).
- A `Coupon`/`Offer` redemption-tracking table if offers become
  code-redeemable rather than purely informational.
- A `Customer` table if customer accounts are ever introduced (currently
  none exist).

---

## 9. Authentication System

There is exactly **one** authenticated role family in this system: the
`Admin` table (`SUPER_ADMIN` / `ADMIN`). The public site has **no
end-user accounts, login, or session of any kind** — every public API
read is anonymous, and public-form submissions (Lead/Enquiry/Appointment)
are anonymous one-shot POSTs with no account behind them.

### Login flow
`POST /api/auth/login` (`auth.controller.js` / `auth.service.js`,
guarded by `loginLimiter` — see rate limits below) — validates
`{ email, password }`, looks up the `Admin` by email, checks
`isActive`, checks `lockedUntil` (rejects if still locked), compares
password via bcrypt, and on success: resets `failedLoginAttempts` to 0,
sets `lastLoginAt`, issues an access token + refresh token pair, sets the
refresh token as an httpOnly cookie, stores a `RefreshToken` row
(hashed), and returns `{ status: "success", data: { accessToken, admin: { name, role, ... } } }`.
On failure: increments `failedLoginAttempts`; if it reaches
`ACCOUNT_LOCK_MAX_ATTEMPTS` (default 5), sets `lockedUntil` to now +
`ACCOUNT_LOCK_DURATION_MS` (default 15 min) — this is a per-account lock
that applies regardless of which IP the attempts came from, layered on
top of the separate IP-based `loginLimiter`.

### JWT structure
Two **separate secrets** (`JWT_SECRET` for access tokens,
`JWT_REFRESH_SECRET` for refresh tokens) — a leaked access token can
never be replayed as a refresh token and vice versa. Access token
lifetime: `JWT_EXPIRES_IN` (default `15m`). Refresh token lifetime:
`JWT_REFRESH_EXPIRES_IN` (default `30d`). **Payload key is `sub` (the
admin's id), not `id`** — `backend/src/middleware/auth.js`'s `protect`
reads `decoded.sub`. This tripped up manual JWT-minting during testing
this phase (see §22) — any future manual token creation must use `sub`.

### `protect` middleware (`backend/src/middleware/auth.js`)
Reads `Authorization: Bearer <token>`, verifies it against `JWT_SECRET`,
then **re-loads the admin fresh from the database on every single
request** (not trusting the JWT payload alone) — this means a
deactivated admin (`isActive: false`) or one whose password changed after
the token was issued (`passwordChangedAt` newer than the token's `iat`)
is rejected immediately rather than staying valid until token expiry.
This is a deliberate security tradeoff (one extra DB read per
authenticated request, in exchange for instant revocation semantics).

### `restrictTo(...roles)` middleware
Simple allow-list check against `req.admin.role` (set by `protect`).
Currently only used to gate the SUPER_ADMIN-only admin-management
resource (creating/managing other Admin accounts) — every other resource
is reachable by both `SUPER_ADMIN` and `ADMIN`.

### Refresh flow
`POST /api/auth/refresh` — reads the refresh token from the httpOnly
cookie (never from a header/body — the client JS never even sees the raw
refresh token), verifies it against `JWT_REFRESH_SECRET`, checks the
corresponding `RefreshToken` row isn't revoked/expired, issues a new
access token, and returns `{ data: { accessToken } }`. The admin client
(`admin/js/api.js`) calls this automatically and transparently: every
`API.request()` call first ensures an access token exists (minting one
via refresh if the in-memory `accessToken` variable is empty, e.g. after
a page reload), and retries exactly once on a 401 in case the access
token expired mid-session, sharing one in-flight refresh promise across
concurrent callers to avoid a refresh stampede.

### Sessions
Each successful login/refresh creates/extends a `RefreshToken` row —
this gives the system a real multi-session model (an admin could be
logged in on two devices, each with its own `RefreshToken` row), though
**no UI currently exists to list/revoke individual sessions** — that
would be a future enhancement (the data model supports it; the feature
doesn't exist yet).

### Logout
`POST /api/auth/logout` — revokes the current `RefreshToken` row
(`revokedAt = now()`), clears the refresh cookie. `admin/js/api.js`'s
`logout()` calls this then clears local in-memory/localStorage state
regardless of whether the API call itself succeeds (so logout always
"works" client-side even on a network failure).

### Password Reset
`Admin.passwordResetToken` (SHA-256 **hash** of the token, mirroring how
`password` itself is never stored in plaintext) + `passwordResetExpires`
+ a `forgotPasswordLimiter` (5 requests per window) exist in the schema
and rate-limiting layer, and `admin/forgot-password.html` +
`admin/js/forgot-password.js` exist client-side. **However: there is no
actual email-sending step implemented** — the token is generated and
stored, but nothing transmits it to the admin's inbox. This is a known,
explicit gap (see §22) — until an email provider is wired in, password
reset is not actually usable end-to-end in production, only the
request-a-reset half of the flow works.

### Roles
- `SUPER_ADMIN` — full access, including managing other Admin accounts.
- `ADMIN` — full access to all content resources, **not** the
  admin-management resource.
- There is no "Customer" or "Hotel Owner"-style role in this system —
  this is a single-business site with one staff-facing role pair, not a
  multi-tenant platform.

### OAuth / Google Login
**Not implemented, not planned.** Login is email+password only.

### Security Flow Summary
1. IP-based rate limit on `/auth/login` (`loginLimiter`) and
   `/auth/forgot-password` (`forgotPasswordLimiter`), plus a general
   `apiLimiter` on all of `/api`.
2. Account-level lockout (`failedLoginAttempts`/`lockedUntil`) independent
   of IP.
3. Passwords hashed with bcrypt (`BCRYPT_SALT_ROUNDS=12`).
4. Access tokens short-lived (15 min) and held only in memory client-side
   (never localStorage) — minimizes XSS token-theft window.
5. Refresh tokens long-lived (30 days) but httpOnly-cookie-only
   (inaccessible to JS, mitigates XSS theft) and stored server-side as a
   hash (mitigates DB-leak theft, since the hash alone can't be replayed).
6. Every authenticated request re-validates the admin's live `isActive`
   and `passwordChangedAt` state against the DB, not just the JWT's
   embedded claims.

---

## 10. API Documentation

Base path: `/api` (full URL in dev: `http://localhost:5001/api`; in
production, same-origin `/api` per `js/api.js`'s `API_BASE` logic).

**Conventions across every endpoint below unless noted otherwise:**
- Response envelope: `{ status: "success"|"fail"|"error", data, ...,
  message? }`.
- List endpoints accept `?status=DRAFT|PUBLISHED`, `?search=`,
  `?sortBy=&sortOrder=asc|desc` (only for that resource's
  `sortableFields`), `?page=&limit=` (optional pagination, ≤100/page),
  `?deleted=true` (trash view, admin-only in practice since trash is
  only useful to admins), `?includeDeleted=true` (both active+trashed).
- Auth column: "Public" = no token needed. "Admin" = `Authorization:
  Bearer <accessToken>` required, any role. "Super Admin" = additionally
  requires `role: SUPER_ADMIN`.

| Resource path | Public GET | Admin write | Notes |
|---|---|---|---|
| `/health` | ✅ | — | Liveness check |
| `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` | mixed | — | See §9 |
| `/admins` | ❌ (Super Admin only) | Super Admin | Manage other Admin accounts |
| `/uploads/image` | ❌ | Admin (`POST` only) | multipart upload → Cloudinary; **non-functional until real Cloudinary creds are set** |
| `/hero-slides` | ✅ | Admin | Reorderable |
| `/founders` | ✅ | Admin | Reorderable |
| `/service-categories` | ✅ | Admin | Reorderable |
| `/services` | ✅ | Admin | Reorderable, filterable by `categoryId` |
| `/packages` | ✅ | Admin | |
| `/faqs` | ✅ | Admin | Reorderable |
| `/gallery-categories` | ✅ | Admin | Reorderable |
| `/gallery-images` | ✅ | Admin | Reorderable, filterable by `type`, `categoryId`, `isFeatured` |
| `/bike-brands` | ✅ | Admin | Reorderable, nested `models` via `include` |
| `/bike-models` | ✅ | Admin | Filterable by `bikeBrandId` |
| `/car-brands` | ✅ | Admin | Reorderable, nested `models` |
| `/car-models` | ✅ | Admin | Filterable by `carBrandId` |
| `/testimonials` | ✅ | Admin | Reorderable, filterable by `isFeatured` |
| `/team-members` | ✅ | Admin | Reorderable. **Not yet in `js/api.js`** |
| `/blog-categories` | ✅ | Admin | Reorderable |
| `/blogs` | ✅ | Admin | Filterable by `categoryId`/`isFeatured`, sortable by `publishedAt` |
| `/contact-info` | ✅ | Admin | Singleton — `GET`/`PUT` only |
| `/social-media` | ✅ | Admin | Reorderable, unique per `platform` |
| `/website-settings` | ✅ | Admin | Singleton |
| `/seo-settings` | ✅ | Admin | Singleton |
| `/seo-pages` | Admin only | Admin | Hand-wired router (not `createCrudRouter`) — only `GET /`, `GET /:id`, `PATCH /:id`. No create/delete; the 6 rows are fixed by the codebase |
| `/robots.txt`, `/sitemap.xml` | ✅ Public | n/a | Not under `/api` — root-level routes in `backend/src/staticPages.js`, generated fresh on every request |
| `/about-content` | ✅ | Admin | Singleton |
| `/site-statistics` | ✅ | Admin | Singleton |
| `/offers` | ✅ | Admin | Reorderable. **In `js/api.js` but not yet consumed by any page** |
| `/leads` | `POST` only | Admin (read/manage) | `createPublicSubmissionRouter`; plus `GET /stats`, `GET /recent-activity`, `GET/POST /:id/activities`, `DELETE /:id/activities/:activityId`, `POST /bulk-delete`, `GET /export` (CSV) |
| `/enquiries` | `POST` only | Admin (read/manage) | `createPublicSubmissionRouter`; auto-links/creates a `Lead` on create |
| `/appointments` | `POST` only | Admin (read/manage) | `createPublicSubmissionRouter`; auto-links/creates a `Lead` on create |
| `/admins/assignable` | Admin (any role) | Admin | `GET` — minimal `{id, name, role}` roster for the Lead "assign to" dropdown; everything else under `/admins` stays SUPER_ADMIN-only |

**Example request/response (representative, not exhaustively verified
against a live server in this handoff pass — re-curl before relying on
exact field names for new code):**
```
GET /api/hero-slides?status=PUBLISHED&sortBy=order&sortOrder=asc&limit=20

200 OK
{
  "status": "success",
  "count": 7,
  "total": 7,
  "page": 1,
  "pages": 1,
  "data": [
    { "id": "...", "title": "...", "subtitle": "...", "image": "images/slider/1.jpg",
      "ctaText": "...", "ctaLink": "...", "order": 0, "status": "PUBLISHED", ... }
  ]
}
```
```
POST /api/leads
Body: { "name": "...", "email": "...", "phone": "...", "message": "...",
        "vehicleType": "BIKE", "serviceInterest": "...", "source": "contact-page" }

201 Created
{ "status": "success", "data": { "id": "...", "status": "NEW", ... } }
```

**Errors:** non-2xx responses follow `{ status: "fail"|"error", message }`
(see `AppError`/`errorHandler.js`). Validation failures (Zod) return 400
with a message derived from the first failing field — exact shape should
be re-verified against `middleware/validate.js` before building UI that
parses error details field-by-field.

**Future APIs (not yet built, but consistent with the existing pattern if
needed):** per-page SEO override endpoints, an `Offer` redemption
endpoint, a `RefreshToken` session-list/revoke endpoint for the admin's
own account-security page.

---

## 11. CMS / Admin Dashboard

**Architecture:** one generic engine (`admin/js/cms-engine.js`, 677
lines) instantiated 25 times — once per admin HTML page — with a
per-resource config object (API path, column definitions, form-field
definitions, which features apply). This is the dominant pattern of the
entire admin app: **never write a bespoke table/form for a new admin
page; write a new config object and instantiate the engine**, matching
how every existing `admin/js/<resource>.js` file does it.

**Permissions:** every admin page requires a valid session (enforced by
`admin/js/auth.js`'s page guard, which calls `API.ensureSession()` on
load and redirects to `login.html` if it fails). The admin-management
page (manage other Admin accounts) additionally requires `SUPER_ADMIN`
— enforced both client-side (hide the nav link / page guard) and
server-side (`restrictTo("SUPER_ADMIN")` on the API routes, which is the
real enforcement boundary — the client-side check is just UX, never
trust it as the security boundary).

**CRUD Operations:** every resource module supports list (with search/
sort/paginate as configured), create (modal form), edit (same modal form,
pre-filled), soft-delete (moves to a "trash" view rather than disappearing
immediately), and restore (un-delete from the trash view). Resources with
`reorderable: true` server-side expose manual reordering UI (exact
interaction — drag-and-drop vs. up/down buttons — should be confirmed by
reading `cms-engine.js`'s reorder-related code directly if you need to
modify that UX).

**Validation:** client-side form validation in the modal is a UX nicety;
the real validation is server-side Zod (`backend/src/validations/*`).
Never assume the client-side check is sufficient — a new admin field must
have both a client-side input constraint AND a corresponding Zod schema
update, or the API will reject the write with a 400 the UI won't have
anticipated.

**Images/Uploads:** modal forms with an image field call
`API.uploadImage(file, folder)` (admin/js/api.js) which POSTs to
`/api/uploads/image` and expects back a hosted URL — **currently
non-functional in this environment** because Cloudinary credentials are
blank (see §13). Until that's configured, any admin attempt to upload a
new image through the dashboard will fail; existing seeded `image` field
values are plain relative paths into `/images/**`, not Cloudinary URLs,
and were never uploaded through this endpoint — they were inserted
directly by `seed-public-content.js`.

**Preview/Publishing/Drafts:** the `status` field (`DRAFT`/`PUBLISHED`)
on every content-bearing model is the entire "draft vs. published"
mechanism — there is no separate preview-URL/staging-environment
concept. A `DRAFT` row simply won't appear in the public site's
`?status=PUBLISHED`-filtered API calls (or admin list views, depending on
the page's default filter) — there's no actual side-by-side preview
rendering of draft content before publishing.

**Versioning:** none. No revision history, no "view previous version,"
no audit trail beyond the bare `createdAt`/`updatedAt` timestamps.
Overwrite is silent and permanent (aside from soft-delete's undo window).

**Search/Filters/Pagination:** wired per-resource via the `searchFields`/
`sortableFields`/pagination options described in §7's `crudFactory.js`
breakdown — the admin UI surfaces whatever subset of those each
resource's controller was configured with; not every resource
necessarily has search enabled (e.g. `Founder` is a single row, search is
meaningless there).

**Bulk Actions:** not implemented — every create/edit/delete/restore/
reorder action targets one record (or, for reorder, one full ordered
list) at a time. No multi-select-and-bulk-delete UI exists.

**Activity Logs:** not implemented — no record of "which admin changed
what when" beyond the bare `updatedAt` timestamp on the row itself (which
doesn't even capture *who* made the change, since there's no
`updatedBy`/audit table).

**Future Improvements (not committed, candidate ideas only):**
- Activity/audit log table (`updatedBy` FK, change history).
- Bulk select + bulk delete/publish/unpublish.
- A real preview mode for draft content.
- Session management UI (list/revoke `RefreshToken` rows per admin).

---

## 12. Booking System

**This section does not map cleanly onto the template's assumed "hotel
room booking" shape — there is no room inventory, no availability
calendar, no pricing-by-date, no checkout flow.** What this project
actually has is the `Appointment` model: a booking-**request** form
(name, email, phone, vehicleType, preferredDate, preferredTime, notes,
optional linked service) that an admin manually triages by changing its
`status` (`PENDING → CONFIRMED/CANCELLED/COMPLETED/NO_SHOW`). There is
**no automatic availability/conflict checking** — two customers could
request the same `preferredDate`/`preferredTime` and both rows would be
created; it's on the admin to notice and resolve that manually (e.g. by
phone) when triaging.

Mapping the template's booking-workflow concepts onto what actually
exists:
- **"Room Search"/"Availability"** → N/A, no inventory model exists.
- **"Pricing"/"Taxes"/"Coupons"** → `Service.price`/`Package.price` are
  flat display prices (no tax calculation logic anywhere); `Offer` exists
  as a promotional-display model but has no redemption/discount-
  application logic wired to anything.
- **"Payments"** → N/A, see §13.
- **"Booking Confirmation"** → manual — the admin changes `status` to
  `CONFIRMED` and presumably contacts the customer by phone/WhatsApp
  outside the system; there is no automated confirmation email/SMS (see
  §9/§14 gaps).
- **"Cancellation"/"Refunds"** → `CANCELLED` status exists; no refund
  logic since no payment was ever taken through the system.
- **"Email Notifications"** → not implemented anywhere in this flow.
- **Admin workflow** → `admin/appointments.html` lists all `Appointment`
  rows via the generic CMS engine, lets the admin change status.
- **"Hotel Workflow"** → N/A, no hotel/property concept in this project
  at all — if this template was reused from a different (hotel-booking)
  project's handoff, that's a mismatch to ignore here.
- **Customer workflow** → submit the appointment-request form on the
  public site (once wired — currently the contact form is the only
  public-facing form actually being built out in §23; a dedicated
  Appointment-request UI on the public site was not identified as
  existing during this handoff's file reads — verify against
  `contact.html`/other pages directly before assuming it exists).

---

## 13. Payment Integration

**Not applicable to this project.** No payment provider (Stripe, Razorpay,
PayPal, etc.) is integrated, configured, or planned in current scope.
The business collects payment in person (cash/UPI) outside the website
entirely. `Service.price`/`Package.price`/`Offer.discountPercent`/
`discountAmount` are purely informational display fields — none of them
participate in any checkout, webhook, or transaction-recording flow.
If payment collection is ever added to scope, that would be a net-new
feature requiring a payment-gateway choice, a new `Order`/`Transaction`
model, webhook handling, and PCI-scope discussion — none of that exists
today, so there is nothing to "continue" here, only to design fresh if
requested.

---

## 14. Image Management

**Status: Cloudinary integration is fully built and wired end-to-end.
Live upload/delete/migration testing is blocked on real Cloudinary
credentials — `backend/.env`'s `CLOUDINARY_CLOUD_NAME`/`API_KEY`/
`API_SECRET` are confirmed blank as of this writing.** Everything below
is implemented and passes `node --check`/boot-smoke-test; nothing has
been exercised against a live Cloudinary account yet.

**Architecture — single source of truth:**
`backend/src/utils/cloudinaryService.js` centralizes every Cloudinary
operation: `isConfigured()` (credential presence check, used for
graceful 503s instead of crashes), `isCloudinaryUrl()`/`extractPublicId()`
(parse a delivery URL back into its `public_id` for deletion),
`withAutoDelivery()` (injects `f_auto,q_auto` into the delivery URL —
this *is* the WebP/format-negotiation and compression mechanism;
Cloudinary serves WebP/AVIF automatically to supporting browsers from
this one flag, no separate WebP upload needed), `buildSrcset()`/
`buildVariant()` (on-the-fly resize via `w_<n>,c_limit` URL segments —
deliberately *not* Cloudinary "eager" pre-generated transformations,
since on-the-fly delivery transformations cost nothing extra at upload
time and each requested variant is cached at the CDN edge after its
first hit), `uploadBuffer()` (streams a `multer` memory buffer to
Cloudinary as a base64 data URI — no temp file ever touches local
disk), `deleteAsset()`, and `cleanupReplacedImage()`.

**Store only URLs in Postgres:** no new DB columns were added for
`public_id`, width/height, etc. Every image-bearing field stays a
single `String`/`String?` column holding the full Cloudinary
`secure_url` (already carrying `f_auto,q_auto/`). Everything else
(public_id, resized variants) is derived from that one URL string via
regex (`extractPublicId`) or string replacement (`buildVariant`) —
exactly per the "store only URLs" requirement.

**Upload endpoint:** `POST /api/uploads/image` (`upload.controller.js`
+ `upload.routes.js`), `protect`-gated, `multer.memoryStorage()` (no
disk writes), accepts `?folder=<name>` query param and an optional
`previousUrl` form field (replace flow — see below). Returns
`{ url, publicId, width, height, format, bytes, srcset }`. Returns a
503 with a clear message (not a crash) if Cloudinary credentials are
missing. `DELETE /api/uploads/image` accepts `{ url }` or `{ publicId }`
and deletes the asset, also 503-graceful if unconfigured.

**Folder organization:** every upload lands under `360wraps/<folder>`
in the Cloudinary media library (prefix added centrally in
`cloudinaryService.uploadBuffer`, never duplicated by callers). Folder
names mirror the admin form's resource: `hero`, `founder`, `services`,
`gallery`, `bike-brands`, `bike-models`, `car-brands`, `car-models`,
`testimonials`, `blogs`, `offers`, `team`, `settings`, `about`.

**Replace flow (two complementary mechanisms, both automatic — no
separate "replace" endpoint exists since nothing in the real UI flow
would call one):**
1. **Generic, resource-agnostic diff-cleanup in `crudFactory.js`** —
   every `createCrudController`/`createSingletonController` now accepts
   an `imageFields: [...]` option. On every successful `update`, it
   fire-and-forgets `cleanupImageFields(imageFields, existing, req.body)`,
   which deletes the *old* Cloudinary asset for any configured field
   whose value actually changed between the existing row and the
   incoming PATCH/PUT body. This is the mechanism that fires in
   practice, because the real admin UI always uploads the new image
   first (getting a new URL), then PATCHes the record with that URL.
   All 15 image-bearing resources (`heroSlide`, `founder`, `service`,
   `gallery`, `bikeBrand`, `bikeModel`, `carBrand`, `carModel`,
   `testimonial`, `teamMember`, `blog`, `offer`, `websiteSettings`,
   `seoSettings`, `aboutContent`) have their `imageFields` configured.
2. **Optional `previousUrl` at upload time** — `admin/js/api.js`'s
   `uploadImage(file, folder, previousUrl)` can pass the field's
   current value to the upload endpoint for a more immediate cleanup,
   though mechanism (1) is what actually fires given the UI's
   upload-then-PATCH sequencing.

**Explicit "clear an image" (no replacement):**
`admin/js/cms-engine.js`'s `renderField()` now renders a "Remove
image" button for any **optional** image field that currently has a
value (`!field.required && hasValue`) — required fields never show it,
since they can't be blanked. Clicking it sets
`wrapper.dataset.removed = "1"`, removes the preview, and blanks the
hidden value input. `collectFormValues()` then sends an explicit
**`null`** (not `undefined`) for that field — this distinction matters
because `JSON.stringify` silently *drops* `undefined`-valued keys but
*keeps* `null`, so only an explicit `null` actually reaches Prisma's
`update({ data })` and clears the column; an omitted key would leave
the old value (and its Cloudinary asset) untouched forever. To make
this work, every **optional** image-bearing Zod field was audited and
given `.nullable()`: `offer.image` (`crm.schema.js`), `testimonial.image`
+ `teamMember.image` (`content.schema.js`), `bikeModel.image` +
`carModel.image` (`vehicle.schema.js`) — `websiteSettings.logo/favicon`,
`aboutContent.image`, `seoSettings.ogImage` already had it. **Required**
image fields (`heroSlide.image`, `founder.image`, `service.image`,
`gallery.image`, `bikeBrand.logo`, `carBrand.logo`, `blog.image`) were
deliberately left non-nullable — they must always have a value, so no
remove button renders for them and Zod still rejects a blank string.
Sending `null` for a changed field also triggers mechanism (1) above —
the old Cloudinary asset for a cleared field gets deleted automatically.

**Responsive images (frontend):** `js/api.js`'s `window.SiteAPI` now
exposes `isCloudinaryUrl(url)` and `buildSrcset(url, widths = [400,
800, 1200, 1600])` — a frontend mirror of the backend helper, since the
public site can't (and shouldn't) call the backend Cloudinary SDK
directly. `js/gallery.js` (the highest-image-volume page) calls
`api.buildSrcset(item.image)` for every card and sets `srcset`/`sizes`
when the source is a Cloudinary URL; it's a no-op for any image still
on a local `/images/**` path, so old and migrated content render
correctly side-by-side during a gradual migration.

**Migration ("replace all local image storage"):**
`backend/prisma/migrate-images-to-cloudinary.js` is a standalone,
idempotent script (`node prisma/migrate-images-to-cloudinary.js`) that
walks every image-bearing model/field listed above, skips any value
that's already a Cloudinary URL or already null, reads the local file
from `<repo-root>/<relative-path>` for everything else, uploads it via
`cloudinaryService.uploadBuffer` into the matching `360wraps/<folder>`,
and updates the DB row in place. It logs migrated/missing-file/failed
counts and continues past individual row failures rather than aborting.

**Status: complete and live.** Real Cloudinary credentials (cloud name
`djhsl6gu6`) are configured in `backend/.env`. The migration script has
been run to completion — every image-bearing row across all 15 models,
including the 14 newly-seeded `PartnerLogo` rows, now holds a Cloudinary
`secure_url` with `f_auto,q_auto` baked in; zero local `images/**`
references remain in the database. One run hit Supabase's free-tier
session-mode pool limit (`EMAXCONNSESSION`, max 15 clients) partway
through — a known, pre-existing constraint of this dev database, not a
script bug — and left 16 rows un-migrated with their Cloudinary upload
already succeeded but the DB write lost; re-running the (idempotent)
script after restarting the backend picked up all 16 with 0 failures.
**If this script is run again in the future against the same database
while the backend server is also running, expect the same transient
failure mode under load** — re-running it again afterward is the fix,
not a code change.

Live-verified in-browser (`preview_*` tools against the static-file
server + the real backend): upload+delete smoke-tested directly against
`cloudinaryService`, all six public pages confirmed rendering Cloudinary
URLs with clean (non-duplicated) `srcset`s, and the skeleton → error →
retry flow confirmed end-to-end by killing the backend mid-session and
clicking a section's "Retry" button after restarting it.

**A real bug was found and fixed during this verification pass:**
`backend/src/middleware/errorHandler.js`'s `handlePrismaError` mapped
*every* unrecognized Prisma error — including the "can't reach database
server" connectivity family (P1001/P1002/P1008/P1009/P1010/P1011/P1017)
— to a generic HTTP 400. A 400 is a "client error" by definition, which
made the frontend's new retry logic correctly *skip* retrying it (4xx
means "retrying won't help") even though a DB connectivity hiccup is
exactly the transient, infrastructure-side condition retry logic exists
for. Fixed by mapping that specific error-code family to 503 instead;
confirmed by killing the backend, observing every section's skeleton
correctly settle into an error+retry state, then restarting the backend
and confirming a full clean reload with zero error states.

**Lazy Loading:** `loading="lazy"` (`eager` for the first 9 cards) is
preserved on every gallery `<img>`, unaffected by the `srcset` addition.

---

## 15. Security

A dedicated hardening pass audited every item against the actual code
(not assumptions) before changing anything, specifically to avoid
duplicating or breaking what was already solid. The audit's own findings
are preserved below alongside what was actually added.

### Already solid before this pass (verified, not rebuilt)
- **SQL injection** — every query goes through Prisma's parameterized
  builder; grepped for `$queryRaw`/`$executeRaw`/`*Unsafe` across
  `backend/src` — zero hits. If a future feature ever seems to need raw
  SQL, use the tagged-template form (still parameterized) and never
  string-interpolate input into it.
- **XSS** — `escapeHtml()` (public `js/api.js`, admin `admin/js/api.js`)
  and server-side `escapeAttr()`/`jsonLdSafe()` (`backend/src/utils/seo.js`)
  were checked for consistent usage across every public/admin JS file
  that builds HTML via string concatenation — no unescaped interpolation
  of API/DB-sourced content found.
- **Input validation** — Zod `validate(schema)` middleware on every
  write endpoint; default Zod behavior (`.strip()`, no `.passthrough()`
  anywhere) silently discards unknown fields rather than passing them
  through, so a request can't smuggle extra fields past a schema.
- **Rate limiting** — `apiLimiter` (100 req/15min) on all of `/api`,
  `loginLimiter` (10 req/15min, `skipSuccessfulRequests: true`) on
  login, `forgotPasswordLimiter` (5 req/15min) on password-reset,
  layered with the per-account lockout in `auth.service.js`
  (`ACCOUNT_LOCK_MAX_ATTEMPTS`/`ACCOUNT_LOCK_DURATION_MS`).
- **Secure cookies** — the refresh-token cookie (`auth.controller.js`'s
  `refreshCookieOptions()`) is `httpOnly: true`, `secure` in production,
  `sameSite: "lax"`, scoped to `path: "/api/auth"`. The access token
  never touches a cookie at all — JS-memory-only, sent via
  `Authorization: Bearer`, which is itself a strong CSRF defense (see
  below).
- **Helmet / security headers** — already configured with a custom CSP
  during the SEO module phase (Express serves real HTML pages, not just
  JSON). `script-src` includes `'unsafe-inline'` for contact.html's
  inline package-preselect script and the SEO module's JSON-LD blocks —
  a real, deliberate CSP weakening with no nonce/hash system behind it;
  revisit with per-request nonces if this site's threat model ever
  calls for tightening it.
- **Authentication/authorization model** — `protect` re-reads the admin
  from the DB on every request (deactivation/password-change takes
  effect immediately, not at next token expiry); `restrictTo` exists for
  role-gating. **Explicit scoping decision this pass**: asked whether
  regular `ADMIN`-role staff should be restricted from any CMS/CRM
  actions beyond what's already `SUPER_ADMIN`-only (admin-account
  management) — user chose **no change**, any authenticated admin can
  still create/edit/delete every CMS/CRM resource. Not a gap, a
  deliberate choice; revisit if the team grows and that trust model
  needs to change.

### Added this pass (genuine gaps, closed)

**CSRF protection** (`backend/src/middleware/csrf.js`). The audit found
no CSRF middleware at all. Investigated the actual attack surface before
building anything: every mutating route except two requires
`Authorization: Bearer <token>` — a cross-site page can neither read
that token (JS-memory-only) nor get the browser to auto-attach it, so
those routes are CSRF-resistant by construction already. The only two
routes that authenticate purely via the ambient httpOnly cookie are
`POST /auth/refresh` and `POST /auth/logout`. Added an Origin allow-list
check (`requireTrustedOrigin`) on just those two — `Origin` (unlike
`Referer`) can't be suppressed by a browser on a genuine cross-origin
request, so a forged request always carries it; same-origin/non-browser
requests that omit it are allowed through. Verified live: a forged
`Origin: https://evil.com` gets a clean 403, an allowed origin (or no
Origin header) passes through.

**Environment validation** (`backend/src/config/validateEnv.js`). The
audit found `DATABASE_URL` only warned (server started anyway), and JWT
secrets were only checked lazily on first sign/verify call
(`jwt.js`'s `requireSecret()`) — a misconfigured deploy would start
successfully and only fail confusingly on the first real request. Now a
Zod schema validates every env var the app reads at the very top of
`server.js`, before `app.listen()` — missing/invalid values print one
clear itemized list and `process.exit(1)` immediately. Also enforces
real security floors that didn't exist before: `JWT_SECRET`/
`JWT_REFRESH_SECRET` must each be ≥32 characters (a short HMAC secret is
brute-forceable) and must differ from each other (using the same secret
for both would let a leaked access token be replayed as a refresh
token); `CORS_ORIGIN` is required when `NODE_ENV=production` (closes the
`origin: true` permissive-CORS-in-prod risk this doc previously just
flagged as a TODO); Cloudinary creds must be all-or-nothing. Verified
both failure and success paths directly, then confirmed the real
production `.env` passes cleanly and the server still boots.

**Audit logging** (`backend/prisma/schema.prisma`'s `AuditLog` model +
`backend/src/utils/auditLog.js`). The audit explicitly flagged this as
the highest-severity gap: zero record of "who did what, when" beyond the
generic morgan access log (method/path/status, no actor or business
context). `writeAuditLog()` is fire-and-forget (mirrors
`cleanupImageFields`'s existing convention — a logging failure must
never block the mutation it's describing) and is wired into two places:
- **`crudFactory.js`** — every resource's `create`/`update`/`remove`/
  `restore`/`bulkDelete` now writes an entry automatically (no
  per-controller opt-in needed, ~30 resources covered in one place).
  `update` diffs the incoming body against the prior row and records
  *which field names* changed (not full values — some, like a blog
  body, could be huge), e.g. `"Updated 3 field(s): title, status, order"`.
- **`auth.service.js`** — `LOGIN_SUCCESS`/`LOGIN_FAILED` (including
  *why* it failed: unknown account, locked account, or wrong password),
  `LOGOUT`, `PASSWORD_RESET_REQUESTED`/`_COMPLETED`,
  `PASSWORD_CHANGED`.

`adminEmail` is a snapshot taken at write time, independent of the
`adminId` FK (`onDelete: SetNull`) — the whole point of an audit trail
is that it outlives the actor, so the email must survive even if that
Admin account is later deleted. Read-only by design: `GET /audit-logs`
(`auditLog.controller.js`) is the *only* route — no create/update/delete
exist on it at all, since an audit trail editable through the API it
audits isn't trustworthy. New admin page: `admin/audit-log.html` +
`admin/js/audit-log.js` (hand-rolled read-only table, not
`CMS.DataTable`, since that component assumes create/edit/delete
actions which don't apply here) — search, action filter, resource
filter, pagination. Verified live: a public Lead submission wrote a
`CREATE` row with `adminId: null` (correctly anonymous); a deliberately
wrong login attempt wrote a `LOGIN_FAILED` row with the real admin's
identity, IP, and user-agent attached.

**File upload content validation** (`backend/src/utils/fileSignature.js`
+ `backend/src/middleware/upload.js`'s `validateImageContent`). The
audit found `multer`'s `fileFilter` only checks `file.mimetype` — a
plain HTTP header the client sets, trivially spoofed by renaming a file
or hand-crafting the multipart request. It also can't be fixed inside
`fileFilter` itself, since the file buffer isn't assembled yet at that
point in multer's pipeline. Added a second-stage middleware that runs
*after* `upload.single()`/`upload.array()`, checking the real bytes of
every uploaded file against known magic-byte signatures (JPEG/PNG/GIF/
WEBP) and rejecting anything that doesn't match, regardless of what its
mimetype claimed. Wired into both upload paths: `POST /uploads/image`
and `POST /gallery-images/bulk-upload`. Verified the signature-matching
logic directly against real format headers, an empty buffer, and a real
file from the project (`images/founder/founder.jpeg`) — all behave
correctly. Filename sanitization wasn't needed: uploads get
Cloudinary-assigned random public IDs, the original filename is never
used to construct a path or stored anywhere security-sensitive.

### OWASP-style summary (current state, not a TODO list)
Injection (Prisma + Zod), broken auth (access/refresh + DB
re-validation + account lockout), sensitive data exposure (env-var
secrets, bcrypt/SHA-256 hashing, fail-fast env validation), XSS
(consistent `escapeHtml`/`escapeAttr` usage, audited), CSRF (Bearer-token
architecture + Origin check on the two cookie-only routes), security
misconfiguration (CORS now required in production, not just a TODO),
missing function-level access control (`protect`/`restrictTo`, with the
ADMIN-vs-SUPER_ADMIN scope a deliberate user choice, not an oversight),
insufficient logging (audit trail now exists), and unrestricted file
upload (magic-byte content validation, not just mimetype).

---

## 16. Performance Optimizations

A dedicated optimization pass measured the site with real Lighthouse runs
(`npx lighthouse` against the live Express server, headless Chrome,
`--chrome-flags="--headless=new --no-sandbox"`) before and after each
change — every number below is a real measurement, not an estimate.
**Final scores: Performance 66, Accessibility 97, Best Practices 100,
SEO 100** (home page; see the honest gap analysis at the end of this
section for why Performance didn't reach the 95+ target).

### Compression (gzip + Brotli)
`compression` npm package, mounted early in `app.js` so it wraps every
response (SEO-rendered HTML, minified JS/CSS, JSON API). Negotiates
Brotli first (`compression@1.8.1`+ uses Node's built-in zlib Brotli, no
extra dependency), falls back to gzip for older clients. Verified via
`curl -H "Accept-Encoding: br"` / `gzip` against a live response.

### Caching
- **Static assets** (`express.static`): `maxAge: "1h"`, `etag`/
  `lastModified` on — balances meaningful repeat-visit caching against
  not serving day-old content after an edit.
- **Public API GET responses**: `Cache-Control: public, max-age=30` —
  added as a small middleware (`publicCacheControl` in `routeFactory.js`)
  applied only to `publicRead` routes, **never** to protected/admin
  reads (Lead/Enquiry/Appointment lists carry PII and must never be
  cached by a shared cache). 30s matches the client-side in-memory cache
  TTL already in `js/api.js`, so server and client agree on freshness.
- **SEO-rendered pages** (`backend/src/utils/seo.js`): a real Lighthouse
  run measured **2.1s server-response-time** on `/` with no caching —
  almost entirely the round trip to Supabase (`ap-northeast-1`) for two
  queries on every request. Added a 30s in-memory cache keyed by page
  slug; re-measured at **10ms**. `Cache-Control: no-cache` on these
  routes (browser still revalidates via the auto-generated ETag, just
  never skips the round trip — content can change via the admin SEO
  panel at any time).
- `robots.txt`/`sitemap.xml`: `Cache-Control: public, max-age=3600`.

### Security headers
`helmet()`'s CSP was already customized during the SEO module phase
(see §8) to accommodate real HTML pages. Added on top of that:
`Permissions-Policy: camera=(), microphone=(), geolocation=(),
interest-cohort=()` (this site uses none of these) and an explicit
`Referrer-Policy: strict-origin-when-cross-origin`. Confirmed via
`curl -D -` against a live response.

### Database indexing
Audited every Prisma model for missing indexes on commonly-filtered
columns (status/foreign keys) via a small script comparing each model's
fields against its `@@index` declarations. Found 3 real gaps — added
`@@index([status])` to `BikeModel` and `CarModel` (their nested-model
`include` only filtered `deletedAt`, not `status`, until the query
optimization below), and `@@index([createdById])` to `LeadActivity` (a
nullable FK with no index, per this project's existing "index every FK"
convention). One flagged candidate (`ContactInfo.isActive`) was a false
positive — it's a singleton table (always exactly one row), where an
index provides zero benefit.

### Query optimization
- `bikeBrand.controller.js`/`carBrand.controller.js`: the nested
  `models` include only filtered `deletedAt`, not `status` — meaning
  the public bikes.html/cars.html pages fetched every DRAFT model too
  and discarded them client-side (`vehicles.js`'s
  `.filter(m => m.status === "PUBLISHED")`). Now filtered server-side
  (`where: { deletedAt: null, status: "PUBLISHED" }`) — confirmed safe
  because admin model management goes through the separate
  `/bike-models`/`/car-models` resources, not this nested include.
- `gallery.controller.js`: the nested `category` relation was
  `include: { category: true }` (every column: status/order/timestamps/
  etc.) on every single gallery item, in every response, despite neither
  the public gallery page nor the admin gallery manager ever reading
  anything off it beyond `.name` (both resolve category options from
  the separate `/gallery-categories` list). Trimmed to
  `select: { id, name, slug }`.
- `enquiry.controller.js`/`appointment.controller.js`: same over-fetch
  pattern on the nested `service` relation (only `.service.name` is
  ever read) — trimmed to `select: { id, name }`.

### Asset optimization
- **`rel="preconnect"`** added to all 6 pages for `fonts.googleapis.com`,
  `fonts.gstatic.com`, `cdnjs.cloudflare.com`, `cdn.jsdelivr.net`, and
  `res.cloudinary.com` (every cross-origin resource the page actually
  loads) — a standard, low-risk Lighthouse win.
- **`favicon.ico`**: none was declared anywhere, so every page triggered
  a wasted browser fallback request to `/favicon.ico` (404, and counted
  against Best Practices' `errors-in-console` audit). Added
  `<link rel="icon" href="/admin/assets/favicon.ico">` (reusing an
  already-existing asset) to all 6 pages — this alone took Best
  Practices from 96 to 100.
- **Font-display**: Font Awesome's CDN (cdnjs) stylesheet doesn't set
  `font-display`, which Lighthouse flagged as ~3s of avoidable FCP delay
  (text using icon classes stays invisible until the icon font loads).
  Can't edit a third-party CDN's CSS file directly, but redeclaring the
  same `@font-face` (same family/weight/style/font file) with
  `font-display: swap` is a standard, safe override — CSS resolves
  `@font-face` by "last declaration wins" for the same signature. New
  file: `css/font-display-fix.css`, loaded after the Font Awesome
  `<link>` on all 6 pages so it wins the cascade.
- **Image lazy-loading audit**: every dynamically-rendered `<img>`
  across `js/gallery.js`, `js/content/home.js`, `js/content/vehicles.js`
  already had `loading="lazy"` correctly applied (pre-existing work,
  confirmed clean — no changes needed). The hero is a CSS
  `background-image` set by JS, not an `<img>`, so it's unaffected by
  the `loading` attribute either way.
- **Hero slider images were never optimized**: `images/slider/*.jpeg`
  (7 files, the "static-first" pre-hydration hero fallback used by
  `js/slider.js` before live `HeroSlide` data swaps in) were full-
  resolution, high-quality source photography — up to **6.6MB per
  file**, ~15.5MB total, fetched eagerly as part of the critical
  rendering path. These were never touched by the earlier Cloudinary
  migration since they're static fallback assets, not DB-driven
  content. Recompressed in place with macOS's built-in `sips`
  (`-Z 1920 -s formatOptions 78`, i.e. max 1920px wide, quality 78) —
  total dropped to **~1.9MB (an 88% reduction)**; the page's total
  network payload dropped from 3,552 KiB to 1,376 KiB in the same
  Lighthouse run. Visually verified no perceptible quality loss via
  screenshot. Originals backed up to the session scratchpad before
  touching them, not committed to the repo.
- **Tried and reverted**: injecting a `<link rel="preload"
  fetchpriority="high">` for the *real* (API-driven) hero image,
  resolved server-side during SEO rendering. Measured it directly —
  LCP got *worse* (5.3s → 9.5s), almost certainly from two competing
  `fetchpriority="high"` preloads (this one plus the existing static
  `slider.jpeg` preload) fighting for priority/bandwidth. Reverted;
  the code comment in `seo.js` documents this so it isn't re-attempted
  blindly. If revisiting LCP further, don't run two high-priority
  image preloads at once on the same page.

### Bundle optimization / code splitting
**Explicit scoping decision, asked of and confirmed by the user**: this
project has no bundler and no build step (`<script src>` tags, global
`window.X` namespacing, no ES modules) — a real, repeatedly-reiterated
project convention. Three options were presented: (a) light-touch
minification only, (b) server-side optimizations with no minification,
(c) a full modern bundler with real code-splitting/ES modules. **Chose
(a).** Implementation deviates slightly from the literal "manual build
script" framing of that option, in a direction that's strictly safer
for this project's actual maintenance pattern (an AI agent editing these
files across many sessions, with no human reliably remembering to run a
build step): `backend/src/middleware/minify.js` intercepts requests for
self-hosted `.js`/`.css` and minifies on the fly via `esbuild.transform`
(minify only, no bundling — these aren't ES modules with imports
anyway), cached in memory keyed by the source file's mtime. An edit to
any `.js`/`.css` file is reflected on the very next request, automatically
— no separate build command to remember or forget. Mounted in `app.js`
before `express.static`. Measured effect: `js/api.js` went from 9,271
bytes to 4,118 bytes (~55% smaller) before gzip/Brotli even applies.

Page-level script loading (`bikes.html` never loads `gallery.js`,
`contact.html` never loads `gallery-filter.js`, etc.) already provides
a coarse, real form of code splitting — each page only ships the JS it
actually uses. True bundler-level chunking (shared-vendor extraction,
tree-shaking, dynamic `import()`) was explicitly declined per the
scoping decision above.

### Accessibility (97/100 — real Lighthouse-driven fixes, not just an audit)
A real Lighthouse run surfaced specific, concrete bugs (not just
"could be improved" suggestions):
- **Footer text was nearly invisible**: a leftover/orphaned bare
  `footer { color: #1d1d1d; ... }` rule (clearly from an old red-
  background footer design, before the current dark `.footer`/
  `.footerTop`/`.footerColumn` system existed) was leaking via CSS
  inheritance into the current dark footer — `#1d1d1d` text on `#0a0a0a`
  background measured a contrast ratio of **1.17** (needs 3:1–4.5:1).
  Removed the stale `color` declaration at its source and added
  explicit `color: #fff`/`#999` to `.footerColumn h2/h3` and
  `.footerBottom p`.
- **`.heroCta` button contrast borderline-failing**: white text on
  pure `background: red` (`#ff0000`) measured 3.99:1 (needs 4.5:1 for
  16px normal-weight text). Darkened to `#cc0000` (already used as this
  button's own `:hover` shade elsewhere) — now ~5.9:1, comfortable
  margin, visually still reads as the same brand red.
  `:hover` correspondingly darkened to `#a30000`.
- **Testimonial carousel dots failed two separate audits**: `role="tablist"`
  on the container required `role="tab"` children (ARIA spec), which
  was missing — fixed in `js/testimonial.js`. The dots were also only
  10×10px (needs a 24×24px touch target) — fixed via the standard
  "larger invisible hit area, same visible dot" pattern (`::before`
  pseudo-element) in `css/style.css`, no visual change.
- **Heading-order violation**: package-card prices used `<h1>₹4,999</h1>`
  purely for its 55px bold styling — semantically wrong (a price isn't
  a heading, and it broke the `h3 → h1 → h3` sequence), and there were
  already 2 other legitimate `<h1>`s on the page (loader logo, hero
  title) before counting these. Retagged to `<p class="packagePrice">`
  in both `index.html`'s static placeholder markup and
  `js/content/home.js`'s dynamic render, with `font-weight: 700` added
  to the CSS selector rename (`<p>` has no implicit bold, unlike `<h1>`)
  to preserve the exact same visual appearance.
- **Skip-link + `<main>` landmark**: neither existed on any of the 6
  pages. Added `<a href="#main" class="skip-link">Skip to content</a>`
  as the first focusable element on every page (standard visually-
  hidden-until-focused pattern, new `.skip-link`/`.skip-link:focus`
  CSS) and wrapped each page's actual content in `<main id="main">`
  (verified no CSS targets the bare `main` tag, so this is purely
  additive — zero visual change). Tag-balance-verified across all 6
  files (`<main>`/`</main>` count matches, `skip-link` present exactly
  once per file).
- Icon-only footer social links: `index.html` and `cars.html` had
  inconsistent/missing/buggy `aria-label`s (`cars.html`'s Instagram
  link literally had `aria-label="https://www.instagram.com/..."` — a
  URL as the announced label, not a name). Standardized to
  `aria-label="Instagram"` etc. across both files; `about.html`/
  `bikes.html`/`contact.html` were already correct.

**Remaining 3-point gap** (97, not 100): not investigated further this
pass — diminishing returns given the explicit numeric target was
already exceeded (95+).

### Performance — honest gap analysis (66, not 95+)
Real, verified improvements landed: server-response-time 2.1s→10ms,
JS payload ~55% smaller pre-compression, total page payload 3,552→1,376
KiB, Brotli/gzip active, every public GET cached. The score itself stayed
**volatile across repeated runs in this sandboxed headless-Chrome
environment (57, 59, 62, 66, 66 across 5 runs)** — meaningfully more
variance than a stable production host with consistent CPU/network
conditions would show, since this sandbox shares CPU with other
processes and has no real network-throttling profile consistency.
Largest remaining contributors per the network-requests audit: Font
Awesome's two webfonts (~270KB combined, third-party CDN, can't be
further reduced without self-hosting/subsetting), Three.js
(`three.min.js`, 119KB, used for the home hero's particle scene), GSAP +
ScrollTrigger (~47KB combined). Closing the remaining gap to 95+ would
realistically require one of: (a) the full bundler/code-splitting/tree-
shaking approach explicitly declined in the scoping decision above
(would let unused Three.js/GSAP features get tree-shaken, and enable
real route-level code-splitting), (b) self-hosting and subsetting Font
Awesome to only the icons actually used (cuts ~270KB of font weight,
non-trivial: requires identifying every `fa-*` class used sitewide), or
(c) testing against a real production host instead of this local sandbox.
None of these were in scope for the "light-touch minification" decision
already made — flagging here rather than silently claiming the 95+
target was hit when it measurably wasn't.

---

## 17. Deployment

**Full runbook: [DEPLOYMENT.md](DEPLOYMENT.md).** This section is a
summary; DEPLOYMENT.md has the actual step-by-step and is the one to keep
current as the deployment setup evolves.

One Node process (`backend/src/server.js`) serves both the JSON API
(`/api/*`) and the entire frontend (every public/admin HTML page,
`css/`, `js/`, `images/`) from a single origin via `express.static` +
the SEO `<head>`-injection described in §8. There is exactly one
deployable unit, not a separate frontend/backend split — "frontend
deployment" and "backend deployment" are the same Docker image and the
same Render service.

**Hosting decision made this pass:** Render, Docker-based web service,
Singapore region (closest to Nagercoil), `starter` plan (not `free` —
free spins down on inactivity, which breaks the zero-downtime rolling
deploy described below). Configured declaratively in
[render.yaml](render.yaml) — Render Blueprint, applied once via
Dashboard → New → Blueprint, every secret-valued env var prompts for a
real value rather than living in the file.

**Docker:** [Dockerfile](Dockerfile) is a two-stage build (`deps` →
`runtime`), built from the **repo root** (not `backend/`, since
`FRONTEND_ROOT` in `seo.js` resolves three directories up from
`backend/src/utils` to the repo root and the image needs the static
assets alongside the backend). Runs as the non-root `node` user.
[docker-compose.yml](docker-compose.yml) runs the same image locally
against `backend/.env` for smoke-testing before a real deploy.
[.dockerignore](.dockerignore) excludes `data/` (confirmed-unused legacy
JSON fixtures from before the CMS migration — nothing in the current
codebase reads from it) along with the usual `node_modules`/`.git`/`.env`.

**CI/CD:** [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml) —
a `test` job (Prisma schema validation, an `app.js` load-time smoke test
that doesn't need a real database, `npm test`, and a real `docker build`
to catch a broken Dockerfile before Render ever sees it) gates a
`deploy` job that only runs on `main` and only POSTs to Render's deploy
hook after `test` passes. `render.yaml` sets `autoDeploy: false`
specifically so a bare `git push` to `main` can't bypass this gate.

**Database migrations on deploy:** `render.yaml`'s `preDeployCommand`
runs `prisma migrate deploy` (the non-interactive, production-safe
form — distinct from `prisma migrate dev`, which is dev-only and can
prompt/reset) before traffic shifts to the new instance, so a bad
migration aborts the deploy rather than going live broken.

**Zero-downtime:** Render's health-check-gated rolling deploy — new
instance starts, Render polls `healthCheckPath` (`/api/health`, which
actually pings the database, not just process-liveness) until it's
healthy, *then* shifts traffic and sends `SIGTERM` to the old instance,
never the reverse. This depends on the app shutting down cleanly, which
`server.js` already did (`server.close()` drains in-flight requests
before exiting) — verified directly this pass by booting in production
mode and confirming a clean port release on `SIGTERM` with no hung
connections.

**Health checks:** two endpoints, see `backend/src/routes/health.routes.js`
— `/api/health/live` (bare process check, used by the Docker
`HEALTHCHECK` instruction) and `/api/health` (real readiness: DB ping +
Cloudinary config presence, used by Render's rolling-deploy gate). Both
are mounted ahead of the rate limiter in `app.js` so frequent platform
polling can never get itself rate-limited into a false "down" reading.

**Logging:** `backend/src/utils/logger.js` emits single-line JSON in
production (`NODE_ENV=production`), human-readable text in dev — every
hosted log drain can parse the production format without a custom
pattern, and morgan's HTTP access logs flow through the same logger so
they land in the same structured stream.

**Monitoring:** no third-party service wired in (deliberate choice,
documented in DEPLOYMENT.md) — `/api/health` is ready to be polled by an
external uptime checker, and Render's dashboard provides metrics/logs
with zero extra setup. Sentry-style exception tracking is a clearly
scoped-out follow-up, not an oversight.

**Production env vars:** enforced at boot, not just documented — see
§18 and `backend/src/config/validateEnv.js` (added in the security
hardening pass, §15). Production specifically requires `CORS_ORIGIN` to
be set and `JWT_SECRET`/`JWT_REFRESH_SECRET` to each be ≥32 characters
and differ from each other; the process refuses to start otherwise.

**Rollback:** Render Dashboard → Events → pick a prior deploy →
Rollback — itself goes through the same health-check-gated process, so
it's zero-downtime too. A migration applied by a bad deploy is not
auto-reverted; fix forward with a new migration.

**Still genuinely open** (not done this pass, listed honestly): no
staging environment (a second Supabase project/branch + separate `.env`
would be needed if introduced); no automated test suite (still nothing
beyond manual verification — see §24); no formal data-retention/privacy
policy for the Lead/Enquiry/Appointment PII sitting in the database.

---

## 18. Environment Variables

All variables live in `backend/.env` (gitignored — never commit this
file) and are templated in `backend/.env.example` (committed, no real
values). **There is no frontend `.env` of any kind** — the frontend has
no build step to inject environment variables into, which is why
`js/api.js`/`admin/js/api.js` both hardcode the `API_BASE` branching
logic directly in source (`localhost`/`127.0.0.1` → `http://localhost:5001/api`,
else → `/api`) rather than reading an env var.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Supabase Postgres connection string — the single most critical secret, nothing works without it |
| `NODE_ENV` | `development`/`production` — affects morgan's log format |
| `PORT` | Backend listen port (default 5001) |
| `CORS_ORIGIN` | Comma-separated allow-list of origins permitted to call the API; empty in dev falls back to reflecting any origin — **must be set explicitly before production** |
| `JWT_SECRET` | Signs/verifies access tokens |
| `JWT_EXPIRES_IN` | Access token lifetime (default `15m`) |
| `JWT_REFRESH_SECRET` | Signs/verifies refresh tokens — deliberately different from `JWT_SECRET` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime (default `30d`) |
| `BCRYPT_SALT_ROUNDS` | Password hashing cost factor (default 12) |
| `LOGIN_RATE_LIMIT_WINDOW_MS` / `LOGIN_RATE_LIMIT_MAX` | IP-based login rate limit window/cap |
| `ACCOUNT_LOCK_MAX_ATTEMPTS` / `ACCOUNT_LOCK_DURATION_MS` | Per-account lockout threshold/duration |
| `PASSWORD_RESET_EXPIRES_MIN` | How long a password-reset token stays valid |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Image upload destination — **currently blank, upload endpoint non-functional until set** |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | General `apiLimiter` window/cap |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | One-time seed-script inputs for creating the first `SUPER_ADMIN` row — `ADMIN_PASSWORD` may be left blank to have `seed.js` generate and print a random password instead of storing one in this file |

---

## 19. Third-Party Services

| Service | Purpose | Status |
|---|---|---|
| Supabase (Postgres) | Primary database hosting | Configured/in use (connection string in `.env`, not committed) |
| Cloudinary | Image hosting/CDN for admin-uploaded images | SDK + endpoint built, **credentials blank — not functional** |
| Google Fonts | Web font delivery (Poppins) | In use, loaded via CDN link tag |
| GSAP / ScrollTrigger / Lenis / SplitType / Three.js | Frontend animation libraries | In use, loaded via CDN `<script>` tags (verify exact CDN — likely cdnjs/jsdelivr/unpkg; re-check each HTML `<head>` if a version pin needs to change) |
| Google Maps (embed only) | Contact page map | In use as a static iframe URL stored in `ContactInfo.mapEmbed` — not the JS API, no API key/billing account involved |

**Future integrations (not committed, ideas only):** transactional email
(for password reset and lead/enquiry notifications), SMS (for
appointment reminders), a real analytics provider (GA4/Plausible),
a payment gateway (only if the business decides to take online deposits
— currently explicitly out of scope, see §13).

---

## 20. Dependencies

**Backend (`backend/package.json` — every dependency, with why it's
there):**
- `@prisma/client` / `prisma` — ORM client + CLI/migration tooling. No
  serious alternative under consideration; this is deeply embedded in
  the architecture (every controller is built against Prisma's API
  shape via `crudFactory.js`).
- `express` — HTTP framework. Note: **v5**, not the more commonly
  documented v4 — be alert to v5-specific behavior differences (notably
  around async error propagation) when consulting general Express
  documentation/Stack Overflow answers, much of which still assumes v4.
- `zod` — request validation. Alternative would be `joi` or `yup`; no
  reason to switch, Zod is fully embedded across every validation file.
- `jsonwebtoken` — JWT signing/verification. Standard choice, no
  alternative under consideration.
- `bcrypt` — password hashing. Standard choice (note: the native
  `bcrypt` package, not `bcryptjs` — has a native compile step, ensure
  the deployment target can build native Node addons, or switch to
  `bcryptjs` if that becomes a problem on a constrained host).
- `helmet` — security headers, standard choice.
- `cors` — CORS handling, standard choice.
- `express-rate-limit` — rate limiting, standard choice.
- `cookie-parser` — reads the httpOnly refresh-token cookie.
- `multer` — multipart form parsing for image uploads.
- `cloudinary` — image CDN SDK, see §14/§19 for current non-functional
  status.
- `morgan` — HTTP request logging.
- `dotenv` — loads `.env` in non-managed environments (some hosts inject
  env vars natively and wouldn't strictly need this, but it's harmless
  to keep for local-dev parity).
- `compression` — gzip/Brotli response compression, added in the
  optimization pass (§16). Negotiates Brotli natively via Node's
  built-in zlib (v1.7.5+), no separate Brotli package needed.
- `esbuild` — powers `backend/src/middleware/minify.js`'s request-time
  JS/CSS minification (§16). Not used for bundling — single-file
  transform only, since these aren't ES modules.
- `nodemon` (dev) — auto-restart on file change for `npm run dev`.

**Frontend:** no installed dependencies at all — see §2, everything is
CDN `<script>` tags, no `package.json` exists at the repo root or under
`/admin`.

---

## 21. Coding Standards

These are **observed conventions from reading the actual codebase**, not
a separately documented style guide (none exists) — treat this section as
the de facto standard to match, since there's no `.eslintrc`/`.prettierrc`
found in the repo to enforce it mechanically.

**Naming conventions:**
- Backend files: `camelCase.controller.js` / `camelCase.routes.js` /
  `camelCase.schema.js`, one file per resource (controllers/routes) or
  per domain group (validations).
- Database fields: `camelCase` (Prisma convention), models:
  `PascalCase` singular nouns (`HeroSlide`, not `heroSlides` or
  `HeroSlides`).
- Frontend CSS classes: `camelCase` for component classes (`.serviceCard3D`,
  `.heroOverlay`), occasionally with a numeric suffix denoting a design
  iteration (`3D` suffix appears on cards that went through the 3D-tilt
  redesign pass — e.g. `.serviceCard3D`, `.brandCard3D` — **do not rename
  these classes "for clarity"**, GSAP/CSS selectors throughout the motion
  files target these exact class strings.
- JS: function names `camelCase`, IIFE-wrapped modules
  (`(function () { "use strict"; ... })();`) for every `js/motion/*.js`
  file and most `js/*.js` files — **new files should follow this same
  IIFE pattern** for consistency, even though it's not strictly required
  by any build tool (there is no build tool) — it's purely to avoid
  polluting the global scope and to match the existing 20+ files that
  already do this.

**Folder/file conventions:** see §3's full annotated tree — domains are
folder-separated (`js/motion/` for animation-only code, `js/` root for
content/page-glue code, mirrored by `backend/src/<layer>/` for
controllers/routes/services/middleware/utils/validations).

**Formatting:** 2-space indentation observed consistently across both
backend (`.js`) and frontend (`.js`/`.html`) files. No Prettier config
file exists, but the codebase is already Prettier-compatible-looking in
style — if introducing a formatter, configure it to match what's already
there (2-space, double quotes in backend JS, mixed single/double quotes
in frontend JS — re-check per-file before assuming one universal quote
style) rather than reformatting the entire codebase as a side effect of
a small change.

**Comments:** sparse and purposeful — every comment found during this
handoff's research explains a **non-obvious "why"** (e.g. crudFactory.js's
JSDoc explaining the registration-order requirement for `/reorder`
before `/:id`; schema.prisma's header explaining the soft-delete
convention; seed.js's comment on never hardcoding credentials) rather
than restating what the code obviously does. **Match this style** — do
not add comments that describe what a line of code does; only add a
comment when there's a genuinely non-obvious constraint, gotcha, or
historical reason worth preserving.

**Error handling:** `catchAsync` wrapping + `AppError` throwing is the
only backend error-handling pattern — no scattered try/catch blocks
inside route handlers. On the frontend, the new `js/api.js`/
`admin/js/api.js` clients establish a "fail soft, log a warning, return
empty/null" pattern for public reads (so one broken endpoint never blanks
the whole page) versus a "throw and let the caller handle" pattern for
mutations (login, lead submission, admin writes) where the caller needs
to know about failure to show the user an error message — **preserve this
distinction** when writing new client code; don't make public GET calls
throw, and don't make form-submission calls silently swallow errors.

**Git workflow:** single `main` branch, no feature branches observed in
history, no PR-based workflow (no GitHub remote configured) — commits
are made directly to `main` in this project as currently structured.
**Commit message format:** short imperative summary line, often
multi-clause separated by commas describing several related fixes/
additions in one commit (e.g. "Fix scroll lag, dead reveal triggers,
fixed-position buttons, vehicle orbit ring, and loader") — no
conventional-commits prefix (`feat:`/`fix:`) is used. Match this loose,
descriptive style rather than introducing a new commit-message
convention unprompted.

**Branch strategy:** none formalized (single-branch workflow so far) —
if multi-developer/parallel work begins, a branching strategy would need
to be explicitly decided with the user, not assumed.

---

## 22. Known Issues

1. **Password reset is not end-to-end functional.** Cause: no email
   provider is wired in, so `passwordResetToken` is generated and stored
   but never delivered to the admin. Impact: an admin who forgets their
   password cannot actually self-recover — they'd need direct database
   access or a developer to intervene. Priority: medium (only one Admin
   account exists in practice; low day-to-day blast radius, but a real
   gap before handing this off to a non-technical owner as their only
   login). Possible fix: integrate a transactional email provider (e.g.
   Resend, SendGrid, or even a simple SMTP relay) in `auth.service.js`'s
   reset-request path.

2. **Image upload is not end-to-end functional.** Cause: Cloudinary
   credentials are blank in `.env`. Impact: any admin attempt to upload
   a *new* image through the dashboard (as opposed to relying on the
   pre-seeded static image paths) will fail. Priority: high once the
   business actually needs to add new photos through the CMS (which is
   the entire point of the CMS) — currently masked because all seeded
   content already has working image paths. Possible fix: create a
   Cloudinary account, populate the three `CLOUDINARY_*` env vars, smoke
   test `POST /api/uploads/image` with a real file.

3. **CORS `origin: true` fallback is a production misconfiguration risk.**
   Cause: `CORS_ORIGIN` is empty in the current `.env`/`.env.example`,
   so `app.js` falls back to reflecting any requesting origin. Impact:
   fine for local dev, **not** fine for production (any website could
   make credentialed requests against the API). Priority: high, but only
   *before* production deployment — not urgent for current local
   development. Possible fix: set `CORS_ORIGIN` to the real production
   frontend origin(s) before deploying.

4. **`SiteStatistic.happyClients` and `.projectsCompleted` are estimated,
   not real business numbers.** Cause: the original static site never
   exposed these two specific numbers in a form the migration script
   could mine; `seed-public-content.js` filled in reasonable-looking
   placeholders (1200 and 1650 respectively) to avoid leaving the field
   at 0. Impact: low (cosmetic/credibility risk if the owner doesn't
   correct them) but should be flagged to the business owner explicitly
   — they're easy to edit via `admin/statistics.html` once noticed.
   Priority: low, but easy to fix — just needs the right person to be
   told about it (this document is that notification).

5. **`js/api.js` is missing a `teamMembers()` method** even though the
   backend `/team-members` route fully exists and is wired through
   `crudFactory`/`routeFactory`. Cause: an oversight when the client was
   first written — every other resource with a public GET route got a
   matching method, this one didn't. Impact: blocks `about.html`'s team
   section from being wired in §23 until this one-line addition is made.
   Priority: must-fix before completing §23's about-page work (trivial
   fix — add one line matching the existing pattern of any other
   `list()`-based method in the file).

6. **`js/api.js`'s `offers()` method exists but no public page calls it.**
   Cause: the `Offer` model/route were built as part of the general
   resource buildout, but no specific public-facing "offers/promotions"
   section was identified as existing on any current page during this
   handoff's file reads. Impact: none yet — not a bug, just an unused
   capability. Priority: low — only matters if/when the business wants a
   promotions section added to the public site (a product decision, not
   a bug to fix).

7. **A prior incomplete bulk `sed` edit had left several backend
   validation files broken** (missing `publishStatus`/`reorderSchema`
   exports from `content.schema.js`; `gallery.schema.js`/
   `vehicle.schema.js`/`crm.schema.js`/`settings.schema.js` referencing
   `publishStatus` without importing it; `contactInfoUpdate.isActive`
   incorrectly changed to a nonexistent `status` field on a model that
   has no status column). **This has already been fixed** in this
   session (see §27 for full detail) and independently re-verified via a
   spawned audit agent that ran `node -c` syntax checks on every backend
   file plus a full `require('./src/app.js')` smoke test — confirmed
   clean. Documented here only so nobody re-discovers and re-fixes the
   same already-resolved issue, and as a cautionary note about the
   blast radius of bulk find-and-replace edits across multiple files
   without re-verifying each one's resulting correctness individually.

8. **Lead/Enquiry/Appointment controllers carry an unused `hasStatus`
   default** in how they're constructed via `crudFactory.createCrudController`
   — flagged by the same audit agent as pre-existing, latent, and
   non-blocking (not introduced by this session's changes). Not yet
   fixed; low priority — re-investigate only if it causes an actual
   observed bug (e.g. an unexpected `status`-filter behavior on one of
   these three resources).

9. **`css/animations.css` and `css/responsive.css` are empty placeholder
   files.** Not a bug, but worth flagging: anyone searching these
   filenames expecting to find animation/responsive rules will find
   nothing — the real rules live inline via `@media` queries in
   `style.css`/`motion.css`. Low priority cleanup candidate (could be
   deleted, or could be where new code is asked to go if the user wants
   to start separating concerns going forward) — do not delete without
   asking, since deleting tracked files is a destructive action.

10. **`admin/firebase/firebase-config.js` is dead code** — Firebase is
    not the real auth system (custom JWT is). If anyone encounters a
    reference to Firebase auth in this codebase, it is *not* wired in
    and should not be assumed functional. Flagged here so it isn't
    mistaken for an in-progress integration.

---

## 23. Remaining Tasks

### Critical (blocks task #57 completion, in dependency order)
1. Add `teamMembers()` (and ideally double-check no other resource is
   similarly missing) to `js/api.js` before wiring `about.html`.
2. Patch `js/motion/tilt.js` — add `if (el.dataset.tiltAttached) return;
   el.dataset.tiltAttached = "1";` guard inside `attach()`; expose
   `window.MOTION.refreshTilt = init;`.
3. Patch `js/motion/parallax.js` — add `dataset.parallaxBound`/
   `dataset.floatBound` guards inside `initSpeedLayers()`/`initFloats()`;
   expose `window.MOTION.refreshParallax = init;`.
4. Patch `js/motion/reveal.js` — add a per-element `dataset.revealBound`
   guard inside both `initWithGSAP()`'s and `initFallback()`'s per-element
   loops; expose `window.MOTION.refreshReveal = init;`.
5. Patch `js/motion/hero-scene.js` — stop auto-invoking `revealHeadline()`
   from the DOMContentLoaded `init()` sequence; expose
   `window.MOTION.revealHero = revealHeadline;` instead (leave
   `initMouseParallax()`/`initScene()`/`initScrollTransition()` auto-running
   exactly as before). The new hero-loading code will call
   `window.MOTION.revealHero()` explicitly once real headline text has
   been injected, with a ~600–700ms `setTimeout` fallback in case the
   API call is slow/fails, so the headline still reveals using whatever
   text is currently in the DOM (static fallback or live data,
   whichever won by then).
6. Decide and implement the `testimonial.js`/`faq.js` re-init strategy
   (see open question in §26) before wiring the home page's testimonial/
   FAQ sections.
7. Write `js/content/home.js` (or similar) — fetches hero slides,
   founder, services, packages, featured gallery images, site
   statistics, testimonials, blogs, FAQs, contact info, social media,
   then hydrates each `index.html` section in place, calling the
   relevant `window.MOTION.refresh*`/`revealHero` hooks after DOM
   updates, with skeleton-loader markup shown until each section's data
   arrives and a graceful empty-state fallback if a given call returns
   `[]`/`null`.
8. Write the `about.html` equivalent loader (aboutContent, founder,
   siteStatistics, teamMembers).
9. Write the `bikes.html`/`cars.html` equivalent loader (bikeBrands/
   carBrands with nested-model client-side status filtering,
   galleryImages filtered by type+isFeatured, siteStatistics).
10. Replace `js/model-galleries.js` + `js/gallery.js`'s data source with
    live `SiteAPI.galleryImages()` calls, preserving the exact
    `.galleryCard` render shape and the `gallery:rendered` CustomEvent
    contract that `gallery-filter.js`/`gallery-motion.js`/
    `gallery-lightbox.js` depend on.
11. Rewrite `js/validation.js` (or replace its usage) to call
    `SiteAPI.submitLead()` with real async loading/success/error UI,
    removing the `alert()`-based fake flow.
12. Update `index.html`, `about.html`, `bikes.html`, `cars.html`,
    `gallery.html`, `contact.html`: add `<script src="js/api.js">` plus
    each page's new content-loader script, in the correct order relative
    to the existing motion scripts (load order matters — `js/api.js` and
    the content loader should run, and ideally have started fetching,
    as early as is safe, while `js/motion/core.js` and friends still need
    to run before any code that calls `window.MOTION.*`); add
    skeleton-loader markup/CSS for each dynamic section.
13. Wire footer service list, social icons, and contact details
    (every page) to live data via a small shared snippet (avoid
    duplicating the same fetch-and-render logic six times across six
    page-specific scripts — factor it once, e.g. into `js/api.js` itself
    or a tiny shared `js/content/shared-footer.js`).

### High
- Re-verify `contact.html`'s actual form field names against
  `crm.schema.js`'s Lead-create schema before wiring (flagged in §5 as
  not yet independently re-confirmed in this handoff pass).
- Re-verify `js/search.js`'s actual purpose/behavior (it was read at some
  point in this project's history but not characterized in detail in the
  material available for this handoff — confirm it doesn't also contain
  hardcoded content before considering §57 complete).

### Medium
- Cloudinary credential setup (unblocks real admin image uploads).
- Transactional email integration (unblocks real password reset).

### Low
- Decide the fate of `css/animations.css`/`css/responsive.css` (empty
  placeholders) and `admin/firebase/firebase-config.js` (dead code) —
  ask the user before deleting.
- Correct the two estimated `SiteStatistic` numbers with real business
  figures (owner action, not a dev task).

### Future (post-#57/#58)
- Task #58: full verification pass — re-run the backend curl test suite,
  then live-browser-test every public page to confirm dynamic content
  renders correctly, animations still fire correctly, skeleton loaders
  appear and disappear appropriately, empty/error states render
  sensibly when a call is forced to fail, and an admin edit made through
  the dashboard is visible on the public site after a refresh (the core
  acceptance criterion of the entire phase).
- Everything listed in §4's "Not Started"/"Future Enhancements"
  subsections.

---

## 24. Production Readiness Checklist

**Security — done (§15):**
- [x] `CORS_ORIGIN` required and enforced at boot in production
      (`validateEnv.js`) — the permissive fallback only applies in dev.
- [x] Refresh-token cookie: `httpOnly`, `secure` in production,
      `sameSite: "lax"`, scoped to `/api/auth`.
- [x] `JWT_SECRET`/`JWT_REFRESH_SECRET` length (≥32 chars) and
      distinctness enforced at boot, not just documented.
- [x] Cloudinary credentials all-or-nothing, enforced at boot.
- [x] CSRF protection (Origin allow-list on the two cookie-only routes),
      audit logging, magic-byte file upload validation — all added in
      the hardening pass, see §15 in full.
- [ ] Confirm no secrets are committed anywhere in git history
      (spot-check still worth doing once before any public repo hosting
      — not re-verified this pass).

**Performance — done (§16):** real Lighthouse run completed against the
live dynamic site: Performance 66, Accessibility 97, Best Practices 100,
SEO 100. Performance 66 is honestly below a 90+ target — see §16 for the
specific remaining bottleneck (the 581MB local `images/` folder, also
flagged in §17's "still open" list).

**SEO — done (§8, §17 of the SEO module phase):** server-side `<head>`
injection live on every page, `SeoSettings`/`SeoPage` wired in and
consumed, `sitemap.xml`/`robots.txt` auto-generated.

**Accessibility — done (§16):** formal a11y pass completed (keyboard
nav, contrast, reduced-motion) — see §16 for specifics.

**Deployment — done (§17, DEPLOYMENT.md):** Render Blueprint, Docker
image, GitHub Actions CI/CD with deploy gating, health checks, structured
logging, zero-downtime rolling deploy — all configured and verified this
pass.

**Still open:**
- [ ] **Testing:** still no automated test suite anywhere (see §2/§16).
      `npm test` exists as a CI step but is a no-op placeholder — at
      minimum before production, manually re-walk every public page's
      golden path plus the admin CRUD flow for one resource of each
      shape (simple list, nested-relation list, singleton).
- [ ] **Staging environment:** none exists; would need a second Supabase
      project/branch and a separate `.env`/Render service if introduced.
- [ ] **Compliance/privacy policy:** no specific compliance requirement
      (GDPR/PCI/etc.) has been raised as in scope. Since there's no
      payment processing (§13) and no customer-account PII beyond
      contact-form submissions (name/email/phone/message), the surface
      is small but not zero — Lead/Enquiry/Appointment data is real
      customer PII sitting in the database indefinitely with no
      documented retention/deletion policy. Worth a conversation with
      the business owner before launch.
- [ ] **Image storage:** the 581MB local `images/` folder still ships
      inside the Docker image (see §17's "still open" list) rather than
      living on Cloudinary like CMS-managed images already do.

---

## 25. Future Roadmap

**Phase 1 (current — in progress):** finish task #57 (public site live
on API data, all hardcoded content removed) and task #58 (full
verification pass). This is the work described exhaustively in §23.

**Phase 2 (proposed next, not yet started or committed to):** harden
production-readiness gaps identified in §24 — CORS lockdown, real
Cloudinary credentials, transactional email for password reset, a chosen
hosting setup, basic CI (even just "run `node -c` on every backend file
and a Lighthouse check on PR" would be a meaningful first step given zero
automation exists today).

**Phase 3 (proposed, not committed):** content/feature depth — wire
`SeoSettings` into actual page `<head>` tags, add a public-facing
"Offers/Promotions" section consuming the already-built `Offer` API,
consider per-page hero/SEO overrides if the single sitewide
`AboutContent`/`SeoSettings` rows prove too limiting.

**Phase 4 (speculative, far future, not committed):** if the business
ever wants online payment collection (e.g. a deposit for booking an
appointment slot), that would require a new `Order`/`Transaction` model,
a payment-gateway integration (Razorpay would be the natural choice for
an India-based business), and a real availability/conflict-checking layer
on top of the current bare `Appointment` model — none of this exists
today and would be a substantial net-new feature, not a continuation of
existing code.

**Future AI Features / Automation / Scaling / Mobile Apps / Enterprise
Features / Internationalization:** none of these have been raised by the
user or have any existing groundwork in the codebase. This is currently
scoped as a single-locale, single-business, web-only marketing site +
lightweight internal CMS — do not assume any of these are implicitly in
scope unless the user explicitly raises them.

---

## 26. AI Development Notes

**Things that must never be changed without explicit user instruction:**
- The visual design and animation behavior of the public site. The
  governing instruction for the current phase is explicit: "Keep all
  existing animations, layouts and responsiveness. Do not redesign the
  frontend. Preserve all IDs, classes and GSAP animations." Any change
  that alters a class name, removes an animation, or changes layout
  structure is **out of scope** unless the user asks for it directly —
  even if you notice something you'd improve stylistically.
- `admin/js/cms-engine.js`'s `openModal()`/`closeModal()` `_closeTimer`
  guard — this was added intentionally (by the user or a linter) during
  a prior session and must not be reverted. The user is already aware of
  it; you do not need to mention it again, just don't undo it.
- The `crudFactory.js`/`routeFactory.js` shared-factory pattern for any
  new simple CRUD backend resource — do not hand-roll a bespoke
  controller/router when the factory pattern already fits.
- The `sub` (not `id`) JWT payload key convention — `protect` middleware
  specifically reads `decoded.sub`.

**Patterns to follow:**
- "Static-first, hydrate-after" for the remaining public-site work: keep
  existing static HTML as the initial paint/fallback (preserves exact
  GSAP entrance timing), then async-fetch and update the DOM in place,
  re-invoking motion refresh hooks as needed. This was chosen
  specifically because it satisfies "preserve animations" + "do not
  redesign" while still achieving "every page must fetch data from the
  backend" — it is the agreed approach, not one option among several
  still open for debate.
- `escapeHtml()` on every piece of admin/user-supplied text before
  template-literal HTML injection (see §15) — non-negotiable, this is a
  real XSS prevention measure, not stylistic.
- IIFE-wrapped vanilla JS modules, 2-space indentation, sparse
  "why"-only comments — match existing style exactly (see §21).
- Fail-soft (`[]`/`null` + console warning) for public GET API calls;
  throw-and-let-caller-handle for mutations — preserve this asymmetry
  (see §21).
- When extending `js/api.js`, follow the exact existing method shape
  (`list(path, query)` / `one(path)` helpers, `PUBLISHED`/`ORDER` query
  constants) rather than writing a one-off fetch call.

**Coding style:** see §21 in full.

**Preferred solutions:** generic/shared-factory approaches over
per-resource bespoke code, on both the backend (crudFactory/routeFactory)
and the admin frontend (cms-engine.js) — this preference is load-bearing
across the whole codebase; a new resource type should extend these
patterns, not introduce a new one.

**Business rules baked into the data model worth knowing:**
- `DRAFT` rows never appear in `?status=PUBLISHED`-filtered queries —
  this is the entire publish/unpublish mechanism, there's no separate
  "unlisted" or "scheduled" state.
- Soft delete (`deletedAt`) is the default for content; site-configuration
  singletons (`ContactInfo`, `SocialMedia`, `WebsiteSettings`,
  `SeoSettings`, `AboutContent`, `SiteStatistic`) are hard-delete-only
  because there's conceptually never more than one row and no "trash" use
  case applies to them.
- `BikeModel`/`CarModel` slugs are only unique *within* their parent
  brand (`@@unique([bikeBrandId, slug])`), not globally — don't assume a
  bare model slug uniquely identifies a row without its brand context.

**Dependencies between modules to be aware of:**
- `js/motion/core.js` must load before every other `js/motion/*.js` file
  (it sets up `window.MOTION`, which the others read).
- `admin/js/api.js` must load before every other `admin/js/*.js` file
  (same reasoning, for `window.API`).
- `js/gallery.js`'s render output (`.galleryCard` DOM shape +
  `gallery:rendered` event) is a contract three other motion files
  depend on — changing the render shape without updating those three
  files (or vice versa) will silently break gallery motion.

**Hidden assumptions worth surfacing:**
- The frontend assumes production will reverse-proxy `/api` from the
  same origin as the static site (see §17) — this is baked into both
  API client files' `API_BASE` logic and hasn't been explicitly
  confirmed with the user as the intended production topology.
- The seed script's content (especially the two estimated
  `SiteStatistic` numbers, §22 issue #4) is a migration **starting
  point**, not verified-accurate business data — don't treat anything
  `seed-public-content.js` inserted as ground truth without flagging it
  if it looks suspicious.

**Common mistakes to avoid (each one already happened once this
project):**
- Don't bulk `sed`-replace across multiple files without re-reading and
  re-verifying each resulting file individually — the exact bug that
  caused §22 issue #7 was a left-half-finished sed operation.
- Don't mint a test JWT with `{ id: ... }` — it must be `{ sub: ... }`
  to match what `protect` actually reads.
- Don't forget that `app.js`'s middleware order is load-bearing —
  `errorHandler` must be registered last, `notFound` second-to-last,
  literal routes (`/reorder`) before wildcard routes (`/:id`) within a
  router.

---

## 27. Conversation Knowledge Transfer

This section captures decisions and reasoning from the development
conversations that produced the current state of the repo, so the "why"
behind non-obvious choices isn't lost.

**Design decision — "static-first, hydrate-after" over SSR/build-step
rendering:** rejected explicitly because the project has no build
pipeline today and introducing one (Next.js-style SSR, or even a simple
static-site-generator pass) would itself be a redesign of the frontend's
fundamental architecture — directly contradicting the task's "do not
redesign the frontend" instruction. The chosen approach keeps 100% of the
existing HTML/CSS/JS files as the load-bearing artifact, only adding new
script files and small, surgical patches to existing motion files.

**Design decision — explicit-trigger-with-timeout-fallback for the hero
headline reveal, rather than just waiting indefinitely for the API:**
rejected "wait for the API response no matter how long it takes" because
a slow/failed network request must never leave the hero headline
permanently unrevealed — a ~600–700ms timeout fallback was chosen so the
reveal always fires using whatever text is in the DOM at that point
(static fallback content if the API hasn't responded yet, or live data
if it has), trading a small chance of revealing stale-then-immediately-
replaced text for a guarantee that the page never feels broken.

**Design decision — per-element idempotency guards (`dataset.*Attached`/
`*Bound`) on tilt/parallax/reveal, rather than removing-and-reattaching
listeners on every data refresh:** chosen because the simplest safe
pattern for "this might run more than once now that content is
dynamic" is "only ever attach once per element," which is cheaper and
less error-prone than a full detach/reattach cycle, and matches how
`gallery-filter.js`/`gallery-motion.js`/`gallery-lightbox.js` already
handle the analogous problem for dynamically-injected gallery cards
(confirmed by reading those three files directly — they need zero
changes precisely because they were already built with this
expectation).

**Design decision — seed real content from the legacy static site rather
than leaving the database empty:** rejected "ship the frontend wiring
first, let the admin populate everything from scratch afterward" because
that would make the public site appear completely blank/broken the
moment the switch to live data happened, until someone manually
re-entered ~250 rows of content through the admin UI by hand. Instead, a
one-time idempotent migration script (`seed-public-content.js`) mines the
exact same content that already exists in `data/*.json` and the
hardcoded JS arrays (`js/model-galleries.js`, `js/slider.js`, etc.) and
inserts equivalent database rows — so the cutover to live data is a
non-event from the visitor's perspective, and the admin's job afterward
is *editing* real content, not *creating* it from nothing.

**Design decision — car brand seeding used canonical logo PNGs instead of
the original site's inconsistent car-photo images:** a deliberate
content-quality call made during seeding (the original images were
described as "inconsistent" — not matching the bike-brand section's
cleaner logo-based presentation), not a redesign of the brand-section UI
itself (the UI still renders whatever `image`/`logo` field it's given;
only the *content* of that field changed for cars).

**Design decision — only `SocialMedia.WHATSAPP` was seeded with a real
URL:** because the original static site only had `href="#"` placeholder
links for Instagram/Facebook/YouTube — seeding fake URLs for those would
have been worse than leaving them for the admin to fill in with real
ones, since a fake URL silently looks correct while being wrong, whereas
an empty/admin-prompted field is honest about the gap.

**Rejected approach — trusting JWT claims alone in `protect` middleware:**
rejected in favor of re-reading the admin from the database on every
authenticated request, specifically so that deactivating an admin or
changing their password takes effect immediately rather than only once
their current access token naturally expires (worst case 15 minutes
later under default config) — a deliberate security-over-micro-
performance tradeoff (one extra DB read per request).

**Rejected approach — letting a single CORS/rate-limit misconfiguration
block local development:** the `origin: true` fallback when `CORS_ORIGIN`
is unset, and the relatively generous default rate limits, were chosen
specifically to keep local development frictionless, with the explicit
understanding (documented in §17/§22/§24 of this very document) that
these must be tightened before production — this was a conscious
dev-now/harden-later sequencing decision, not an oversight.

**Performance decision — disabling GSAP's `lagSmoothing`:**
`gsap.ticker.lagSmoothing(0)` in `core.js` keeps ScrollTrigger perfectly
synced to actual scroll position rather than time-smoothed, which matters
for a Lenis-smooth-scroll setup where scroll position itself is already
being smoothed — double-smoothing (Lenis + GSAP lag smoothing) was
identified as a likely contributor to the scroll-lag bugs fixed in the
1e786b2/aa598b8 commits.

**Security decision — refresh tokens as httpOnly-cookie + server-side
hash, access tokens as in-memory-only:** chosen specifically to minimize
both XSS theft risk (access token never persisted to localStorage;
refresh token never readable by JS at all) and DB-leak theft risk
(refresh token stored as a hash, not the raw value) — this is a
deliberately more defensive design than a simpler "store both tokens in
localStorage" approach that was implicitly rejected by virtue of not
being built that way.

**Business/client preference signal:** the explicit recurring instruction
across this project's task list — "do not redesign," "preserve all
animations," "keep production-ready and performant" — indicates the
business/user values the existing cinematic design highly and views the
backend/CMS work as purely additive infrastructure, not an opportunity to
also revisit the visual design. Treat any future ambiguous instruction
through this lens: when in doubt, the safer interpretation is "make it
dynamic without anyone being able to tell, visually, that anything
changed," not "modernize while you're at it."

**Implementation note worth remembering:** the `js/api.js` public client
was deliberately built as a near-mirror of `admin/js/api.js`'s
conventions (same `API_BASE` branching, same `escapeHtml` helper shape)
specifically for consistency between the two client codebases, even
though the public client doesn't need the admin client's auth/token-
refresh machinery (public reads are anonymous) — this asymmetry (public
client is simpler, admin client has the full auth dance) is intentional
and reflects the actual difference in what each needs, not an
incomplete port of one into the other.

---

## 28. Final Development State

**Completed and verified:**
- Entire frontend motion/animation system (tasks #1–#27).
- Entire backend REST API, auth system, and CMS data model (tasks
  #28–#52), including the AboutContent/SeoSettings singleton resources
  added this phase and a full fix-and-reverify pass on a previously
  broken validation-schema bulk edit.
- Entire admin CMS dashboard (tasks #53–#56) — every admin page wired to
  real API data via the generic `cms-engine.js`.
- A comprehensive, idempotent content-migration script
  (`seed-public-content.js`) has been run successfully — the database
  holds real starting content for every CMS-managed resource, verified
  live via curl against a freshly restarted backend process (hero
  slides, bike brands with nested models, gallery images — 131 total,
  site statistics, contact info all confirmed returning correct seeded
  data).
- `js/api.js` — the public-site API client (`window.SiteAPI`) — is
  **written and complete** but not yet included in any HTML page or
  consumed by any page-level script.

**Task #57 and #58 are now both complete.** Everything in §23's
"Critical" list has been implemented and verified live in-browser:

- `js/motion/tilt.js` / `parallax.js` / `reveal.js` — idempotency guards
  added (`dataset.tiltAttached`/`parallaxBound`/`floatBound`/
  `revealBound`); `window.MOTION.refreshTilt`/`refreshParallax`/
  `refreshReveal` exposed.
- `js/motion/hero-scene.js` — `revealHeadline()` no longer auto-runs from
  `init()`; exposed as `window.MOTION.revealHero` with a 700ms safety
  `setTimeout` fallback inside `init()` itself.
- `js/testimonial.js` / `js/faq.js` — rewritten as named, safely
  re-invocable functions (`window.initTestimonialCarousel` /
  `window.initFaqAccordion`) with a `testimonialState` indirection layer
  so next/prev controls never go stale across re-renders.
- `js/slider.js` — rewritten as `window.startHeroSlider(images)`,
  restartable, defaults to the original 7-image array if no live data
  arrives.
- New `js/api.js` (public `window.SiteAPI` client) and
  `js/content/shared.js` (cross-page wiring helpers: contact info, social
  icons, footer services list).
- New per-page loaders: `js/content/home.js`, `about.js`, `vehicles.js`
  (shared by bikes.html/cars.html), `contact.js`.
- `js/gallery.js` rewritten to fetch from `/api/gallery-images` (paginated
  in 100-row batches) instead of the hardcoded `MODEL_GALLERIES` object;
  `js/model-galleries.js` slimmed to just `openModelGallery()`.
- `js/validation.js` rewritten: real `SiteAPI.submitLead()` call, inline
  `.formMessage` success/error UI, no `alert()`.
- All six public HTML files updated with the new `<script>` tags and a
  `.dataLoading` shimmer CSS utility (`css/motion.css`) for in-flight
  sections.

**Backend fixes made during verification (outside the original task
description but necessary for it to actually work):**
- `gallery.controller.js` was missing `"brandModel"` from `filterFields`
  — `?brandModel=` was silently a no-op, which would have made every
  bike/car model's gallery page show the *entire* 132-image catalog
  instead of just that model's photos. Fixed by adding it to
  `filterFields`.
- One Gallery row (the seeded "Yamaha R15 — Monster Energy Graphics Kit"
  featured item) was mistagged `type: CAR` instead of `BIKE` — fixed,
  and gave it/the other two home-page-shared featured rows (`m340i`,
  `virtus`) a `brandModel` value so their cards can deep-link correctly.
- The static `cars.html`'s second featured project ("Porsche — Gloss Red
  Full Wrap") was never migrated into the Gallery table at all — added
  the missing row.
- **Known residual tradeoff:** a single `order` column can't satisfy two
  different pages' desired orderings at once. Fixing cars.html's
  featured order (BMW → Porsche → Virtus, matching the original) means
  the home page's "Featured Projects" now shows BMW → R15 → **Porsche**
  instead of BMW → R15 → **Virtus**. Both are real, correctly-described
  completed projects — this is a curation difference, not a broken or
  missing-data state. Flagging it here so nobody mistakes it for a bug
  later.

**Verified live (not just code review):** home page (services, packages,
featured projects, testimonials, blog, FAQ, stats counter, footer, hero
image rotation, founder bio/socials, all re-bound motion hooks);
about page (heading/subheading, stats, team card — including a real bug
caught and fixed where `.querySelector("span")` was matching the wrong
nested span); bikes.html and cars.html (brand/model grids from
`BikeBrand`/`CarBrand`, featured projects, stats); gallery.html (both
the aggregated 132-image view and a per-model filtered view, confirmed
via `sessionStorage` simulation); contact.html (info boxes incl.
preserved `tel:`/`wa.me` anchors, map embed, footer) — **and a full
contact-form submission was driven end-to-end through the UI, confirmed
as a real row in the `Lead` table via direct Prisma query, then
cleaned up.** The admin-edit-reflected-after-refresh acceptance bar was
independently verified by editing a `Service.description` directly in
the database and confirming the home page showed the new text on
reload, then reverting it.

**Not done / explicitly out of scope for this pass:** the broader
production-readiness items in §17/§24 (hosting, CORS lockdown,
Cloudinary/email credentials, automated tests, CI) — none of these were
part of "wire the public site to live data" and remain open per §22/§25.

**Ready for production:** not yet — see §24's checklist in full. The
content/CMS layer will be functionally ready once #57/#58 land; the
*operational* readiness gaps (hosting, CORS lockdown, Cloudinary/email
credentials, monitoring, automated tests) are all still open and were
never in scope for the current task, only flagged here for whenever
production deployment is actually planned.

**Next immediate task:** patch `js/motion/tilt.js` (add the
`dataset.tiltAttached` idempotency guard and expose
`window.MOTION.refreshTilt`), then proceed through `parallax.js`,
`reveal.js`, and `hero-scene.js` in the same session, before starting the
per-page content-loader scripts described in §23.

