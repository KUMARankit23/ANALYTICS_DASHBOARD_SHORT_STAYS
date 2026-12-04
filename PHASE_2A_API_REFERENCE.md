# Phase 2A API Reference

**Status:** ✅ Ready for Deployment  
**Base URL:** `{DEPLOYMENT_URL}` (provided after deployment)

---

## Quick Reference

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/?action=` | GET | ❌ | Health check |
| `/?action=properties` | GET | ✅ TOKEN | Get all properties |
| `/?action=pricing` | GET | ✅ TOKEN | Get pricing records (filterable) |
| `/?action=trends` | GET | ✅ TOKEN | Get price trends |
| `/` (POST) | POST | ✅ TOKEN | Extension price capture (preserve existing) |

---

## Endpoints

### 1. Health Check (No Auth Required)

**Request:**
```
GET {BASE_URL}/?action=
```

**Response:**
```json
{
  "ok": true,
  "test": true
}
```

**Use:** Test that Apps Script is deployed and responding

---

### 2. Get Properties

**Request:**
```
GET {BASE_URL}/?action=properties&token=YOUR_TOKEN
```

**Parameters:**
- `action=properties` (required)
- `token=YOUR_TOKEN` (required)

**Response (Success):**
```json
{
  "ok": true,
  "data": [
    {
      "property_id": "uuid-1",
      "property_name": "Housr Q City",
      "city": "Hyderabad",
      "is_active": true,
      "housr_url": "",
      "makemytrip_url": "",
      "goibibo_url": "",
      "housr_property_id": "",
      "makemytrip_id": "",
      "goibibo_id": "",
      "created_at": "2026-12-03T10:30:00.000Z",
      "updated_at": "2026-12-03T10:30:00.000Z",
      "notes": ""
    },
    // ... 12 more properties
  ],
  "total": 13
}
```

**Response (Auth Failure):**
```json
{
  "ok": false,
  "error": "Invalid or missing token",
  "code": 401
}
```

**Use:** Dashboard property list, dropdowns, selectors

---

### 3. Get Pricing Records

**Request (Basic):**
```
GET {BASE_URL}/?action=pricing&token=YOUR_TOKEN
```

**Request (With Filters):**
```
GET {BASE_URL}/?action=pricing&token=YOUR_TOKEN&property=Housr%20Q%20City&site=housr&from_date=2026-12-01&to_date=2026-12-31&limit=100
```

**Parameters:**
- `action=pricing` (required)
- `token=YOUR_TOKEN` (required)
- `property=NAME` (optional) - Filter by property name (case-sensitive)
- `city=CITY` (optional) - Filter by city (case-sensitive)
- `site=SITE` (optional) - Filter by OTA: `housr`, `makemytrip`, `goibibo`
- `from_date=YYYY-MM-DD` (optional) - Filter from date (inclusive)
- `to_date=YYYY-MM-DD` (optional) - Filter to date (inclusive)
- `limit=N` (optional, default 1000) - Max records to return

**Response (Success):**
```json
{
  "ok": true,
  "data": [
    {
      "captured_at": "2026-12-03 10:30:00",
      "checkin": "2026-12-20",
      "checkout": "2026-12-22",
      "property": "Housr Q City",
      "city": "Hyderabad",
      "site": "housr",
      "plan": "Standard Room",
      "listed": 3500,
      "property_discount": 500,
      "after_discount": 3000,
      "coupon_name": "WELCOME15",
      "coupon_amount": 450,
      "taxes": 540,
      "final": 3090,
      "computed_total": 3090,
      "mismatch": "NO",
      "sold_out": "NO",
      "logged_in": "yes"
    },
    // ... more records
  ],
  "total": 42,
  "filters": {
    "property": "Housr Q City",
    "city": null,
    "site": "housr",
    "fromDate": "2026-12-01",
    "toDate": "2026-12-31",
    "limit": 1000
  }
}
```

**Response (No Data):**
```json
{
  "ok": true,
  "data": [],
  "total": 0,
  "filters": { ... }
}
```

**Use:** Dashboard pricing tables, historical data, filters

**Important Notes:**
- Blank prices are `null` (never 0)
- Sold-out tracked as text "YES"/"NO"
- All dates in format `YYYY-MM-DD` (checkin/checkout) or `YYYY-MM-DD HH:MM:SS` (captured_at)

---

### 4. Get Pricing Trends

**Request (Basic):**
```
GET {BASE_URL}/?action=trends&token=YOUR_TOKEN&property=Housr%20Q%20City&site=housr
```

**Request (With Time Range):**
```
GET {BASE_URL}/?action=trends&token=YOUR_TOKEN&property=Housr%20Q%20City&site=housr&days=30
```

**Parameters:**
- `action=trends` (required)
- `token=YOUR_TOKEN` (required)
- `property=NAME` (required) - Property name (case-sensitive)
- `site=SITE` (required) - OTA: `housr`, `makemytrip`, `goibibo`
- `days=N` (optional, default 30) - Number of days to aggregate

**Response (Success):**
```json
{
  "ok": true,
  "data": {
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
      },
      {
        "date": "2026-12-04",
        "avg_price": 3105,
        "min_price": 3050,
        "max_price": 3150,
        "available_count": 3,
        "sold_out_count": 0,
        "total_captures": 3
      },
      // ... more dates
    ]
  }
}
```

**Response (No Data):**
```json
{
  "ok": true,
  "data": {
    "property": "Housr Q City",
    "site": "housr",
    "trend": []
  }
}
```

**Response (Missing Parameters):**
```json
{
  "ok": false,
  "error": "property and site are required"
}
```

**Use:** Dashboard trend charts, price movement analysis

**Trend Calculations:**
- `avg_price` - Average of all final prices for that date
- `min_price` - Minimum final price that day
- `max_price` - Maximum final price that day
- `available_count` - Number of captures with available prices
- `sold_out_count` - Number of captures marked as sold out
- `total_captures` - Total captures for that date (available + sold out)

---

### 5. Chrome Extension Capture (Existing - Preserved)

**Request:**
```
POST {BASE_URL}/
Content-Type: application/json

{
  "token": "YOUR_TOKEN",
  "site": "housr",
  "property": "Housr Q City",
  "city": "Hyderabad",
  "checkin": "2026-12-20",
  "checkout": "2026-12-22",
  "plan": "Standard Room",
  "listed": 3500,
  "property_discount": 500,
  "after_discount": 3000,
  "coupon_name": "WELCOME15",
  "coupon_amount": 450,
  "taxes": 540,
  "final": 3090,
  "computed_total": 3090,
  "mismatch": "NO",
  "sold_out": "NO",
  "logged_in": "yes"
}
```

**Response (Success):**
```json
{
  "ok": true,
  "action": "added"
}
```

**Response (Updated):**
```json
{
  "ok": true,
  "action": "updated"
}
```

**Response (Auth Failure):**
```json
{
  "ok": false,
  "error": "bad token"
}
```

**Response (Missing Fields):**
```json
{
  "ok": false,
  "error": "missing fields"
}
```

**Use:** Chrome extension price captures (unchanged from original)

**Important Notes:**
- Logic preserved exactly from original
- TOKEN required in request body
- Side effect: Property auto-added to Property_Master if new

---

## Error Responses

### Standard Error Format
```json
{
  "ok": false,
  "error": "Error message",
  "code": HTTP_STATUS_CODE
}
```

### Common Errors

| Error | Code | Cause | Solution |
|-------|------|-------|----------|
| "Invalid or missing token" | 401 | TOKEN not provided or wrong | Check token value, see TOKEN configuration |
| "Unknown action" | 400 | Invalid action parameter | Use: properties, pricing, trends |
| "property and site are required" | 400 | Missing required params for trends | Provide both property and site |
| "No data" | 400 | POST request with no body | Check request format |
| "missing fields" | 400 | Extension payload incomplete | Check required fields in payload |

---

## Authentication

### TOKEN Configuration

**Step 1: Set TOKEN in Apps Script**
```
Google Apps Script Editor
  → Project Settings
  → Script Properties
  → Add: KEY="TOKEN", VALUE="your-secret-token"
```

**Step 2: Use TOKEN in Requests**

For GET requests:
```
?token=your-secret-token
```

For POST requests (extension):
```json
{
  "token": "your-secret-token",
  ...
}
```

### TOKEN Security

✅ **Do:**
- Keep TOKEN private
- Use strong random token (20+ characters)
- Rotate TOKEN periodically
- Store securely in Apps Script Properties

❌ **Don't:**
- Expose TOKEN in React code
- Commit TOKEN to Git
- Send TOKEN in URLs to external services
- Share TOKEN widely

---

## URL Encoding

URLs with special characters must be properly encoded:

**Example: Property Name with Spaces**
```
Property: "Housr Q City"
Encoded: "Housr%20Q%20City"

Full URL:
?action=pricing&token=TOKEN&property=Housr%20Q%20City
```

**JavaScript Encoding:**
```javascript
const encoded = encodeURIComponent("Housr Q City");
// Results in: Housr%20Q%20City
```

---

## Usage Examples

### React Dashboard Example

```javascript
// Fetch all properties
const response = await fetch(
  `{BASE_URL}/?action=properties&token=${TOKEN}`
);
const json = await response.json();
if (!json.ok) {
  console.error("Error:", json.error);
  return;
}
const properties = json.data;

// Fetch pricing for specific property
const pricingUrl = new URL(`{BASE_URL}/`);
pricingUrl.searchParams.append("action", "pricing");
pricingUrl.searchParams.append("token", TOKEN);
pricingUrl.searchParams.append("property", "Housr Q City");
pricingUrl.searchParams.append("site", "housr");
const pricingResponse = await fetch(pricingUrl.toString());
const pricingJson = await pricingResponse.json();
const records = pricingJson.data;

// Fetch trends
const trendsResponse = await fetch(
  `{BASE_URL}/?action=trends&token=${TOKEN}&property=Housr%20Q%20City&site=housr`
);
const trendsJson = await trendsResponse.json();
const trend = trendsJson.data.trend;
```

---

## Rate Limiting

Currently: **No rate limiting** (Phase 3 enhancement)

Apps Script has built-in quota limits:
- 20,000 function calls per day
- If exceeded: Requests will fail with 429 error

Recommendations:
- Cache data when possible
- Implement client-side caching (5-10 minute TTL)
- Avoid unnecessary requests

---

## Pagination

Currently: **No pagination** (use `limit` parameter)

For large datasets:
```
?action=pricing&token=TOKEN&limit=100
// Returns up to 100 records

?action=pricing&token=TOKEN&limit=1000&property=Housr%20Q%20City
// Returns up to 1000 records for specific property
```

Default: 1000 records max

---

## Data Types

| Field | Type | Example | Notes |
|-------|------|---------|-------|
| property_id | string | "uuid-1" | Generated UUID |
| property_name | string | "Housr Q City" | Case-sensitive |
| city | string | "Hyderabad" | Exact match required |
| is_active | boolean | true | "true" or "false" |
| date | string | "2026-12-20" | ISO format YYYY-MM-DD |
| price | number or null | 3090 or null | Never 0 for missing |
| status | string | "YES" or "NO" | Sold out status |
| timestamp | string | "2026-12-03 10:30:00" | ISO or local format |

---

## Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Use data from response |
| 400 | Bad request | Check parameters |
| 401 | Unauthorized | Verify TOKEN |
| 500 | Server error | Check Apps Script logs |

---

## Deployment Checklist

Before using these endpoints:

- [ ] Code.gs deployed to Google Apps Script
- [ ] Deployment URL noted
- [ ] TOKEN configured in Script Properties
- [ ] Health check test passes
- [ ] All 6 tests pass
- [ ] Ready for integration

---

**Next:** Follow PHASE_2A_DEPLOYMENT_GUIDE.md to deploy and test these endpoints

