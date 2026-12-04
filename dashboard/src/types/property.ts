export interface Property {
  id: string;
  name: string;
  city: string;
  housrUrl?: string;
  mmtUrl?: string;
  goibiboUrl?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyFormData {
  name: string;
  city: string;
  housrUrl?: string;
  mmtUrl?: string;
  goibiboUrl?: string;
}
