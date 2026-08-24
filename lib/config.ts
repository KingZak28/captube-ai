/**
 * Runtime config. Prefer EXPO_PUBLIC_* env vars (see .env.example).
 * Placeholder fallbacks keep the app bootable before secrets are set.
 */

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  (__DEV__ ? 'http://localhost:3005' : 'https://YOUR_RAILWAY_URL.up.railway.app');

export const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://aarkotfmydacicngnapx.supabase.co';

export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

export const REVENUECAT_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || '';

export const hasSupabaseConfig = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const hasRevenueCatConfig = Boolean(
  REVENUECAT_API_KEY && !REVENUECAT_API_KEY.includes('YOUR_')
);

export const ONBOARDING_KEY = 'captube-onboarding-complete';
export const LANGUAGE_STORAGE_KEY = 'captube-target-language';
export const DEV_PRO_KEY = 'captube-dev-pro';
