export interface Listing {
  id: number;
  title: string;
  purpose: 'ijara' | 'sotish';
  type?: string;
  property_type?: string;
  price?: string | number;
  price_display?: string;
  currency?: string;
  rooms?: number;
  area?: number;
  district?: string;
  province?: string;
  image_url?: string;
  description?: string;
  views?: number;
  owner_name?: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface UserProfile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  city?: string;
  bio?: string;
  phone?: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}
