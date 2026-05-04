# Kothiwala.com Launch Checklist

Use this as the final sign-off list before switching maintenance mode off.

## Deployment

- Set `NODE_ENV=production`.
- Set `BASE_URL=https://kothiwala.com`.
- Set a strong `ADMIN_PASSWORD`.
- Keep `MAINTENANCE_MODE=true` for the first production upload.
- Optional: set `GA_MEASUREMENT_ID=G-XXXXXXXXXX` after Google Analytics is created.
- Run `npm install --production`.
- Run `npm run prelaunch`.
- Start the app with `npm start`.

## Admin Preview

- Open `/admin/login`.
- Login with the production admin password.
- Open `/admin/settings` and confirm maintenance mode is on.
- Preview `/`, `/properties`, `/contact`, and at least five property detail pages while logged in.
- Submit one test enquiry and confirm it appears in `/admin/enquiries`.
- Delete or mark the test enquiry after verification.

## Public Access

- In incognito mode, open `/` and confirm the maintenance page appears.
- Confirm `/robots.txt` returns `Disallow: /` while maintenance is on.
- When ready to launch publicly, turn maintenance off from `/admin/settings`.
- After launch, confirm `/robots.txt` allows public crawling and references `/sitemap.xml`.
- Confirm `/sitemap.xml` uses `https://kothiwala.com`.

## Property Data

- Verify each public property has current price, availability, RERA, possession, floor plans, location map, and site plan.
- Confirm Kothiwala.com is authorised to publish each project and related images/documents.
- Confirm phone number is correct everywhere: `+91 99996 24567`.
- Replace any placeholder brochure PDFs before enabling brochure downloads publicly.

## Legal And Trust

- Review Privacy Policy, Terms & Conditions, and Disclaimer with legal counsel.
- Confirm authorised channel partner claims are supported by business documentation.
- Confirm all project prices and taxes are clearly subject to change and verification.

## Growth Setup

- Create Google Search Console property.
- Submit `/sitemap.xml` after maintenance is off.
- Create Google Analytics and add `GA_MEASUREMENT_ID`.
- Add WhatsApp/call tracking when the ad campaigns begin.

## Backup

- Back up the full `data` folder before launch.
- Back up the full `public/uploads` folder if admin uploads are used.
- Schedule daily backups once live leads start arriving.
