/**
 * Housr Pricing Dashboard - Google Sheets API Service (Phase 2B)
 * 
 * This service communicates ONLY with the backend proxy server.
 * The backend stores and uses the Apps Script TOKEN.
 * The frontend NEVER touches the TOKEN or Apps Script directly.
 */

import { PricingRecord, PropertyPricing } from '../types/pricing';
import { Property } from '../types/property';

// Backend API URL (backend stores the Apps Script TOKEN securely)
const API_BASE = 'http://localhost:3001/api';

function normalizeSoldOut(value: unknown): PricingRecord['soldOut'] {
  const status = String(value ?? '').trim().toUpperCase();
  if (status === 'YES') return 'YES';
  if (status === 'NO') return 'NO';
  return 'UNKNOWN';
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

class APIError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'APIError';
  }
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new APIError(
      error.error || `API error: ${response.statusText}`,
      response.status
    );
  }
  return response.json();
}

// ============================================================================
// PRICING RECORDS
// ============================================================================

/**
 * Fetch all pricing records from Real Google Sheets (via backend proxy)
 * 
 * @returns Array of pricing records
 */
async function getPricingRecords(filters?: {
  property?: string;
  city?: string;
  site?: 'housr' | 'makemytrip' | 'goibibo';
  fromDate?: string;
  toDate?: string;
}): Promise<PricingRecord[]> {
  try {
    // Build query parameters
    const params = new URLSearchParams();
    if (filters?.property) params.append('property', filters.property);
    if (filters?.city) params.append('city', filters.city);
    if (filters?.site) params.append('site', filters.site);
    if (filters?.fromDate) params.append('fromDate', filters.fromDate);
    if (filters?.toDate) params.append('toDate', filters.toDate);

    const url = `${API_BASE}/pricing${params.toString() ? `?${params}` : ''}`;
    const response = await fetch(url);
    const data = await handleResponse(response);

    // Transform from snake_case (Apps Script) to camelCase (React)
    return data.map((record: any) => ({
      capturedAt: record.captured_at,
      checkin: record.checkin,
      checkout: record.checkout,
      property: record.property,
      city: record.city,
      site: record.site,
      plan: record.plan,
      listed: record.listed,
      propertyDiscount: record.property_discount,
      afterDiscount: record.after_discount,
      couponName: record.coupon_name,
      couponAmount: record.coupon_amount,
      taxes: record.taxes,
      final: record.final,
      computedTotal: record.computed_total,
      mismatch: record.mismatch,
      soldOut: normalizeSoldOut(record.sold_out),
      loggedIn: record.logged_in
    } as PricingRecord));
  } catch (err) {
    console.error('Error fetching pricing records:', err);
    throw err;
  }
}

// ============================================================================
// PROPERTIES
// ============================================================================

/**
 * Fetch all properties from Property_Master sheet
 * 
 * @returns Array of properties with metadata
 */
async function getProperties(): Promise<Property[]> {
  try {
    const url = `${API_BASE}/properties`;
    const response = await fetch(url);
    const data = await handleResponse(response);

    // Transform from Apps Script format to React format
    return data.map((prop: any) => ({
      id: prop.property_id,
      name: prop.property_name,
      city: prop.city,
      isActive: prop.is_active,
      housrUrl: prop.housr_url,
      makemytripUrl: prop.makemytrip_url,
      goibiboUrl: prop.goibibo_url,
      housrPropertyId: prop.housr_property_id,
      makemytripId: prop.makemytrip_id,
      goibiboId: prop.goibibo_id,
      createdAt: prop.created_at,
      updatedAt: prop.updated_at,
      notes: prop.notes
    } as Property));
  } catch (err) {
    console.error('Error fetching properties:', err);
    throw err;
  }
}

/**
 * Get latest pricing snapshot for each property
 * This aggregates the latest prices by property and date
 * 
 * @returns Array of property pricing snapshots
 */
async function getLatestPropertyPricing(): Promise<PropertyPricing[]> {
  try {
    // Fetch all pricing records
    const records = await getPricingRecords();
    
    // Group by: property + checkin date + city
    const grouped = new Map<string, PricingRecord[]>();
    
    records.forEach(record => {
      const key = `${record.property}|${record.checkin}|${record.city}`;
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(record);
    });

    // Transform grouped data to PropertyPricing format
    const result: PropertyPricing[] = [];
    
    grouped.forEach((records, key) => {
      const [property, checkin, city] = key.split('|');
      
      const pricing: PropertyPricing = {
        property,
        city,
        checkin,
        checkout: records[0].checkout || '',
        updated: new Date().toISOString(),
        housr: undefined,
        makemytrip: undefined,
        goibibo: undefined
      };

      // Find latest record for each OTA
      const byOta = new Map<string, PricingRecord>();
      records.forEach(r => {
        if (!byOta.has(r.site) || r.capturedAt > byOta.get(r.site)!.capturedAt) {
          byOta.set(r.site, r);
        }
      });

      // Transform OTA records
      byOta.forEach((record, site) => {
        const otaPrice = {
          listed: record.listed,
          afterDiscount: record.afterDiscount,
          couponAmount: record.couponAmount,
          taxes: record.taxes,
          final: record.final,
          status: record.soldOut === 'YES'
            ? 'sold_out' as const
            : record.soldOut === 'NO'
              ? 'available' as const
              : 'unknown' as const
        };

        if (site === 'housr') pricing.housr = otaPrice;
        else if (site === 'makemytrip') pricing.makemytrip = otaPrice;
        else if (site === 'goibibo') pricing.goibibo = otaPrice;
      });

      result.push(pricing);
    });

    return result;
  } catch (err) {
    console.error('Error fetching latest property pricing:', err);
    throw err;
  }
}

/**
 * Get pricing trends for a specific property and OTA
 * 
 * @param property Property name
 * @param site OTA site (housr, makemytrip, goibibo)
 * @returns Trend data with daily aggregates
 */
async function getPricingTrends(property: string, site: 'housr' | 'makemytrip' | 'goibibo') {
  try {
    const params = new URLSearchParams({
      property,
      site
    });

    const url = `${API_BASE}/trends?${params}`;
    const response = await fetch(url);
    const data = await handleResponse(response);

    return data;
  } catch (err) {
    console.error('Error fetching pricing trends:', err);
    throw err;
  }
}

// ============================================================================
// PROPERTY MANAGEMENT (Phase 2C Placeholders)
// ============================================================================

/**
 * Add a new property (Phase 2C)
 */
async function addProperty(_property: Property): Promise<{ ok: boolean; message: string }> {
  // Phase 2C feature - placeholder
  return {
    ok: false,
    message: 'Property creation will be available in Phase 2C'
  };
}

/**
 * Update property metadata (Phase 2C)
 */
async function updateProperty(_id: string, _updates: Partial<Property>): Promise<{ ok: boolean; message: string }> {
  // Phase 2C feature - placeholder
  return {
    ok: false,
    message: 'Property updates will be available in Phase 2C'
  };
}

/**
 * Delete a property (Phase 2C)
 */
async function deleteProperty(_id: string): Promise<{ ok: boolean; message: string }> {
  // Phase 2C feature - placeholder
  return {
    ok: false,
    message: 'Property deletion will be available in Phase 2C'
  };
}

// ============================================================================
// EXPORT API
// ============================================================================

export const sheetsApi = {
  getPricingRecords,
  getProperties,
  getLatestPropertyPricing,
  getPricingTrends,
  addProperty,
  updateProperty,
  deleteProperty,
  // Export error class for handling
  APIError
};

export type { APIError };
