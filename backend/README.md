# Housr Pricing Dashboard — Backend

Express API between the dashboard and Google Apps Script. The Apps Script token
stays on the server; the browser only ever talks to `/api`.

```
Browser ──/api──► Dashboard (Vercel) ──rewrite──► Backend (Vercel) ──► Google Apps Script ──► Sheets
```

## Sign-in

1. Phone number + password (checked against an scrypt hash).
2. A 6-digit code from an authenticator app (TOTP, RFC 6238). No SMS provider needed.
3. The server sets a signed `housr_session` cookie: HttpOnly, SameSite=Lax, Secure in production.
   Sessions end after 8 hours idle or 7 days total. There is no database: rotating
   `AUTH_SESSION_SECRET` signs everyone out.

Every `/api` route needs a session except `GET /api/health`, `POST /api/auth/login`,
`POST /api/auth/verify` and `POST /api/auth/logout`. All `POST/PUT/DELETE` requests must
send `X-Requested-With: housr-dashboard` (CSRF protection); the dashboard does this for you.

## Local development

```bash
cd backend
npm install
cp .env.example .env      # then fill in APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN
npm run auth:setup        # sets phone, password and authenticator secret in .env
npm run dev               # http://localhost:3001
```

Run the dashboard with `npm run dev` in `../dashboard` and open http://localhost:5177.

## Tests

```bash
npm test
```

Covers TOTP, signed tokens, deny-by-default (401 on every protected route), the full
sign-in flow, code replay and lockout, session expiry, CSRF, input validation and error
sanitising. Apps Script is stubbed, so tests need no network or secrets.

## API

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | public | `200 {ok:true}` when configured, `503` otherwise |
| POST | `/api/auth/login` | public | `{phone, password}` → `{challenge_id}` |
| POST | `/api/auth/verify` | public | `{challenge_id, code}` → sets session cookie |
| POST | `/api/auth/logout` | public | clears the cookie |
| GET | `/api/auth/me` | session | `{phone, created_at}` |
| GET | `/api/properties` | session | Property_Master rows |
| GET | `/api/pricing` | session | filters: `property, city, site, fromDate, toDate, limit` |
| GET | `/api/trends` | session | `property` and `site` required, optional `days` |
| POST | `/api/properties` | session | `{property_name, city}` |
| PUT | `/api/properties/:id` | session | any of `housr_url, makemytrip_url, goibibo_url, is_active, notes` |
| DELETE | `/api/properties/:id` | session | soft delete (marks inactive) |

## Environment variables

See [.env.example](.env.example). If any required variable is missing or malformed the
server still starts, logs which ones by name, and answers `503` until they are fixed.

## Scraper (local tool, not deployed)

`scraper.js` needs Puppeteer, which is too heavy for the serverless deploy, so it is not a
dependency. Install it on demand: `npm run scrape:install && npm run scrape`.

Deployment steps: [../docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md).
