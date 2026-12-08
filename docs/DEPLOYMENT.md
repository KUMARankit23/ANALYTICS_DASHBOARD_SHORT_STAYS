# Deploying the Housr Pricing Dashboard

Two Vercel projects deploy from this GitHub repo when `main` changes:

| Vercel project | Root Directory | What it serves |
| --- | --- | --- |
| `dashboard` | `dashboard` | The React app. `vercel.json` rewrites `/api/*` to the backend. |
| `backend` | `backend` | The Express API (`server.js`). |

The browser only talks to the dashboard domain. `/api/*` is proxied to
`https://backend-kumarankit23s-projects.vercel.app` (set in `dashboard/vercel.json`),
so the session cookie is first-party and is not blocked by the browser.
If the backend's production domain changes, update that one line.

## One-time setup

### 1. Rotate every secret that was ever committed

The old Apps Script token, password, challenge secret and phone number were in
public commits. Treat all of them as compromised.

1. **Apps Script token.** Generate one:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   In Apps Script → Project Settings → Script properties, set `TOKEN` to it.
   Put the same value in the Chrome extension's Settings → Token.
2. **Password and authenticator.** In `backend/`, run `npm run auth:setup`.
   Choose a new password (12+ characters), then add the printed key to your
   authenticator app. It writes the new values to `backend/.env`.

### 2. Backend project → Settings → Environment Variables (Production)

| Name | Value |
| --- | --- |
| `APPS_SCRIPT_URL` | Apps Script web app URL |
| `APPS_SCRIPT_TOKEN` | the new token from step 1 |
| `AUTH_PHONE` | from `backend/.env` |
| `AUTH_PASSWORD_HASH` | from `backend/.env` |
| `AUTH_SESSION_SECRET` | from `backend/.env` |
| `AUTH_TOTP_SECRET` | from `backend/.env` |
| `NODE_ENV` | `production` |

Delete the old variables that are no longer used: `AUTH_CHALLENGE_SECRET`, `OTP_PROVIDER`.

### 3. Dashboard project → Settings

- **Environment Variables:** delete `VITE_API_URL` (and `VITE_API_BASE_URL`) if present.
  The dashboard needs no variables.
- **General → Root Directory:** `dashboard`. Framework preset: Vite.

### 4. Both projects → Settings → Git

Production Branch: `main`.

### 5. Redeploy and check

After pushing to `main` (or using Redeploy in Vercel):

1. Open `https://<dashboard-domain>/api/health`. It should show `{"ok":true,...}`.
   `503` means a backend variable is missing or malformed: the backend's
   Vercel function logs name which ones.
2. Open the dashboard and sign in with your phone, password and authenticator code.

## Day-to-day

- Push to `main`, and Vercel builds both projects.
- CI (`.github/workflows/ci.yml`) runs dashboard lint, type-check and build, plus the
  backend tests, on every pull request.
- To sign everyone out: change `AUTH_SESSION_SECRET` in Vercel and redeploy.
- To change the password or phone: run `npm run auth:setup` again and update the
  four `AUTH_*` variables in Vercel.
