# Vercel Deployment Setup

## ⚠️ IMPORTANT: Set Environment Variables on Vercel Before Deployment

The backend requires environment variables to run. These must be set on Vercel, not in .env files (which are .gitignored).

### Step 1: Get Your Local Secrets

From your local `backend/.env`, extract these values:
```
APPS_SCRIPT_URL=
APPS_SCRIPT_TOKEN=
AUTH_PASSWORD_HASH=
AUTH_CHALLENGE_SECRET=
AUTH_PHONE=
```

### Step 2: Set Environment Variables on Vercel Backend Project

1. Go to: https://vercel.com/dashboard
2. Select your **backend** project
3. Click **Settings** → **Environment Variables**
4. Add these variables for **Production** environment:

| Name | Value | From |
|------|-------|------|
| `APPS_SCRIPT_URL` | `https://script.google.com/macros/s/...` | backend/.env |
| `APPS_SCRIPT_TOKEN` | `REDACTED_TOKEN...` | backend/.env |
| `AUTH_PASSWORD_HASH` | `scrypt$16384$8$1$...` | backend/.env |
| `AUTH_CHALLENGE_SECRET` | `REDACTED_SECRET...` (64 hex chars) | backend/.env |
| `AUTH_PHONE` | `+91XXXXXXXXXX` | backend/.env |
| `FRONTEND_ORIGINS` | `https://dashboard-...vercel.app` | Your frontend URL |
| `NODE_ENV` | `production` | Fixed value |
| `OTP_PROVIDER` | `console` | For now (or change to sms/email) |

### Step 3: Redeploy Backend

After setting env vars, redeploy:
```bash
cd backend
vercel --prod
```

Or use Vercel Dashboard: **Deployments** → **Redeploy** (choose "Redeploy with existing Build Cache")

### Step 4: Verify Backend Health

Test the health endpoint:
```
https://your-backend-url.vercel.app/api/health
```

Should return:
```json
{
  "ok": true,
  "service": "Housr Pricing Dashboard API",
  "status": "healthy",
  "environment": "production"
}
```

### Step 5: Verify Frontend API URL

Frontend `.env.production` should have:
```
VITE_API_URL=https://your-backend-url.vercel.app
```

### Step 6: Redeploy Frontend

After backend is working:
```bash
cd dashboard
vercel --prod
```

## ✅ Verification Checklist

- [ ] Backend health check responds: `/api/health` → 200 OK
- [ ] Frontend loads at dashboard URL
- [ ] Can access login page without 404 errors
- [ ] No CORS errors in browser console
- [ ] Can login and get OTP
- [ ] Dashboard shows properties data

## 🔍 Troubleshooting

### Backend returns 404 or no response
→ Check that all environment variables are set in Vercel
→ Check deployment logs: Vercel Dashboard → Deployments → Click deployment → View Logs

### "/api/auth/me" returns 404
→ Backend is not running (env vars missing)
→ Set env vars and redeploy

### Frontend shows "Failed to fetch"  
→ CORS issue - check FRONTEND_ORIGINS matches your frontend URL
→ Check browser console for exact error

### "content.js" CSP error
→ This is from Chrome extension, not from dashboard
→ Dashboard should still work if backend is running
