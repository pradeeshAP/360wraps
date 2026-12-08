<div align="center">

# 360 Wraps — Automotive Website & Admin CMS

**A cinematic marketing site for a vehicle wrap & detailing studio, backed by a full admin CMS and REST API.**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=flat-square&logo=greensock&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

<img src=".github/assets/preview.jpg" alt="360 Wraps home page" width="900">

</div>

---

## Overview

**360 Wraps** is a real-world project for a vehicle customisation business in Nagercoil, Tamil Nadu, India. The studio offers paint protection film (PPF), vinyl wraps, ceramic coating and detailing for bikes and cars.

The goal was to replace a hand-edited static brochure site with a system where:

1. the **public site** keeps a premium, motion-heavy design (GSAP, Three.js, Lenis smooth scroll), and
2. **all business content** (services, prices, packages, gallery, brand and model catalogues, testimonials, FAQs, blog posts, offers, SEO and more) is **editable by the owner** through an admin dashboard backed by a real database.

## Highlights

- **Admin CMS:** 25+ management screens covering content, a gallery, leads, enquiries, appointments, analytics, an audit log, SEO and site settings.
- **REST API:** 38 route modules over a **37-model Prisma schema**, with Zod validation on every input.
- **Security:** short-lived JWTs plus refresh tokens, bcrypt hashing, account lockout, rate limiting, Helmet and a CORS allow-list.
- **Lead capture:** contact, enquiry and appointment forms flow into the backend for the owner to triage, replacing WhatsApp-only contact.
- **Media pipeline:** image uploads through Multer to Cloudinary, plus migration scripts for existing assets.
- **Ops:** a Dockerfile, docker-compose, a Render Blueprint and a GitHub Actions CI/CD pipeline. Deploys are gated on CI passing.

## Tech stack

| Layer | Technology |
| --- | --- |
| Public site | HTML5, CSS3, vanilla JavaScript, GSAP + ScrollTrigger, Three.js, Lenis |
| Admin panel | HTML/CSS/JS dashboard (`/admin`) |
| API | Node.js, Express, Zod, JWT, bcrypt, Helmet, express-rate-limit, Multer |
| Data | PostgreSQL (Supabase) via Prisma ORM, with migrations and seed scripts |
| Media | Cloudinary |
| DevOps | Docker, docker-compose, Render, GitHub Actions |

## Project structure

```
├── index.html, bikes.html, cars.html, gallery.html, ...   # public site
├── css/ js/ images/ data/                                 # front-end assets and motion system
├── admin/                                                 # admin CMS dashboard
├── backend/
│   ├── prisma/        # schema, migrations, seed and migration scripts
│   └── src/
│       ├── routes/ controllers/ services/                 # layered REST API
│       ├── middleware/ validations/ utils/ config/
│       └── server.js
├── Dockerfile, docker-compose.yml, render.yaml
└── .github/workflows/ci-cd.yml
```

## Getting started

```bash
cd backend
cp .env.example .env          # fill in DATABASE_URL, JWT secrets and Cloudinary keys
npm install                   # also runs `prisma generate`
npm run prisma:migrate        # create the database schema
npm run prisma:seed           # seed the admin user and starter content
npm run dev                   # API and site on http://localhost:5001
```

Or run everything with Docker:

```bash
docker compose up --build
```

Deployment notes are in [`DEPLOYMENT.md`](./DEPLOYMENT.md) and [`LAUNCH_CHECKLIST.md`](./LAUNCH_CHECKLIST.md). A full engineering handoff is in [`PROJECT_HANDOFF.md`](./PROJECT_HANDOFF.md).

## Author

Built by **[Pradeesh](https://github.com/pradeeshAP)**.
