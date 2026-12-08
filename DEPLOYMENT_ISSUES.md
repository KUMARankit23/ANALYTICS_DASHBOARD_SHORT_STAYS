# Vercel Deployment - Issues Found & Fixed

## 🔍 Issues Identified

### 1. ❌ Backend Environment Variables Missing on Vercel
**Problem**: Backend requires `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`, `AUTH_PASSWORD_HASH`, `AUTH_CHALLENGE_SECRET` to start. These are gitignored for security, so Vercel doesn't have them.

**Fix**: Manual setup on Vercel Dashboard required (see VERCEL_SETUP.md)

### 2. ❌ Frontend API URL Configuration Bug
**Problem**: `api.ts` was checking for `VITE_API_BASE_URL` but `.env.production` defined `VITE_API_URL`. This caused the frontend to default to relative path `/api` in production instead of the actual backend URL.

**Fix Applied**:
```typescript
// BEFORE (broken)
const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();

// AFTER (working)
const configuredApiBase = import.meta.env.VITE_API_URL?.trim();
const apiBase = (configuredApiBase ? `${configuredApiBase}/api` : defaultApiBase)...
```

### 3. ⚠️ Backend Error Messages Improved
**Problem**: Error messages when env vars missing were not clear for Vercel setup.

**Fix Applied**: Updated `server.js` to show:
- Which env vars are missing
- Where to set them (Vercel Project Settings → Environment Variables)
- How to redeploy after setting them

## ✅ What Was Already Correct

- ✅ Vercel configuration (`vercel.json`) is correct
- ✅ Authentication flow is secure (cookies, rate limiting, validation)
- ✅ CORS configuration for production domains
- ✅ Database initialization works
- ✅ Apps Script proxy correctly passes tokens

## 📋 Current Deployment Status

**Backend**: Deployed to Vercel but NOT RUNNING (waiting for env vars)
- URL: https://backend-m145drz6a-kumarankit23s-projects.vercel.app
- Status: Deployment exists, but exits on startup due to missing env vars
- Fix: Set environment variables in Vercel Dashboard and redeploy

**Frontend**: Deployed to Vercel but can't reach backend
- URL: https://dashboard-9xenyhfhe-kumarankit23s-projects.vercel.app
- Status: Running, but shows "Failed to get user" (backend not responding)
- Will auto-fix once backend is running

## 🚀 Next Steps to Complete Deployment

### Step 1: Get Your Local Secrets
From `backend/.env`, copy these exact values:
```
APPS_SCRIPT_URL=https://script.google.com/macros/s/REDACTED_DEPLOYMENT_ID/exec
APPS_SCRIPT_TOKEN=REDACTED_TOKEN
AUTH_PASSWORD_HASH=scrypt$16384$8$1$REDACTED_SALT$REDACTED_HASH
AUTH_CHALLENGE_SECRET=REDACTED_SECRET
AUTH_PHONE=+91XXXXXXXXXX
```

### Step 2: Set Environment Variables on Vercel
1. Go to: https://vercel.com/dashboard
2. Click on your **backend** project
3. Go to: Settings → Environment Variables
4. Add these for **Production** environment:

| Variable | Value |
|----------|-------|
| APPS_SCRIPT_URL | (from backend/.env) |
| APPS_SCRIPT_TOKEN | (from backend/.env) |
| AUTH_PASSWORD_HASH | (from backend/.env) |
| AUTH_CHALLENGE_SECRET | (from backend/.env) |
| AUTH_PHONE | +91XXXXXXXXXX |
| FRONTEND_ORIGINS | https://dashboard-9xenyhfhe-kumarankit23s-projects.vercel.app |
| NODE_ENV | production |
| OTP_PROVIDER | console |

### Step 3: Redeploy Backend
After setting env vars:
1. Go to Vercel Dashboard → backend project → Deployments
2. Click on the latest deployment
3. Click "Redeploy" button
4. Wait for deployment to complete

### Step 4: Test Health Check
```bash
curl https://backend-m145drz6a-kumarankit23s-projects.vercel.app/api/health
```
Should return: `{"ok":true,"service":"Housr Pricing Dashboard API","status":"healthy","environment":"production"}`

### Step 5: Verify Frontend Works
1. Visit: https://dashboard-9xenyhfhe-kumarankit23s-projects.vercel.app
2. Should load login page without errors
3. Try login with credentials in `backend/.env`

## 📖 Git Commits Made

```
64c2869 - fix: API URL configuration for Vercel deployment and improved error messages
```

Changes:
- Fixed `api.ts` to use `VITE_API_URL` instead of `VITE_API_BASE_URL`
- Improved error messages in `server.js` for missing env vars on Vercel
- Added `VERCEL_SETUP.md` guide

## 🔐 Security Notes

- ❌ NEVER commit `.env` files to git (already in .gitignore)
- ❌ NEVER expose APPS_SCRIPT_TOKEN in frontend (server-side only)
- ❌ NEVER hardcode credentials in code
- ✅ Use Vercel Project Settings for sensitive env vars
- ✅ Each Vercel project environment (Production/Preview/Development) can have different vars
