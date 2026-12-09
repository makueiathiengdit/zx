# ZX Global Technology — B2B website

English-first B2B sourcing website for **Zhongxun Zhiguang (Suzhou) Urban Intelligent Technology Co., Ltd.**
(proposed brand: ZX Global Technology), built from the *Website Development Brief* (09 Dec 2026).

- **Stack:** Next.js 16 · PostgreSQL (Drizzle ORM) · TypeScript · built-in admin panel (no third-party CMS)
- **Files:** images and documents are stored on the server's own disk (resized to WebP automatically)
- **Languages:** English (default) and Simplified Chinese; Arabic (right-to-left) and French ready to add
- **No online payment.** The site generates quotation enquiries.

> ⚠️ Per the brief, the site must stay unpublished until the company approves its identity and content.
> See the [pre-launch checklist](#pre-launch-checklist).

---

## Local development

Requirements: Node.js 24 (or ≥ 22.23.5), pnpm 10, Docker (for PostgreSQL).

```bash
cp .env.example .env          # then set SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
pnpm install
pnpm db:up                    # PostgreSQL on port 5433
pnpm seed                     # tables + first admin user + site settings + 13 categories
pnpm dev                      # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

`pnpm seed` only creates what is missing; it never overwrites existing data.

**Sample products (demo only).** `pnpm seed:samples` adds 18 example products with generated illustrations so
the catalogue can be reviewed. They have `SAMPLE-` model numbers, show a “Sample” badge on the website and a
warning on the admin dashboard. Remove them all before launch with `pnpm seed:samples --remove`.

| Script | What it does |
| --- | --- |
| `pnpm dev` / `pnpm build` / `pnpm start` | Develop, build, run in production |
| `pnpm typecheck` / `pnpm lint` | Checks |
| `pnpm db:generate` | Create a SQL migration after changing `src/db/schema.ts` (commit the `drizzle/` folder) |
| `pnpm db:migrate` | Apply migrations (also happens automatically when the server starts) |
| `pnpm admin:password <email> '<password>'` | Reset a password or create an admin from the command line |

## Site map

| URL | Source |
| --- | --- |
| `/en` | Home page (text in `src/content/pages.en.ts`) |
| `/en/about`, `/en/oem-odm`, `/en/quality-assurance`, `/en/global-supply`, `/en/corporate-credentials`, `/en/contact`, `/en/privacy` | Page texts in `src/content/pages.en.ts` (key = URL) |
| `/en/products` | Catalogue: search + category filter |
| `/en/products/<category>` | Category page: intro, products, sourcing options, enquiry CTA |
| `/en/products/<category>/<product>` | Product detail page |
| `/zh/...` | Same pages in Chinese (falls back to English where not translated) |
| `/admin` | Admin panel (sign-in required) |
| `/uploads/images/…`, `/uploads/docs/…` | Uploaded public files |
| `/sitemap.xml`, `/robots.txt` | Generated |

Visitors to `/` are sent to their browser language (English or Chinese) and the choice is remembered.
Quality Assurance and Corporate Credentials are linked from the footer only.

## Where content lives

| Content | Edited in |
| --- | --- |
| Products, categories, images, documents, credentials, contact details, enquiries, users | **Admin panel** (`/admin`), stored in PostgreSQL + the uploads folder |
| Page texts (Home, About, OEM & ODM, Quality Assurance, Global Supply, Credentials intro, Contact, Privacy) | Code: `src/content/pages.en.ts`; Chinese overrides in `src/content/pages.zh.ts` |
| Menu, buttons, form labels | Code: `src/i18n/dictionaries/en.ts` and `zh.ts` |

Page texts are a list of sections (hero, feature grid, checklist, process steps, comparison table, call to
action, rich text…) described in `src/content/types.ts`. To translate a page, copy its entry from
`pages.en.ts` into `pages.zh.ts` under the same key and translate the strings; pages not listed there show
English. Links starting with `/` (e.g. `/contact#enquiry`) get the language prefix automatically.

## Admin guide (for the company)

Sign in at `/admin`.

- **Dashboard:** new enquiries, catalogue counts, and a warning while sample products are present.
- **Enquiries:** every quotation request with its reference (e.g. `ZX-20261209-AB12`). Filter by status or
  search. Open one to see all details, download the attachment (private: signed-in admins only), set the status
  (new → in progress → quoted → won / closed / spam), keep internal notes, or reply by email.
- **Products:** *Add product*, choose the category, then click *Insert spec labels for the selected category*
  to get that category's specification template. Write specifications as one `Label: Value` per line; rows
  without a value are hidden. Lists (key specs, features, use cases) are one item per line. Add images (the
  *Main* image is shown first), attach datasheets/manuals/certificates, optionally fill the Chinese section,
  set *Published* and save. Fill in only **verified** facts: empty commercial fields are hidden.
- **Categories:** title, URL, intro, product types (shown as “sourcing options” while a category has no
  products), specification template, icon or image, order, and *Show on home page* (up to 8).
- **Credentials:** verified evidence for the Corporate Credentials page (registration, office, partners,
  certifications, references). A credential can only be **published** once its *verification record* (who
  checked it, when, who approved publishing) is filled in. Groups with nothing published are hidden; while
  nothing is published, the page shows a neutral “being verified” note.
- **Images / Documents:** the libraries of everything uploaded. Edit alt text and titles; deleting an image or
  document also removes it from the products and credentials using it.
- **Site settings:** brand and legal name, tagline, contact person, phone, email, WhatsApp, WeChat ID and QR
  code, city, address, hours, logo, social share image, the mailbox(es) that receive enquiries, and the
  *being verified* switch (shows a “pending verification” note where email or address are still empty). Empty contact channels are hidden on the website.
- **Users:** add or remove admin accounts and change your password. Every admin can edit everything.

Changes show on the website immediately (cached pages are refreshed on save).

### Images

Uploads (JPG, PNG or WebP, up to 15 MB) are checked by their content, converted to WebP and stored with sizes
for thumbnails (480 px, square on white), cards (800 px) and large views (1600 px); originals are limited to
2400 px. Square product photos on a white background look best.

## Enquiry form

Fields follow the brief: company, country, contact name, email, phone (optional), category, product and model,
quantity, technical specifications, branding requirements, destination and delivery terms, optional attachment
(PDF, images, Word, Excel, ZIP, ≤ 4 MB; file contents are checked), consent with a link to the Privacy Notice.

Spam protection: hidden honeypot field, minimum fill time, per-IP rate limit, and optional
[Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) (set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and
`TURNSTILE_SECRET_KEY`). All validation runs on the server. Visitors see a confirmation with their reference.

Email: set `SMTP_*` and `EMAIL_FROM_ADDRESS`. Without SMTP the email is printed to the server log and the
enquiry shows “not sent (SMTP not configured)”. Recipients come from Site settings, or `ENQUIRY_TO`.

## Security

- Admin passwords hashed with scrypt; sessions are random tokens (only a SHA-256 hash is stored) in an
  `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie, valid 7 days. Sign-in is rate-limited.
- Every admin page, server action and the attachment download check the session on the server.
- Uploaded files are identified by their content, renamed, and served with `nosniff`. Enquiry attachments are
  stored outside the public folder. The admin is `noindex` and never cached.
- Security headers (HSTS, frame, referrer, permissions) are set in `next.config.ts`.
- If you serve the site over plain HTTP for testing, set `INSECURE_COOKIES=1` or sign-in will not stick.

## Deployment (VPS with Docker + host nginx)

The site runs as its own Docker Compose project (`zx-global`): an app container and a private Postgres
container. Nothing is shared with other apps on the server. The app listens on `127.0.0.1:3090` only, and
the host's nginx forwards the domain to it.

For now the site runs as a preview at **https://zxglobaltech.spidasystems.com** (hidden from search engines).
It moves to **https://zxglobaltech.com** later; see "Moving to zxglobaltech.com" below.

**Quick start: `deploy/deploy.sh` does the steps below for you**

```bash
git clone <repo> /opt/zx-global && cd /opt/zx-global
./deploy/deploy.sh          # 1st run: creates .env (with a generated database password) and stops
nano .env                   # fill in SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD and SMTP_*
./deploy/deploy.sh          # builds, starts, creates the admin + categories, sets up nginx + HTTPS
```

Run `./deploy/deploy.sh` again for every update: it pulls the latest code, rebuilds and restarts, waits
until the site answers, and leaves the existing data and nginx/HTTPS settings alone. Other commands:

| Command | What it does |
|---|---|
| `./deploy/deploy.sh backup [dir]` | database dump + uploaded files into `./backups` (or `dir`) |
| `./deploy/deploy.sh status` | containers and a health check |
| `./deploy/deploy.sh logs` | follow the app logs |
| `./deploy/deploy.sh admin-password <email> <new-password>` | reset an admin password |

Point a DNS record for the domain at the server first. The script checks that `APP_PORT` is free and installs
the nginx config matching `NEXT_PUBLIC_SITE_URL`:

- **Preview (`zxglobaltech.spidasystems.com`):** HTTPS with the server's existing `*.spidasystems.com` wildcard
  certificate. The script finds it in your other nginx sites (or uses `SSL_CERT` / `SSL_KEY` from `.env`),
  checks that it covers the subdomain, matches its key and has not expired, writes the config, and reloads
  nginx only if `nginx -t` passes (otherwise it restores the previous file, so other sites are never affected).
  Renewing the wildcard certificate is done as for your other sites; nothing extra here.
- **Final (`zxglobaltech.com`):** installs the config once and gets a Let's Encrypt certificate with certbot
  (only if there is none yet); certbot also renews it automatically.
Daily backups, e.g. with `crontab -e`:
`30 3 * * * /opt/zx-global/deploy/deploy.sh backup /var/backups/zx-global >/dev/null 2>&1`

The manual steps, for reference:

**1. Get the code and settings onto the server**

```bash
git clone <repo> /opt/zx-global && cd /opt/zx-global    # or copy the folder up
cp .env.example .env
```

In `.env` set at least:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://zxglobaltech.spidasystems.com` for the preview (no trailing slash) |
| `APP_PORT` | `3090`, or another port no other app uses (check with `ss -ltnp`) |
| `POSTGRES_PASSWORD` | a long random value, e.g. `openssl rand -hex 24` |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | the first admin login |
| `SMTP_*` | the mail account allowed to send as sales@zxglobaltech.com |

Leave `DATABASE_URL` and `UPLOAD_DIR` as they are: the compose file sets them for the containers.
Leave `INSECURE_COOKIES` empty: the site is served over HTTPS.

**2. Build and start**

```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml run --rm tools pnpm seed     # first time only: admin, settings, categories
curl -I http://127.0.0.1:3090/en                                        # should answer 200
```

Database migrations run automatically whenever the app starts.

**3. nginx and HTTPS**

```bash
sudo cp deploy/nginx/zxglobaltech-staging.conf /etc/nginx/sites-available/zxglobaltech-staging.conf
sudo nano /etc/nginx/sites-available/zxglobaltech-staging.conf   # set the two ssl_certificate lines to the wildcard cert
sudo ln -s /etc/nginx/sites-available/zxglobaltech-staging.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Point a DNS record for `zxglobaltech.spidasystems.com` at the server. The preview uses the existing
`*.spidasystems.com` wildcard certificate (default path `/etc/letsencrypt/live/spidasystems.com/`).
The config sets `client_max_body_size 40m` for admin uploads and passes the real visitor IP, which the
login and enquiry rate limits rely on. If Cloudflare proxies the domain, follow the note in the config.

**Moving to zxglobaltech.com**

1. Point DNS for `zxglobaltech.com` and `www.zxglobaltech.com` at the server.
2. In `.env` set `NEXT_PUBLIC_SITE_URL=https://zxglobaltech.com`, then rebuild (the URL is built into the
   app, so a restart alone is not enough): `docker compose -f docker-compose.prod.yml up -d --build`.
3. Install the final nginx config and certificate:
   ```bash
   sudo cp deploy/nginx/zxglobaltech.conf /etc/nginx/sites-available/zxglobaltech.conf
   sudo ln -s /etc/nginx/sites-available/zxglobaltech.conf /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d zxglobaltech.com -d www.zxglobaltech.com
   ```
4. Send the preview address to the new domain: in `/etc/nginx/sites-available/zxglobaltech-staging.conf`,
   replace the whole `location / { ... }` block with `return 301 https://zxglobaltech.com$request_uri;`,
   then `sudo nginx -t && sudo systemctl reload nginx`.

The final config does not carry the "noindex" header, so search engines can index the real domain.
Admin logins have to sign in again on the new domain; data and uploads stay as they are.

**Updating**

```bash
cd /opt/zx-global && git pull
docker compose -f docker-compose.prod.yml up -d --build
```

**Backups** of both the database and the uploads volume, daily, with copies kept off the server:

```bash
docker compose -f docker-compose.prod.yml exec -T postgres pg_dump -U zx zx | gzip > db-$(date +%F).sql.gz
docker run --rm -v zx-global_uploads:/u -v "$PWD":/b alpine tar czf /b/uploads-$(date +%F).tgz -C /u .
```

**Useful commands**

```bash
docker compose -f docker-compose.prod.yml logs -f app                       # app logs
docker compose -f docker-compose.prod.yml run --rm tools pnpm admin:password you@example.com 'new-password'
docker compose -f docker-compose.prod.yml run --rm tools pnpm seed:samples --remove   # remove sample products
```

Without Docker: install Node 24 and PostgreSQL, set `.env` (`DATABASE_URL`, `UPLOAD_DIR=/var/lib/zx/uploads`),
run `pnpm install && pnpm build && pnpm seed`, then run `pnpm start` under systemd or pm2.

Vercel is not suitable for this setup: its file system is not persistent, so uploaded images would be lost.

## Adding a language

1. Add the code to `locales` in `src/i18n/config.ts` (Arabic is already marked right-to-left).
2. Copy `src/i18n/dictionaries/en.ts` to e.g. `ar.ts`, translate it, and register it in `dictionaries/index.ts`.
3. Add page translations (`src/content/pages.ar.ts`) and register them in `src/content/index.ts`. For
   products and categories, add the language next to `zh` in `src/db/schema.ts`, the admin forms and `src/lib/data.ts`.
4. The layout uses logical CSS properties, so right-to-left pages mirror correctly.

## Project structure

```
src/
  app/(frontend)/[locale]/   website routes (pages, catalogue, product pages, 404)
  app/(admin)/admin/         admin panel (login, dashboard, products, enquiries, …)
  app/uploads/               serves uploaded images and documents
  components/                website components; components/admin/ for the admin
  content/                   page texts (pages.en.ts, pages.zh.ts)
  db/                        database schema (Drizzle) and connection
  i18n/                      languages and interface text
  lib/                       data queries, auth, uploads, email, enquiry handling, admin actions (lib/admin)
  scripts/                   seed, sample products, password reset
  proxy.ts                   language detection and redirects
drizzle/                     SQL migrations
uploads/                     uploaded files (not in git; back up!)
```

## Pre-launch checklist

From the brief, section 08. The website must stay unpublished until all of these are done.

- [ ] Remove the demo products: `pnpm seed:samples --remove` (or delete products marked *Sample product*).
- [ ] Confirm the legal identity, registered address and authorized contact details. Enter them in Site settings.
- [ ] Approve the brand name, logo, domain and business email. Upload the logo; set `NEXT_PUBLIC_SITE_URL`.
- [ ] Approve the product list, genuine images and technical specifications. Verify manufacturer relationships
      and the rights to use imagery, brands and credentials.
- [ ] Confirm which services, warranty terms and delivery arrangements are actually offered. Edit page copy to
      match.
- [ ] Have the Privacy Notice (`/privacy`) reviewed for the target markets (it is a draft).
- [ ] Review the Chinese interface text (`src/i18n/dictionaries/zh.ts`), add Chinese page copy in
      `src/content/pages.zh.ts`, and fill the Chinese sections of products and categories in the admin.
- [ ] Set up SMTP and enquiry recipients. Send a test enquiry and confirm the email arrives.
- [ ] Optional: enable Cloudflare Turnstile.
- [ ] Turn off *Show “being verified” placeholders* in Admin → Site settings.
- [ ] Test on staging: layouts on phone, tablet and desktop; catalogue filters; links; enquiry submission;
      email delivery.
- [ ] Get the company's approval of all public claims and content.
- [ ] Change the seed admin password (Admin → Users), create named accounts for each editor, and set up
      backups of the database **and** the uploads folder.
