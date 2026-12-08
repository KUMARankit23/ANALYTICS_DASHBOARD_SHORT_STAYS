# OTP Testing Guide

## For Local Development (http://localhost:5177)

### Method 1: Browser Console
1. Backend logs OTP to console automatically
2. Backend running in terminal will show:
   ```
   [OTP] Generated code: 123456 for phone +91XXXXXXXXXX
   ```
3. Use this code in the login form

### Method 2: OTP Debug Button (NEW!)
1. Click "👁️ Show Test OTP" button on OTP screen
2. It will display the OTP code directly in the UI
3. Copy-paste into the OTP input field

### Method 3: Backend API Endpoint
```bash
curl http://localhost:3001/api/auth/otp
```

Response:
```json
{
  "code": "123456",
  "phone": "+91XXXXXXXXXX",
  "generated_at": "2024-12-08T...",
  "expires_in_seconds": 300
}
```

---

## For Production (Vercel)

After you set environment variables and redeploy backend:

### Method 1: OTP Debug Button (Recommended)
1. Go to: https://dashboard-9xenyhfhe-kumarankit23s-projects.vercel.app
2. Login with phone + password
3. Click "👁️ Show Test OTP" on OTP screen
4. Use the displayed code

### Method 2: Backend API Endpoint
```bash
curl https://backend-m145drz6a-kumarankit23s-projects.vercel.app/api/auth/otp
```

Response:
```json
{
  "code": "123456",
  "phone": "+91XXXXXXXXXX",
  "generated_at": "2024-12-08T...",
  "expires_in_seconds": 300,
  "note": "This is a debug endpoint. Remove before production."
}
```

### Method 3: Vercel Deployment Logs
1. Go to: https://vercel.com/dashboard
2. Click Backend project → Deployments
3. Click latest deployment → View Logs
4. Look for console output with OTP code

---

## Testing Flow

```
1. Enter phone: +91XXXXXXXXXX
   Password: REDACTED_PASSWORD
   ↓
2. Click "Sign In"
   ↓
3. Wait for OTP screen to appear
   ↓
4. Click "👁️ Show Test OTP" button
   ↓
5. See 6-digit OTP code displayed
   ↓
6. Enter code in "Verification Code" field
   ↓
7. Click "Verify"
   ↓
8. Should login successfully!
```

---

## Credentials

```
Phone:    +91XXXXXXXXXX
Password: REDACTED_PASSWORD
```

---

## ⚠️ Important Notes

### For Testing/Development
- OTP Debug Button is **always enabled** for convenience
- OTP code expires after **5 minutes**
- Each login attempt generates a new OTP

### Before Production Deployment
- Remove the OTP Debug Button component from SignIn.tsx
- Disable the `/api/auth/otp` endpoint or protect it with additional auth
- Configure real SMS/Email OTP service (not console)
- Change AUTH_PHONE and password

### For Real Users
- Remove the debug OTP button
- Use a real OTP provider (AWS SNS, Twilio, Firebase, etc.)
- Set `OTP_PROVIDER=sms` or `OTP_PROVIDER=email` in env vars
- Implement rate limiting on OTP requests

---

## Troubleshooting

### "Could not load OTP" Error
- Backend is not running
- Check: https://backend-url/api/health responds with 200 OK
- If 404: Set environment variables in Vercel and redeploy

### OTP Code Not Working
- Verify you copied it correctly (no spaces)
- Check code hasn't expired (5 minute limit)
- Try clicking "Show Test OTP" again for a fresh code

### "Invalid code" Error After Entering Correct OTP
- Check exact number of digits (should be 6)
- Verify no leading/trailing spaces
- OTP may have expired during entry
- Get a new one by clicking button again

---

## Code Changes

### Backend
- `/api/auth/otp` now accessible in all environments
- Shows OTP + expiry time + debug message

### Frontend  
- New `OtpDebugDisplay` component on OTP screen
- Button fetches and displays OTP code
- Shows loading state and errors

---

**Commit**: `7e5f600` - feat: add OTP debug display for testing

**Files Changed**:
- `backend/server.js` - Made `/api/auth/otp` accessible everywhere
- `dashboard/src/components/auth/SignIn.tsx` - Added OTP debug button
