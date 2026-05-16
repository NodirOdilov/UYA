import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  (extra.apiBaseUrl as string) ||
  'http://127.0.0.1:8000';

export const API_PREFIX =
  process.env.EXPO_PUBLIC_API_PREFIX || (extra.apiPrefix as string) || '/api/v1';

export const API_ROOT = `${API_BASE_URL.replace(/\/$/, '')}${API_PREFIX}`;

export const TOKEN_KEY = 'uya_access_token';
export const REFRESH_KEY = 'uya_refresh_token';
