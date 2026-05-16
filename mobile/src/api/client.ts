import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ROOT, REFRESH_KEY, TOKEN_KEY } from '../constants/config';
import type { AuthTokens, Listing, Paginated, UserProfile } from './types';

async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setTokens(access: string, refresh?: string) {
  await AsyncStorage.setItem(TOKEN_KEY, access);
  if (refresh) await AsyncStorage.setItem(REFRESH_KEY, refresh);
}

export async function clearTokens() {
  await AsyncStorage.multiRemove([TOKEN_KEY, REFRESH_KEY]);
}

async function request<T>(
  method: string,
  path: string,
  options?: { body?: unknown; params?: Record<string, string | number>; auth?: boolean }
): Promise<T> {
  const auth = options?.auth !== false;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options?.body) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let url = `${API_ROOT}${path.startsWith('/') ? path : `/${path}`}`;
  if (options?.params) {
    const q = new URLSearchParams();
    Object.entries(options.params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') q.set(k, String(v));
    });
    const qs = q.toString();
    if (qs) url += `?${qs}`;
  }
  const res = await fetch(url, {
    method,
    headers,
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 204) return null as T;
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || `API ${res.status}`);
  }
  return data as T;
}

export const api = {
  health: () => request<{ status: string; version: string }>('GET', '/health/', { auth: false }),
  stats: () => request<{ active_listings: number }>('GET', '/stats/', { auth: false }),
  login: async (email: string, password: string) => {
    const data = await request<AuthTokens>('POST', '/auth/login/', {
      body: { email, password },
      auth: false,
    });
    await setTokens(data.access, data.refresh);
    return data;
  },
  profile: () => request<UserProfile>('GET', '/auth/profile/'),
  featured: (limit = 8) =>
    request<Listing[]>('GET', '/listings/featured/', { params: { limit }, auth: false }),
  listings: (params?: Record<string, string | number>) =>
    request<Paginated<Listing>>('GET', '/listings/', { params, auth: false }),
  listing: (id: number) => request<Listing>('GET', `/listings/${id}/`, { auth: false }),
  favorites: () => request<Paginated<{ listing: Listing }>>('GET', '/favorites/', { params: { page_size: 50 } }),
  toggleFavorite: (listingId: number) =>
    request<{ favorited?: boolean }>('POST', '/favorites/toggle/', {
      body: { listing_id: listingId },
    }),
  register: (payload: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) =>
    request<AuthTokens>('POST', '/auth/register/', { body: payload, auth: false }).then(async (data) => {
      await setTokens(data.access, data.refresh);
      return data;
    }),
  dashboard: () =>
    request<Record<string, unknown>>('GET', '/analytics/dashboard/', { auth: false }),
  notifications: () =>
    request<Paginated<{ id: number; title: string; body: string; is_read: boolean }>>(
      'GET',
      '/notifications/',
      { params: { page_size: 30 } }
    ),
  readAllNotifications: () => request<void>('POST', '/notifications/read_all/'),
  conversations: () =>
    request<Paginated<{ id: number; listing: Listing; updated_at: string }>>(
      'GET',
      '/messages/',
      { params: { page_size: 30 } }
    ),
  myListings: () =>
    request<Paginated<Listing>>('GET', '/listings/mine/', { params: { page_size: 50 } }),
  paymentPlans: () =>
    request<Paginated<{ id: number; code: string; name: string; price_uzs: number }>>(
      'GET',
      '/payments/plans/',
      { auth: false }
    ),
  savedSearches: () =>
    request<Paginated<{ id: number; name: string; filters: Record<string, string> }>>(
      'GET',
      '/subscriptions/saved-searches/'
    ),
  createReport: (listingId: number, reason: string, description?: string) =>
    request('POST', '/reports/', {
      body: { listing: listingId, reason, description: description || '' },
    }),
};
