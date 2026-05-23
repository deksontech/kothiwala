# Kothiwala.com

Kothiwala.com is an original Delhi NCR real-estate discovery and advisory platform built with Node.js, Express, EJS, static CSS/JS, and JSON storage. It includes public property discovery pages, city pages, corridor pages, builder pages, property detail pages, enquiry flows, partner submission, admin inventory management, legal pages, sitemap, robots.txt, and SEO metadata.

The project is built as an original Kothiwala platform. Do not publish copied, scraped, or unauthorised property content. Add only inventory, images, brochures, and documents that Kothiwala owns, has licensed, or is authorised to publish.

## Tech Stack

- Node.js
- Express
- EJS templates
- Static assets in `public`
- JSON data in `data`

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
http://localhost:3000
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
```

Important:

- `ADMIN_PASSWORD` should be set in production so you can rotate admin access without editing code.
- `BASE_URL` is used for `robots.txt`, `sitemap.xml`, and structured data links.
- `MAINTENANCE_MODE=true` shows a maintenance page to public visitors while logged-in admins can preview the full site. Set it to `false` or remove it when you are ready to launch publicly.
- Admins can also control maintenance mode from `/admin/settings`. The saved setting lives in `data/settings.json` and takes effect immediately after saving.
- `GA_MEASUREMENT_ID` is optional. Add your Google Analytics measurement ID when analytics is ready.
- Current admin password is `Ollie@5517`. Change it in Hostinger environment variables whenever you want to rotate access.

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

Enquiries are saved to:

```text
data/enquiries.json
```

Admin can view and update lead status, assignee, follow-up date, and notes at:

```text
/admin/enquiries
```

For high-volume launch, connect this endpoint to email, WhatsApp alerting, or a dedicated CRM/database.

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
4. Run:

```bash
npm install --production
npm run prelaunch
```

5. Set startup file:

```text
server.js
```

6. Set start command:

```bash
npm start
```

7. Point `kothiwala.com` to Hostinger DNS.
8. Enable SSL.
9. Restart the Node app.
10. Visit `/`, `/properties`, `/contact`, `/admin/login`, `/robots.txt`, and `/sitemap.xml`.

## Data Files

- `data/properties.json`
- `data/builders.json`
- `data/enquiries.json`
- `data/partner-submissions.json`
- `data/inventory-schema.json`

Use regular backups for all JSON data files. For scale, move storage to MySQL, PostgreSQL, MongoDB, or a CRM-backed workflow.

## Production Upgrade Path

Recommended next upgrades after launch:

1. Database-backed inventory and enquiries.
2. Email and WhatsApp lead notifications.
3. Role-based admin and partner accounts.
4. CSRF protection and upload file validation.
5. Image optimization pipeline.
6. Google Analytics and Search Console.
7. Map integration with coordinates.
8. Real brochure PDF download after lead capture.
9. Automated sitemap generation with last modified dates.
10. Daily backup workflow.
