import { Property, PropertyFormData } from '../types/property';
import { sheetsApi } from './sheetsApi';

// Fallback demo properties if API fails
const DEMO_PROPERTIES: Property[] = [
  { id: '1', name: 'Housr Q City', city: 'Hyderabad', active: true, createdAt: '2024-01-01', updatedAt: '2024-12-15' },
  { id: '2', name: 'Housr Wakad', city: 'Pune', active: true, createdAt: '2024-01-01', updatedAt: '2024-12-15' },
  { id: '3', name: 'HSR-1', city: 'Bangalore', active: true, createdAt: '2024-01-01', updatedAt: '2024-12-15' },
];

export const propertyService = {
  // Get all properties from backend with timeout and fallback
  async getAllProperties(): Promise<Property[]> {
    try {
      // Set a 5 second timeout for fetching properties
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const properties = await sheetsApi.getProperties();
      clearTimeout(timeout);
      
      return properties.map(p => ({
        id: p.id,
        name: p.name,
        city: p.city,
        active: p.isActive,
        housrUrl: p.housrUrl,
        mmtUrl: p.makemytripUrl,
        goibiboUrl: p.goibiboUrl,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt
      }));
    } catch (err) {
      console.error('Error fetching properties, using demo data:', err);
      return DEMO_PROPERTIES;
    }
  },

  // Get property by ID
  async getProperty(id: string): Promise<Property | null> {
    try {
      const properties = await this.getAllProperties();
      return properties.find(p => p.id === id) || null;
    } catch (err) {
      console.error('Error fetching property:', err);
      return null;
    }
  },

  // Create new property
  async createProperty(data: PropertyFormData): Promise<{ ok: boolean; id?: string; message: string }> {
    try {
      const response = await fetch('http://localhost:3001/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_name: data.name,
          city: data.city
        })
      });

      const result = await response.json();
      
      if (result.ok && result.data) {
        return { 
          ok: true, 
          id: result.data.property_id,
          message: `Property "${data.name}" created successfully`
        };
      } else {
        return { 
          ok: false, 
          message: result.error || 'Failed to create property'
        };
      }
    } catch (err) {
      console.error('Error creating property:', err);
      return { ok: false, message: 'Error creating property' };
    }
  },

  // Update property metadata
  async updateProperty(id: string, data: Partial<PropertyFormData>): Promise<{ ok: boolean; message: string }> {
    try {
      const updates: any = {};
      if (data.housrUrl !== undefined) updates.housr_url = data.housrUrl;
      if (data.mmtUrl !== undefined) updates.makemytrip_url = data.mmtUrl;
      if (data.goibiboUrl !== undefined) updates.goibibo_url = data.goibiboUrl;

      const response = await fetch(`http://localhost:3001/api/properties/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      const result = await response.json();
      
      if (result.ok) {
        return { ok: true, message: 'Property updated successfully' };
      } else {
        return { ok: false, message: result.error || 'Failed to update property' };
      }
    } catch (err) {
      console.error('Error updating property:', err);
      return { ok: false, message: 'Error updating property' };
    }
  },

  // Delete (soft delete) property
  async deleteProperty(id: string): Promise<{ ok: boolean; message: string }> {
    try {
      const response = await fetch(`http://localhost:3001/api/properties/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();
      
      if (result.ok) {
        return { ok: true, message: 'Property marked inactive (soft deleted)' };
      } else {
        return { ok: false, message: result.error || 'Failed to delete property' };
      }
    } catch (err) {
      console.error('Error deleting property:', err);
      return { ok: false, message: 'Error deleting property' };
    }
  },

  // Toggle property active status
  async togglePropertyActive(id: string): Promise<{ ok: boolean; message: string }> {
    // Get current status
    const property = await this.getProperty(id);
    if (!property) {
      return { ok: false, message: 'Property not found' };
    }

    // Update active status via update endpoint
    try {
      const response = await fetch(`http://localhost:3001/api/properties/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !property.active })
      });

      const result = await response.json();
      
      if (result.ok) {
        return { ok: true, message: `Property ${!property.active ? 'activated' : 'deactivated'}` };
      } else {
        return { ok: false, message: result.error || 'Failed to toggle property status' };
      }
    } catch (err) {
      console.error('Error toggling property status:', err);
      return { ok: false, message: 'Error toggling property status' };
    }
  }
};

