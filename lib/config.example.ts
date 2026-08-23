// Copy this file to lib/config.ts and fill in real values.
// lib/config.ts is gitignored — never commit real keys.

export const API_BASE_URL = __DEV__
  ? 'http://localhost:3005'
  : 'https://YOUR_RAILWAY_URL.up.railway.app';

export const SUPABASE_URL = 'YOUR_SUPABASE_URL';
export const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY'; // Supabase dashboard → Project Settings → API

export const REVENUECAT_API_KEY = 'YOUR_REVENUECAT_IOS_KEY';
