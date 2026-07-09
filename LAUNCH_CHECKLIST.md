# 360 Wraps — Production Launch Checklist

Complete step-by-step guide to take the site from local development to fully live on the internet. Work through these phases in order — each phase depends on the one before it.

---

## PHASE 1 — Accounts & Credentials (do this first)

These are external services the app depends on. All free tiers are enough to start.

### 1.1 GitHub
- [ ] Create a GitHub account at https://github.com if you don't have one
- [ ] Create a new **private** repository (e.g. `360-wraps`)
- [ ] Push the local project to it:
  ```bash
  git remote add origin https://github.com/YOUR_USERNAME/360-wraps.git
  git push -u origin main
  ```

### 1.2 Supabase (PostgreSQL database)
- [ ] Go to https://supabase.com → Sign up / Log in
- [ ] Create a new project (choose the **Singapore** region — closest to Nagercoil)
- [ ] Wait for the project to finish provisioning (~2 min)
- [ ] Go to **Project Settings → Database → Connection string → URI**
- [ ] Select the **Session** mode pooler tab (port 5432) — **not** Transaction mode (port 6543)
- [ ] Copy the full connection string — it looks like:
  ```
  postgresql://postgres.XXXX:PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
  ```
- [ ] **Save this string securely** — you'll need it in Phase 3

### 1.3 Cloudinary (image storage)
- [ ] Go to https://cloudinary.com → Sign up / Log in
- [ ] From your Dashboard, note down:
  - **Cloud Name** (e.g. `dxyz1234`)
  - **API Key** (e.g. `123456789012345`)
  - **API Secret** (keep this private)
- [ ] **Save these three values securely** — needed in Phase 3

### 1.4 Render (hosting)
- [ ] Go to https://render.com → Sign up with your GitHub account
- [ ] This links Render to GitHub — required to deploy from your repo

### 1.5 Domain name
- [ ] Buy a domain from any registrar:
  - **Namecheap** (https://namecheap.com) — affordable, good UI
  - **GoDaddy** (https://godaddy.com)
  - **Google Domains** / **Squarespace Domains**
  - Suggested: `360wrapsnagercoil.com` or `360wraps.in`
- [ ] Note your registrar's DNS management panel — needed in Phase 5

---

## PHASE 2 — Generate Security Secrets

These must be done on your local computer before deploying.

### 2.1 Generate JWT secrets
Open your terminal and run these two commands. Each produces a different random string. **Copy both outputs.**

```bash
# JWT_SECRET (for access tokens — 15-min lifetime)
openssl rand -hex 32

# JWT_REFRESH_SECRET (for refresh tokens — 30-day lifetime)
openssl rand -hex 32
```

> They must be different from each other. The app checks this at boot and refuses to start if they match.

### 2.2 Choose an admin password
Pick a strong password for the admin panel (min 12 characters, mix of letters/numbers/symbols). Write it down securely — you'll use it to log into `/admin/login.html` after launch.

---

## PHASE 3 — Configure Production Environment on Render

### 3.1 Connect repo to Render via Blueprint
- [ ] In Render Dashboard → **New → Blueprint**
- [ ] Select your GitHub repo (`360-wraps`)
- [ ] Render reads `render.yaml` and sets up the web service automatically
- [ ] Render will prompt you to fill in the **secret environment variables** (those marked `sync: false`). Fill them in exactly as below:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Your Supabase Session-mode connection string from 1.2 |
| `JWT_SECRET` | First random hex string from 2.1 |
| `JWT_REFRESH_SECRET` | Second random hex string from 2.1 |
| `CLOUDINARY_CLOUD_NAME` | Cloud name from 1.3 |
| `CLOUDINARY_API_KEY` | API key from 1.3 |
| `CLOUDINARY_API_SECRET` | API secret from 1.3 |
| `CORS_ORIGIN` | Your domain — e.g. `https://360wrapsnagercoil.com` (add after Phase 5, update here) |
| `ADMIN_NAME` | Your name (e.g. `360 Wraps Admin`) |
| `ADMIN_EMAIL` | Your email address |
| `ADMIN_PASSWORD` | The strong password you chose in 2.2 |
| `NODE_ENV` | `production` |

### 3.2 Non-secret variables (already in render.yaml — no action needed)
These are set automatically by `render.yaml` and don't require manual input:
- `PORT=10000` (Render's internal port)
- `BCRYPT_SALT_ROUNDS=12`
- `LOG_LEVEL=info`
- All rate-limit and login-security defaults

---

## PHASE 4 — Run Database Migration & Seed on Production

After the first deploy completes:

### 4.1 Run Prisma migration
The `render.yaml` `preDeployCommand` runs `npx prisma migrate deploy` automatically on every deploy. However, for the **very first deploy**, you need to make sure there's a migration history.

- [ ] In your local project folder, run:
  ```bash
  cd backend
  npx prisma migrate dev --name init
  ```
  This creates `backend/prisma/migrations/` with your first migration file.
- [ ] Commit and push this to GitHub:
  ```bash
  git add backend/prisma/migrations/
  git commit -m "Add initial Prisma migration"
  git push
  ```

> If you've been using `prisma db push` only (no migration files yet), this step creates the proper migration history that `prisma migrate deploy` needs on Render.

### 4.2 Seed the admin account
After the first successful deploy, Render will have run the `preDeployCommand` which applies migrations. Then run the seed:

- [ ] In the Render Dashboard → your web service → **Shell** tab (or use the Render CLI):
  ```bash
  cd backend && node prisma/seed.js
  ```
  This creates the first Admin user with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` you set.

- [ ] **Verify it worked:** Go to `https://your-domain.com/admin/login.html` and log in with your admin email and password.

---

## PHASE 5 — Domain & DNS Setup

### 5.1 Add custom domain in Render
- [ ] Render Dashboard → your web service → **Settings → Custom Domains**
- [ ] Click **Add Custom Domain**
- [ ] Enter your domain: `360wrapsnagercoil.com` (without www)
- [ ] Render gives you a **CNAME target** (e.g. `360-wraps.onrender.com`) and an **A record IP** or **CNAME** to add
- [ ] Note these values

### 5.2 Configure DNS at your registrar
Go to your domain registrar's DNS management panel and add:

| Type | Name | Value |
|---|---|---|
| `CNAME` | `www` | `360-wraps.onrender.com` |
| `CNAME` or `A` | `@` (root domain) | As given by Render in 5.1 |

> DNS changes take 5–60 minutes to propagate (sometimes up to 24 hours in rare cases).

### 5.3 SSL/HTTPS (automatic)
- [ ] Render provisions a free SSL certificate via Let's Encrypt automatically once DNS propagates
- [ ] You'll see the padlock icon in the browser when it's done — no action needed from you

### 5.4 Update CORS_ORIGIN
Once DNS is live and your domain is working:
- [ ] Render Dashboard → your service → **Environment**
- [ ] Update `CORS_ORIGIN` from the placeholder to your real domain:
  ```
  https://360wrapsnagercoil.com,https://www.360wrapsnagercoil.com
  ```
- [ ] Click **Save Changes** → Render will redeploy automatically

---

## PHASE 6 — Wire GitHub Actions CI/CD

This makes every push to `main` auto-test and deploy (only if tests pass).

- [ ] Render Dashboard → your service → **Settings → Deploy Hook** → Copy the URL
- [ ] Go to your GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**
- [ ] Name: `RENDER_DEPLOY_HOOK_URL`
- [ ] Value: paste the Render deploy hook URL
- [ ] Click **Add secret**

From now on: push to `main` → GitHub Actions runs tests → if green, calls Render hook → Render deploys.

---

## PHASE 7 — Fill In All Website Content (Admin Panel)

Log into `/admin/login.html` with your credentials. Fill in **every section** before the site goes public. Work through each admin page:

### 7.1 Website Settings (`/admin/settings.html`)
- [ ] Site Name: `360 Wraps`
- [ ] Tagline: your slogan (e.g. `Premium Vehicle Wraps & Protection in Nagercoil`)
- [ ] Upload Logo image
- [ ] Upload Favicon (a small square icon, min 32×32px)

### 7.2 Contact Information (`/admin/settings.html` → Contact section)
- [ ] Phone number(s)
- [ ] Email address
- [ ] Full address (street, city, pin code)
- [ ] Google Maps embed link (optional)
- [ ] WhatsApp number (must match the `wa.me/91XXXXXXXXXX` links in the footer)

### 7.3 Social Media (`/admin/settings.html` → Social Media)
- [ ] Instagram URL
- [ ] Facebook URL
- [ ] YouTube URL (if any)
- [ ] WhatsApp number

### 7.4 Home Hero Slides (`/admin/hero-slides.html`)
- [ ] Add at least 3–5 hero slides with:
  - Title (e.g. `Premium Vinyl Wraps`)
  - Subtitle (e.g. `For Bikes & Cars in Nagercoil`)
  - Hero image (high-quality, min 1920×1080px)
  - Optional CTA button text + link
- [ ] Set all slides to **Published** status
- [ ] Drag to reorder as needed

### 7.5 Page Hero Images (`/admin/hero-slides.html` → Bike / Car / About sections)
- [ ] Upload a hero background image for the **Bike page**
- [ ] Upload a hero background image for the **Car page**
- [ ] Upload a hero background image for the **About page**

### 7.6 Services (`/admin/services.html`)
- [ ] Add all your services:
  - Vinyl Wraps
  - Paint Protection Film (PPF)
  - Ceramic Coating
  - Detailing
  - Graphics Kits
  - (any others you offer)
- [ ] Each service: Name, Description, Icon (Font Awesome class e.g. `fa-solid fa-paint-roller`), image

### 7.7 Packages / Pricing (`/admin/packages.html`)
- [ ] Add pricing packages if applicable (e.g. Basic Wrap, Full PPF, Premium Bundle)
- [ ] Include price, features list, and highlighted/featured flag

### 7.8 Gallery — Bike Brands (`/admin/brands.html` → Bikes tab)
- [ ] Add every bike brand you work with:
  - YAMAHA, KTM, BMW Motorrad, Kawasaki, Ducati, Royal Enfield, Honda, Bajaj, TVS, Hero, etc.
- [ ] For each brand: Logo image + Banner image (used as card background)
- [ ] Add models under each brand (R15, Duke 390, S1000RR, etc.)

### 7.9 Gallery — Car Brands (`/admin/brands.html` → Cars tab)
- [ ] Add every car brand you work with:
  - BMW, Porsche, Toyota, Volkswagen, Hyundai, Honda, Maruti, Mahindra, Tata, etc.
- [ ] For each brand: Logo image + Banner image
- [ ] Add models (M340i, Fortuner, Creta, Polo, etc.)

### 7.10 Gallery Images (`/admin/gallery.html`)
- [ ] Upload your best before/after project photos
- [ ] For each image: Title (format: `Brand Model — Treatment`, e.g. `Yamaha R15 — Satin Black Wrap`), Vehicle Type (Bike/Car), Brand, Model
- [ ] Mark your best 3–5 images per vehicle type as **Featured** (these appear on bikes.html/cars.html)
- [ ] Use **Bulk Upload** for batches of images from the same brand/model
- [ ] Aim for at least 20–30 gallery images total

### 7.11 Testimonials (`/admin/testimonials.html`)
- [ ] Add at least 5–8 customer testimonials
- [ ] Each: customer name, location (optional), rating, review text, optional photo

### 7.12 FAQs (`/admin/faq.html`)
- [ ] Add 8–12 frequently asked questions
- [ ] Topics: pricing, process, materials used, warranty, how long it takes, etc.

### 7.13 About Page (`/admin/about.html`)
- [ ] Heading & subheading for the About section
- [ ] About section image (your studio/workshop photo)

### 7.14 Founder / Owner Profile (`/admin/owner.html`)
- [ ] Founder name
- [ ] Title (e.g. `Founder & Lead Installer`)
- [ ] Professional photo
- [ ] Bio paragraph
- [ ] Social media links (Instagram, Facebook, YouTube)

### 7.15 Team Members (`/admin/team.html`)
- [ ] Add team members with: Name, Role, Photo, Bio (optional)

### 7.16 About Values (`/admin/about.html` → Values section)
- [ ] Edit the 4 value cards: title, description, Font Awesome icon
- [ ] E.g.: Quality / Precision / Passion / Customer First

### 7.17 Timeline / Milestones (`/admin/about.html` → Timeline section)
- [ ] Add key company milestones with year, title, description
- [ ] E.g.: 2019 — Founded in Nagercoil, 2021 — First 500 bikes, etc.

### 7.18 Site Statistics (`/admin/statistics.html`)
- [ ] Vehicles Protected (e.g. `1500`)
- [ ] Years of Experience (e.g. `5`)
- [ ] Happy Customers (e.g. `1200`)
- [ ] Projects Completed (e.g. `1800`)

### 7.19 Partner Logos / Brands We Use (`/admin/home-extras.html`)
- [ ] Upload logos of premium brands/materials you use:
  - XPEL, 3M, Avery Dennison, Hexis, Garware, etc.

### 7.20 Blog Posts (`/admin/blogs.html`)
- [ ] Write at least 3–5 blog posts (helps SEO greatly)
- [ ] Topics: "How vinyl wraps protect your bike", "PPF vs Ceramic Coating", "5 reasons to wrap your car", etc.
- [ ] Each post: Title, content, thumbnail image, publish date, category

### 7.21 Special Offers (`/admin/offers.html`)
- [ ] Add any current promotions or seasonal deals
- [ ] Each: title, description, discount, expiry date, image

### 7.22 Why Choose Us (`/admin/home-extras.html`)
- [ ] Verify/edit the 4 "Why Choose Us" points shown on the home page

---

## PHASE 8 — SEO Configuration

### 8.1 Global SEO settings (`/admin/seo.html` → Site Settings tab)
- [ ] Site URL: `https://360wrapsnagercoil.com`
- [ ] Default Meta Title: `360 Wraps Nagercoil | Premium Vinyl Wraps & PPF`
- [ ] Default Meta Description: `360 Wraps Nagercoil offers premium vinyl wraps, PPF, ceramic coating and detailing for bikes and cars. Book your appointment today.`
- [ ] Default OG Image: Upload a high-quality 1200×630px banner image (shown when your site is shared on WhatsApp/Facebook)
- [ ] Organization Schema: leave blank for now (advanced)

### 8.2 Per-page SEO (`/admin/seo.html` → Pages tab)
Fill in for each of the 6 pages:

| Page | Meta Title | Meta Description |
|---|---|---|
| Home | `360 Wraps Nagercoil \| Premium Bike & Car Wraps` | Your main selling proposition, ~155 chars |
| About | `About 360 Wraps Nagercoil \| Our Story & Team` | Who you are, your experience |
| Bikes | `Bike Wraps Nagercoil \| Yamaha KTM BMW Wrap & PPF` | Bike brands you cover |
| Cars | `Car Wraps Nagercoil \| BMW Porsche Toyota PPF & Vinyl` | Car brands you cover |
| Gallery | `Gallery \| 360 Wraps Nagercoil Vehicle Projects` | Showcase of your work |
| Contact | `Contact 360 Wraps Nagercoil \| Book Appointment` | Address, phone, booking |

---

## PHASE 9 — Pre-Launch Testing

Do this on the live Render URL (before pointing your custom domain):

### 9.1 All public pages load correctly
- [ ] `https://YOUR-APP.onrender.com/` — Home page
- [ ] `https://YOUR-APP.onrender.com/about.html` — About page
- [ ] `https://YOUR-APP.onrender.com/bikes.html` — Bikes page
- [ ] `https://YOUR-APP.onrender.com/cars.html` — Cars page
- [ ] `https://YOUR-APP.onrender.com/gallery.html` — Gallery page
- [ ] `https://YOUR-APP.onrender.com/contact.html` — Contact page
- [ ] `https://YOUR-APP.onrender.com/404.html` — 404 page

### 9.2 API and dynamic content
- [ ] Home hero slides auto-rotate
- [ ] Brands on bikes.html and cars.html load from database
- [ ] Gallery images load and lightbox works
- [ ] Testimonials carousel works
- [ ] FAQs accordion works
- [ ] Services section renders correctly
- [ ] Footer: correct phone, address, social links

### 9.3 Admin panel
- [ ] `/admin/login.html` — Login works
- [ ] `/admin/dashboard.html` — Dashboard loads with stats
- [ ] Can edit and save a hero slide
- [ ] Can upload an image to gallery (tests Cloudinary)
- [ ] Can add a testimonial
- [ ] Logout works

### 9.4 Contact form
- [ ] Fill in the contact form and submit — check it appears in `/admin/enquiries.html`

### 9.5 Mobile responsiveness
- [ ] Open the site on your phone
- [ ] Navigation menu opens/closes
- [ ] Gallery grid looks correct
- [ ] Buttons are tappable
- [ ] Hero text is readable

### 9.6 Health checks
- [ ] `https://YOUR-APP.onrender.com/api/health` → returns `{"status":"healthy","db":"connected",...}`
- [ ] `https://YOUR-APP.onrender.com/api/health/live` → returns `{"status":"alive"}`

### 9.7 SEO
- [ ] `https://YOUR-APP.onrender.com/sitemap.xml` → XML sitemap loads
- [ ] `https://YOUR-APP.onrender.com/robots.txt` → robots.txt loads

---

## PHASE 10 — Go Live (Point Domain)

After all testing passes in Phase 9:

- [ ] Complete DNS setup from Phase 5 if not already done
- [ ] Wait for DNS propagation (check with https://dnschecker.org)
- [ ] SSL certificate auto-provisions on Render (green padlock appears)
- [ ] Update `CORS_ORIGIN` in Render env vars to include your domain (as per Phase 5.4)
- [ ] Visit `https://360wrapsnagercoil.com` — your site is live! ✓

---

## PHASE 11 — Post-Launch: Search Engine Setup

### 11.1 Google Search Console
- [ ] Go to https://search.google.com/search-console
- [ ] Add property → choose **Domain** type → enter `360wrapsnagercoil.com`
- [ ] Verify ownership (DNS TXT record method — add a TXT record at your registrar)
- [ ] Once verified → **Sitemaps** → Submit `https://360wrapsnagercoil.com/sitemap.xml`
- [ ] Wait 48–72 hours for Google to index your site

### 11.2 Google Business Profile
- [ ] Go to https://business.google.com
- [ ] Create/claim your business profile for "360 Wraps Nagercoil"
- [ ] Add: address, phone, website URL, opening hours, photos
- [ ] This is crucial for appearing in Google Maps and local searches

### 11.3 Bing Webmaster Tools (optional but free)
- [ ] Go to https://www.bing.com/webmasters
- [ ] Add your site and submit your sitemap
- [ ] Bing also powers Yahoo and DuckDuckGo search

### 11.4 Google Analytics (optional)
- [ ] Go to https://analytics.google.com
- [ ] Create a new GA4 property for your website
- [ ] Get the **Measurement ID** (format: `G-XXXXXXXXXX`)
- [ ] Add the GA4 script to all your HTML pages before `</head>`:
  ```html
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-XXXXXXXXXX');
  </script>
  ```

---

## PHASE 12 — Post-Launch: Monitoring

### 12.1 Uptime monitoring (free)
- [ ] Go to https://uptimerobot.com → Sign up free
- [ ] Add monitor → **HTTP(s)** type
- [ ] URL: `https://360wrapsnagercoil.com/api/health`
- [ ] Check interval: 5 minutes
- [ ] Alert contact: your email / phone
- [ ] You'll get an email/SMS if the site goes down

### 12.2 Render logs
- [ ] Render Dashboard → your service → **Logs** tab
- [ ] Check here if anything seems wrong — all server errors appear here

### 12.3 Error tracking (optional but recommended)
- [ ] Sign up for https://sentry.io (free tier)
- [ ] Sentry SDK can be added to the Express backend to capture unhandled errors with full stack traces and notify you by email

---

## PHASE 13 — Security Hardening Before Launch

- [ ] **Change admin password** after first login — go to `/admin/settings.html` → Account section
- [ ] **Never share your `backend/.env` file** — it's already gitignored, but verify:
  ```bash
  cat .gitignore | grep .env
  ```
- [ ] **Verify no secrets in git history:**
  ```bash
  git log --all --oneline | head -20
  git show HEAD:backend/.env 2>&1
  # Should say: fatal: Path 'backend/.env' does not exist in 'HEAD'
  ```
- [ ] **Test that the admin panel is NOT accessible without login:**
  - Open a private browser window
  - Try to go directly to `https://your-domain.com/admin/dashboard.html`
  - You should be redirected to login
- [ ] **Test that API endpoints require authentication:**
  ```bash
  curl -s https://your-domain.com/api/admins | python3 -m json.tool
  # Should return 401 Unauthorized
  ```

---

## PHASE 14 — Ongoing Maintenance

After launch, these are regular tasks to keep the site healthy:

### Weekly
- [ ] Log into admin panel and check new enquiries (`/admin/enquiries.html`)
- [ ] Check leads (`/admin/leads.html`)
- [ ] Add new gallery images as new projects complete

### Monthly
- [ ] Check Google Search Console for indexing errors
- [ ] Check uptime monitor email summaries
- [ ] Update any offers or promotions
- [ ] Add a new blog post (boosts SEO significantly)

### When needed
- [ ] Update partner logos if you add new material brands
- [ ] Update team members if staff changes
- [ ] Update statistics (vehicles protected count, etc.)
- [ ] Update packages/pricing if rates change

### Dependency updates
- [ ] Every few months: `cd backend && npm audit` — check for security vulnerabilities
- [ ] `npm audit fix` to auto-patch safe ones
- [ ] Commit and push — CI/CD will deploy automatically

---

## Quick Reference — Key URLs

| What | URL |
|---|---|
| Public website | `https://360wrapsnagercoil.com` |
| Admin login | `https://360wrapsnagercoil.com/admin/login.html` |
| Admin dashboard | `https://360wrapsnagercoil.com/admin/dashboard.html` |
| API health check | `https://360wrapsnagercoil.com/api/health` |
| Sitemap | `https://360wrapsnagercoil.com/sitemap.xml` |
| Robots.txt | `https://360wrapsnagercoil.com/robots.txt` |
| Render dashboard | https://dashboard.render.com |
| Supabase dashboard | https://supabase.com/dashboard |
| Cloudinary dashboard | https://cloudinary.com/console |

---

## Quick Reference — Admin Panel Pages

| Admin Page | Purpose |
|---|---|
| `/admin/dashboard.html` | Stats overview |
| `/admin/hero-slides.html` | Home hero + Bike/Car/About hero images |
| `/admin/services.html` | Services we offer |
| `/admin/packages.html` | Pricing packages |
| `/admin/gallery.html` | Gallery images (upload, bulk upload) |
| `/admin/brands.html` | Bike & car brands + models |
| `/admin/testimonials.html` | Customer reviews |
| `/admin/blogs.html` | Blog posts |
| `/admin/faq.html` | FAQs |
| `/admin/team.html` | Team members |
| `/admin/owner.html` | Founder profile |
| `/admin/about.html` | About page content, values, timeline |
| `/admin/offers.html` | Special offers/promotions |
| `/admin/statistics.html` | Sitewide numbers |
| `/admin/seo.html` | Meta tags for all 6 pages |
| `/admin/settings.html` | Site name, contact info, social media |
| `/admin/enquiries.html` | Contact form submissions |
| `/admin/leads.html` | Lead management CRM |
| `/admin/appointments.html` | Appointment bookings |
| `/admin/analytics.html` | Traffic analytics |
| `/admin/audit-log.html` | Who changed what and when |

---

## Environment Variables — Complete Reference

All must be set in Render's dashboard (never committed to git):

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ Yes | Supabase Session-mode PostgreSQL connection string |
| `NODE_ENV` | ✅ Yes | Must be `production` |
| `JWT_SECRET` | ✅ Yes | Min 32 chars random string — for access tokens |
| `JWT_REFRESH_SECRET` | ✅ Yes | Min 32 chars, different from JWT_SECRET — for refresh tokens |
| `CORS_ORIGIN` | ✅ Yes | Your domain(s) e.g. `https://360wrapsnagercoil.com` |
| `CLOUDINARY_CLOUD_NAME` | ✅ Yes | From Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | ✅ Yes | From Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | ✅ Yes | From Cloudinary dashboard |
| `ADMIN_NAME` | ✅ First deploy only | Admin display name for seed |
| `ADMIN_EMAIL` | ✅ First deploy only | Admin login email for seed |
| `ADMIN_PASSWORD` | ✅ First deploy only | Admin login password for seed |
| `PORT` | Auto | Set by render.yaml to `10000` |
| `BCRYPT_SALT_ROUNDS` | Auto | Set to `12` in render.yaml |
| `LOG_LEVEL` | Auto | `info` in render.yaml |
| `JWT_EXPIRES_IN` | Optional | Default `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Optional | Default `30d` |
| `RATE_LIMIT_MAX` | Optional | Default `100` requests per window |
| `RATE_LIMIT_WINDOW_MS` | Optional | Default `900000` (15 min) |

---

*This document covers every step from zero to a fully live, secure, and maintainable production website. Work through phases 1–10 in order to launch, then revisit phases 11–14 for ongoing health.*
