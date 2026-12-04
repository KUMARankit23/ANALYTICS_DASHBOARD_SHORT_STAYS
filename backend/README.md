# Housr Pricing Dashboard - Backend Proxy Server

Backend server for the Housr pricing dashboard. Acts as a secure proxy between the React frontend and Google Apps Script.

## Security Model

```
React Frontend (Browser)
  ↓ Calls: /api/pricing (NO TOKEN)
  ↓ 
Node.js Express Backend
  ↓ Internally uses TOKEN from .env
  ↓ Calls: Google Apps Script with TOKEN
  ↓
Google Apps Script
  ↓
Google Sheets
```

**Key Security Features:**
- TOKEN stored in backend .env (NOT in frontend code)
- TOKEN NEVER sent to browser
- CORS restricted to approved frontend origins
- Input validation on all routes
- Error responses sanitized (no credentials exposed)
- Credentials never logged
- .env file not committed to git

## Setup

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Backend .env file configured (see below)

### Installation

```bash
cd backend

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Edit .env with your actual values
# DO NOT commit .env to git
```

### Environment Variables

**`.env` file (DO NOT COMMIT):**

```bash
# Apps Script Integration
APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
APPS_SCRIPT_TOKEN=your-new-secret-token-here

# Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:5176
```

**Where to get these values:**

1. **APPS_SCRIPT_URL**
   - From Google Apps Script deployment
   - Format: `https://script.google.com/macros/s/{SCRIPT_ID}/exec`

2. **APPS_SCRIPT_TOKEN**
   - Should be a NEW token for Phase 2B (not the Phase 2A token)
   - Generate using: `openssl rand -hex 16` (on Mac/Linux)
   - Then set this new token in Google Apps Script Properties
   - Only then configure it here in .env

3. **FRONTEND_ORIGIN**
   - Where your React dashboard runs
   - Default: `http://localhost:5176` (Vite dev server)

## Running the Server

### Development Mode

```bash
npm run dev
```

Starts with auto-reload on file changes (uses Node.js --watch)

### Production Mode

```bash
npm start
```

Starts the server normally

## API Endpoints

### Health Check

```bash
GET /api/health

Response:
{
  "ok": true,
  "service": "Housr Pricing Dashboard API",
  "status": "healthy",
  "timestamp": "2026-12-03T10:30:00.000Z",
  "environment": "development"
}
```

### Get Properties

```bash
GET /api/properties

Response: Array of 13 properties from Property_Master
[
  {
    "property_id": "uuid-1",
    "property_name": "Housr Q City",
    "city": "Hyderabad",
    ...
  }
]
```

### Get Pricing Records

```bash
GET /api/pricing

Query Parameters (optional):
- property: Filter by property name
- city: Filter by city
- site: Filter by OTA (housr, makemytrip, goibibo)
- fromDate: Filter from date (YYYY-MM-DD)
- toDate: Filter to date (YYYY-MM-DD)
- limit: Max records (default 1000)

Examples:
GET /api/pricing
GET /api/pricing?property=Housr%20Q%20City&site=housr
GET /api/pricing?fromDate=2026-12-01&toDate=2026-12-31

Response: Array of pricing records
[
  {
    "captured_at": "2026-12-03 10:30:00",
    "checkin": "2026-12-20",
    "property": "Housr Q City",
    ...
  }
]
```

### Get Pricing Trends

```bash
GET /api/trends?property=Housr%20Q%20City&site=housr

Query Parameters (required):
- property: Property name
- site: OTA (housr, makemytrip, goibibo)

Optional:
- days: Number of days to aggregate (default 30)

Response:
{
  "property": "Housr Q City",
  "site": "housr",
  "trend": [
    {
      "date": "2026-12-03",
      "avg_price": 3090,
      "min_price": 3000,
      "max_price": 3100,
      "available_count": 2,
      "sold_out_count": 0,
      "total_captures": 2
    }
  ]
}
```

## Testing the Backend

### 1. Health Check

```bash
curl http://localhost:3001/api/health
```

Expected: `{"ok":true,"service":"...","status":"healthy"}`

### 2. Get Properties

```bash
curl http://localhost:3001/api/properties
```

Expected: Array with 13 properties

### 3. Get Pricing

```bash
curl "http://localhost:3001/api/pricing?property=Housr%20Q%20City"
```

Expected: Array of pricing records

### 4. Get Trends

```bash
curl "http://localhost:3001/api/trends?property=Housr%20Q%20City&site=housr"
```

Expected: Trend data with daily aggregates

## Error Handling

**Common Errors:**

| Error | Cause | Solution |
|-------|-------|----------|
| 404 Not Found | Invalid endpoint | Check endpoint URL spelling |
| 500 Internal Error | Backend error | Check server logs, .env config |
| CORS Error | Frontend origin not allowed | Update FRONTEND_ORIGIN in .env |
| "Failed to fetch properties" | Apps Script error | Check APPS_SCRIPT_URL and TOKEN |

**All error responses are sanitized:**
- No credentials exposed
- No internal paths revealed
- Production environment shows generic messages

## Security Checklist

Before deployment:

- [ ] .env file is NOT committed to git
- [ ] .env file contains actual APPS_SCRIPT_TOKEN
- [ ] New TOKEN is set in Google Apps Script Properties
- [ ] FRONTEND_ORIGIN matches your React dashboard URL
- [ ] NODE_ENV is set to 'production' for live deployment
- [ ] Error logs do NOT contain credentials
- [ ] CORS is restricted to approved origins only

## Troubleshooting

### "Cannot find module 'express'"

```bash
npm install
```

### "Missing required environment variables"

Ensure .env file has:
- APPS_SCRIPT_URL
- APPS_SCRIPT_TOKEN

### "CORS error from frontend"

Check:
1. FRONTEND_ORIGIN in .env matches your React URL
2. Backend is running on correct PORT
3. Frontend is making requests to `http://localhost:3001`

### "Apps Script returns 401 Unauthorized"

The TOKEN in .env doesn't match the TOKEN set in Google Apps Script Properties.

Verify:
1. APPS_SCRIPT_TOKEN in .env
2. TOKEN in Google Apps Script → Project Settings → Script Properties

### Backend not responding

```bash
# Check if server is running
curl http://localhost:3001/api/health

# Check server logs for errors
# Kill and restart: npm run dev
```

## Development

### File Structure

```
backend/
├─ server.js              Main Express server
├─ .env                   Environment variables (DO NOT COMMIT)
├─ .env.example           Template (commit this)
├─ .gitignore             Git ignore rules
├─ package.json           Dependencies
└─ README.md              This file
```

### Adding New Routes

Edit `server.js` and add new routes:

```javascript
app.get('/api/new-endpoint', async (req, res) => {
  try {
    // Your logic here
    res.json({ data: 'response' });
  } catch (err) {
    console.error('Error:', err.message);
    res.status(500).json({ error: sanitizeError(err) });
  }
});
```

## Production Deployment

Before deploying:

1. Generate new APPS_SCRIPT_TOKEN
2. Update in Google Apps Script Properties
3. Configure .env on production server
4. Set NODE_ENV=production
5. Run: `npm start`

**Never commit .env to git or public repositories.**

## Support

For issues with:
- **Backend routes:** Check server.js and error logs
- **Apps Script integration:** Verify APPS_SCRIPT_URL and TOKEN
- **Frontend connection:** Check CORS configuration and FRONTEND_ORIGIN
- **Data issues:** Check Google Sheets Raw/Summary/Property_Master sheets

