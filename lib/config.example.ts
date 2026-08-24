// Copy values into a local .env (see .env.example). Do not commit secrets.

export const API_BASE_URL = __DEV__
  ? 'http://localhost:3005'
  : 'https://YOUR_RAILWAY_URL.up.railway.app';

export const SUPABASE_URL = 'https://aarkotfmydacicngnapx.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';

export const REVENUECAT_API_KEY = 'YOUR_REVENUECAT_IOS_KEY';
