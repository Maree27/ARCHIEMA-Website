# ARCHIEMA website

Corporate website and product catalogue for **ARCHIEMA** with two product lines:

- **ARCHIEMA**: ceramic tile adhesives, repair mortars and other cement-based products
- **LYS**: paints, protective coatings and waterproofing coatings

The layout and page flow follow the reference site (safeline.es): home with hero, pillars, technology blocks, applications, featured products, client logos and a closing call to action, plus Products, Applications, Clients, Downloads, Company and Contact pages. All text, colours, logo and images are ARCHIEMA's own (placeholders for now).

It includes an **admin control panel** at `/admin` where the client manages products, product families, catalogues/datasheets (PDF uploads), client logos, contact-form messages and admin accounts.

## Languages

The same nine languages as the reference site, with URL prefixes:
`/es` Español · `/ca` Català · `/pt` Português · `/it` Italiano · `/fr` Français · `/en` English · `/de` Deutsch · `/pl` Polski · `/sl` Slovenščina

- Visitors who open `/` are redirected to their browser language (or English).
- Interface text lives in `src/lib/i18n/dictionaries/*.ts`.
- Product, family and document texts are edited per language in the admin panel. Any field left empty falls back to English, so a product can be published before every translation is ready.

## Tech stack

| Part | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router, React 19, TypeScript) | One codebase for the public site, the admin panel and the server logic; server-rendered pages are fast and SEO friendly. |
| Database | **PostgreSQL** | Reliable, available on every host. |
| ORM | **Drizzle ORM** + drizzle-kit migrations | Type-safe queries, plain SQL migrations, no binary engines to download. |
| Auth | Email + password (bcrypt), signed HTTP-only session cookie (JWT via `jose`) | Simple, no external service; admin routes are checked in `src/proxy.ts` and again in every page and Server Action. |
| Styling | **Tailwind CSS 4** | Custom design, no UI kit. |
| File storage | Local disk folder (`UPLOAD_DIR`), served at `/files/...` | Works on any VPS or Docker host with a volume. |

The reference site does not run WordPress or Next.js; it serves server-rendered pages with static assets, and its exact backend could not be confirmed from the outside. Node.js + PostgreSQL is a solid, modern choice either way.

## Project structure

```
src/
  app/[lang]/        public pages (home, products, product detail, applications, clients, downloads, company, contact, legal)
  app/admin/         control panel (login + protected pages) and Server Actions (actions.ts)
  app/files/         serves uploaded files
  components/site/   public UI components
  components/admin/  admin forms
  lib/db/schema.ts   database tables
  lib/i18n/          languages, dictionaries and fallback logic
  lib/site.ts        company address / phone / email (placeholders)
  proxy.ts           language redirect + admin protection
drizzle/             SQL migrations
scripts/             migrate.ts and seed.ts
```

## Local setup

Requirements: Node.js 20+ (22 recommended) and PostgreSQL 14+.

```bash
npm install
cp .env.example .env          # then edit the values
# create the database, e.g.
createdb archiema
npm run db:setup              # runs migrations and creates the admin + sample content
npm run dev                   # http://localhost:3000
```

Sign in at <http://localhost:3000/admin> with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`, then change the password under **Account & admins**.

### Environment variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Long random string that signs admin sessions (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin, created by the seed on an empty database |
| `UPLOAD_DIR` | Folder for uploaded images and PDFs (default `./uploads`) |
| `SITE_URL` | Public URL, used in the sitemap |
| `COOKIE_SECURE` | `false` only while testing over plain http |
| `WEB_PORT` | Port docker compose publishes the site on |
| `CONTACT_EMAIL` | Email shown on the site |
| `SEED_SAMPLE_CONTENT` | `false` to create only the admin on first run (no sample products) |

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm run db:generate` | Create a new migration after editing `src/lib/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Create the first admin and, on the first run only, sample content |

## Deployment

### Quick install on an Ubuntu server (one command)

SSH into the server and run:

```bash
curl -fsSL https://raw.githubusercontent.com/Maree27/ARCHIEMA-Website/main/deploy/install.sh | sudo WEB_PORT=8090 bash
```

It installs Docker if needed, downloads the code to `/opt/archiema-website`, creates `.env` with random passwords, and starts the site with its own PostgreSQL on the chosen port (default 8090). It does not touch nginx, ERPNext, MariaDB or anything else on the server, and refuses to start if the port is taken. At the end it prints the site URL and the admin login (shown once). Run the same command again to update to the latest code; data and settings are kept.

`COOKIE_SECURE="false"` is set because the test site runs on plain `http://IP:port`. Once the site has a domain with HTTPS, remove that line from `/opt/archiema-website/.env` and re-run the installer.

### Option A: Docker on a VPS (manual)

Any Linux server with Docker (Hetzner, DigitalOcean, OVH, AWS Lightsail…):

```bash
git clone https://github.com/Maree27/ARCHIEMA-Website.git && cd ARCHIEMA-Website
cp .env.example .env          # set AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, SITE_URL
echo 'POSTGRES_PASSWORD=choose-a-strong-password' >> .env   # and WEB_PORT if 3000 is taken
docker compose up -d --build
```

The container applies migrations and creates the admin on start. Database data and uploads live in Docker volumes (`pgdata`, `uploads`), so back those up. Put a reverse proxy with HTTPS in front (Caddy, Nginx + Let's Encrypt, or Cloudflare), pointing at port 3000.

### Option B: Node.js host without Docker

```bash
npm ci && npm run build
npm run db:migrate && npm run db:seed
node .next/standalone/server.js        # copy .next/static and public next to it first:
# cp -r .next/static .next/standalone/.next/static && cp -r public .next/standalone/public
```

Run it with a process manager (pm2 or systemd) and keep `UPLOAD_DIR` on a persistent disk.

### Serverless hosts (Vercel, Netlify)

These have no persistent disk, so uploads would be lost. To use them, replace the three functions in `src/lib/storage.ts` (`saveFile`, `readStoredFile`, `deleteFile`) with an S3-compatible bucket (AWS S3, Cloudflare R2) and use a managed PostgreSQL (Neon, Supabase).

## Before going live (placeholders to replace)

- Logo: `src/components/site/Logo.tsx` is a vector redraw of the flask mark from the packaging; swap in the official vector file when available
- Brand colours are taken from the packaging (`src/app/globals.css`, `@theme`)
- Company address, phone and email (`src/lib/site.ts`, `.env`)
- Legal notice, privacy and cookie texts (`src/app/[lang]/legal/[doc]/page.tsx`)
- Starting content: the 6 ARCHIEMA products and the Italian catalogue come from the client (`seed-assets/`); the client logos are fictional placeholders, and the LYS line has no products yet
- Photos: site photos in `public/images` come from the client's catalogue; the LYS illustrations (`SceneVisual` without a photo) can be replaced when LYS photos exist
- Translations of the interface were written for this first version and should be reviewed by native speakers
- The contact form saves messages in the admin panel; sending them by email needs SMTP details
