# Kothiwala.com

Kothiwala.com is an original Delhi NCR real-estate discovery and advisory platform built with Node.js, Express, EJS, static CSS/JS, and MySQL-ready storage with JSON fallback. It includes public property discovery pages, city pages, corridor pages, builder pages, property detail pages, enquiry flows, partner submission, admin inventory management, legal pages, sitemap, robots.txt, and SEO metadata.

The project is built as an original Kothiwala platform. Do not publish copied, scraped, or unauthorised property content. Add only inventory, images, brochures, and documents that Kothiwala owns, has licensed, or is authorised to publish.

## Tech Stack

- Node.js
- Express
- EJS templates
- Static assets in `public`
- MySQL storage for production
- JSON data fallback and backups in `data`

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open:

```text
http://localhost:3001
```

Production-style local run:

```bash
npm run build
npm start
```

## Environment Variables

Copy `.env.example` values into your Hostinger Node app environment settings.

```text
NODE_ENV=production
PORT=3000
BASE_URL=https://kothiwala.com
ADMIN_PASSWORD=Ollie@5517
MAINTENANCE_MODE=true
GA_MEASUREMENT_ID=
DB_HOST=
DB_PORT=3306
DB_USER=
DB_PASSWORD=
DB_NAME=
DB_CONNECTION_LIMIT=10
```

Important:

- `ADMIN_PASSWORD` should be set in production so you can rotate admin access without editing code.
- `BASE_URL` is used for `robots.txt`, `sitemap.xml`, and structured data links.
- `MAINTENANCE_MODE=true` shows a maintenance page to public visitors while logged-in admins can preview the full site. Set it to `false` or remove it when you are ready to launch publicly.
- Admins can also control maintenance mode from `/admin/settings`. The saved setting lives in `data/settings.json` and takes effect immediately after saving.
- `GA_MEASUREMENT_ID` is optional. Add your Google Analytics measurement ID when analytics is ready.
- If `DB_HOST` and the related MySQL values are set, the app stores properties, builders, enquiries, partner submissions, and settings in MySQL.
- If MySQL values are not set, the app uses the existing JSON files in `data`.
- Current admin password is `Ollie@5517`. Change it in Hostinger environment variables whenever you want to rotate access.

## MySQL Setup

The app creates these MySQL tables automatically on startup:

```text
kw_properties
kw_builders
kw_enquiries
kw_partner_submissions
kw_settings
```

To seed Hostinger MySQL from the current JSON data:

```bash
npm run mysql:seed
```

To export the current MySQL data back into local JSON backup files:

```bash
npm run mysql:export
```

The storage model keeps each record as a JSON document inside MySQL. This is intentional for the current phase because property pages have flexible fields such as floor plans, brochures, maps, land details, payment plans, and gallery assets.

## Main Routes

- `/`
- `/properties`
- `/properties/gurgaon`
- `/properties/noida`
- `/properties/delhi`
- `/properties/greater-noida`
- `/properties/faridabad`
- `/properties/ghaziabad`
- `/property/:slug`
- `/builders`
- `/builder/:slug`
- `/new-launches`
- `/ready-to-move`
- `/luxury-homes`
- `/commercial-properties`
- `/advisory`
- `/corridors/:slug`
- `/contact`
- `/post-property`
- `/privacy-policy`
- `/terms-and-conditions`
- `/disclaimer`
- `/robots.txt`
- `/sitemap.xml`

## Search And Filters

Filters use query parameters:

```text
/properties?city=gurgaon&status=new-launch&budget=1-5cr-3cr
```

Supported filters include city, keyword/locality, budget, property type, status, builder, BHK, verified-only, authorised partner, and sort.

## Enquiries And CRM

Public forms post to:

```text
POST /enquire
```

Enquiries are saved to MySQL when database credentials are configured. Without MySQL, they are saved to:

```text
data/enquiries.json
```

Admin can view and update lead status, assignee, follow-up date, and notes at:

```text
/admin/enquiries
```

For high-volume launch, connect this endpoint to email, WhatsApp alerting, or a dedicated CRM workflow.

## Admin

Admin login:

```text
/admin/login
```

Admin features:

- Dashboard
- Add/edit/delete properties
- Add/edit/delete builders
- View/update enquiries
- Review partner property submissions
- Approve/archive submitted inventory
- Upload project assets through admin forms
- Import JSON inventory

Partner/public submission:

```text
/post-property
```

Partner submissions go into review and must be approved internally before publishing.

## Launch Checklist

Before public launch:

- Set `NODE_ENV=production`.
- Set `BASE_URL=https://kothiwala.com`.
- Set a strong `ADMIN_PASSWORD`.
- Confirm SSL is active.
- Confirm `/sitemap.xml` uses the live domain.
- Confirm `/robots.txt` disallows `/admin`.
- Replace or verify all public property data.
- Confirm RERA, price, availability, and possession fields for live listings.
- Confirm Kothiwala is authorised to publish images, brochures, maps, and floor plans.
- Test all enquiry forms.
- Test admin login, add/edit/delete, and enquiry update flows.
- Back up `data/*.json` before and after launch.
- Connect email/WhatsApp/CRM notifications for live operations.
- Review Privacy Policy, Terms & Conditions, and Disclaimer with legal counsel.
- Run `npm run prelaunch` before uploading or restarting production.

## Hostinger Deployment

1. Create a Node.js app in Hostinger hPanel.
2. Upload the project files.
3. Set environment variables from `.env.example`.
4. Create a MySQL database in Hostinger hPanel and fill `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.
5. Run:

```bash
npm install --production
npm run mysql:seed
npm run prelaunch
```

6. Set startup file:

```text
server.js
```

7. Set start command:

```bash
npm start
```

8. Point `kothiwala.com` to Hostinger DNS.
9. Enable SSL.
10. Restart the Node app.
11. Visit `/`, `/properties`, `/contact`, `/admin/login`, `/robots.txt`, and `/sitemap.xml`.

## Data Files

- `data/properties.json`
- `data/builders.json`
- `data/enquiries.json`
- `data/partner-submissions.json`
- `data/inventory-schema.json`

Use regular backups for all JSON data files. When MySQL is configured, use `npm run mysql:export` for manual JSON backups before major releases or bulk edits.

## Production Upgrade Path

Recommended next upgrades after launch:

1. Email and WhatsApp lead notifications.
2. Role-based admin and partner accounts.
3. CSRF protection and upload file validation.
4. Image optimization pipeline.
5. Google Analytics and Search Console.
6. Map integration with coordinates.
7. Real brochure PDF download after lead capture.
8. Automated sitemap generation with last modified dates.
9. Daily backup workflow.
10. A fully relational schema once reporting and analytics needs become heavier.
