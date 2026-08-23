# CapTube AI - iOS App Implementation Plan

## Overview

CapTube AI is a React Native (Expo) iOS app for learning Arabic through YouTube video immersion. It connects to an existing Next.js backend deployed on Railway. The app has a **hard paywall** — users must subscribe before accessing any features.

## Architecture

```
iOS App (Expo/React Native)
    |
    | HTTPS calls to API_BASE_URL
    |
Next.js Backend (Railway)
    /api/cards/analyze      → OpenAI GPT-4o-mini
    /api/youtube/captions   → youtube-transcript
    /api/youtube/metadata   → YouTube oEmbed
    /api/videos/progress    → Supabase
    /api/stripe/*           → Stripe (web only)
    |
    | Direct client SDK
    |
Supabase (Auth + PostgreSQL + RLS)
RevenueCat (iOS In-App Purchases)
```

## Key Principle

The backend already exists at the `qalam` web repo. This iOS app is a **client only** — it calls the existing API routes and uses Supabase directly for auth and data queries. Do NOT duplicate backend logic.

---

## Project Setup

### Step 1: Initialize Expo Project

```bash
cd /Users/zakhassen/Documents/captube-ai
npx create-expo-app@latest . --template blank-typescript
```

### Step 2: Install Dependencies

```bash
# Navigation
npx expo install expo-router expo-linking expo-constants expo-status-bar

# Supabase auth
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage
npx expo install expo-secure-store expo-web-browser

# RevenueCat for IAP
npx expo install react-native-purchases

# UI and animation
npx expo install react-native-reanimated react-native-gesture-handler
npx expo install react-native-safe-area-context react-native-screens
npx expo install @expo/vector-icons

# YouTube player
npm install react-native-youtube-iframe react-native-webview

# Localization
npx expo install expo-localization
```

### Step 3: Configure app.json

```json
{
  "expo": {
    "name": "CapTube AI",
    "slug": "captube-ai",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "scheme": "captube-ai",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#059669"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.captubeai.app",
      "buildNumber": "1",
      "infoPlist": {
        "NSAppTransportSecurity": {
          "NSAllowsArbitraryLoads": false
        }
      }
    },
    "plugins": [
      "expo-router",
      "expo-secure-store",
      "expo-localization"
    ]
  }
}
```

### Step 4: Environment Config

Create `lib/config.ts`:

```typescript
// IMPORTANT: Replace with actual Railway URL after deployment
export const API_BASE_URL = __DEV__
  ? 'http://localhost:3005'
  : 'https://YOUR_RAILWAY_URL.up.railway.app';

export const SUPABASE_URL = 'https://aarkotfmydacicngnapx.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY'; // Get from Supabase dashboard

export const REVENUECAT_API_KEY = 'YOUR_REVENUECAT_IOS_KEY';
```

---

## File Structure

```
captube-ai/
├── app/
│   ├── _layout.tsx              # Root layout with providers
│   ├── index.tsx                # Entry: redirect to onboarding or tabs
│   ├── (onboarding)/
│   │   ├── _layout.tsx
│   │   ├── language.tsx         # Step 1: Choose your language
│   │   ├── features.tsx         # Step 2: Feature showcase (3 pages)
│   │   └── paywall.tsx          # Step 3: Hard paywall
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab navigation
│   │   ├── index.tsx            # Dashboard/Home
│   │   ├── import.tsx           # Import videos
│   │   ├── review.tsx           # Card review
│   │   ├── videos.tsx           # Video library
│   │   └── profile.tsx          # Profile & settings
│   └── watch/
│       └── [videoId].tsx        # Video player (stack)
├── components/
│   ├── SwipeReview.tsx          # Swipe card review
│   ├── WordPopup.tsx            # Word analysis modal
│   ├── CardOverview.tsx         # Card grid overview
│   └── VideoCard.tsx            # Video list item
├── lib/
│   ├── config.ts                # API URLs, keys
│   ├── supabase.ts              # Supabase client (AsyncStorage)
│   ├── auth-context.tsx         # Auth provider
│   ├── language-context.tsx     # Language provider (from web, adapted)
│   ├── translations.ts          # COPY from web repo: lib/translations.ts
│   ├── srs.ts                   # COPY from web repo: lib/srs.ts (no changes)
│   ├── purchases.ts             # RevenueCat wrapper
│   ├── api.ts                   # API client (fetch wrapper)
│   └── types.ts                 # COPY from web repo: supabase/types.ts
├── hooks/
│   ├── useCardAnalysis.ts       # Word analysis hook
│   └── useSubscription.ts       # RevenueCat subscription hook
├── assets/
│   ├── icon.png                 # 1024x1024 app icon
│   ├── splash.png               # Splash screen
│   └── onboarding/              # Onboarding illustrations
└── constants/
    └── colors.ts                # Color palette matching web
```

---

## Color Palette (match web app)

Create `constants/colors.ts`:

```typescript
export const Colors = {
  emerald: {
    50: '#ecfdf5',
    100: '#d1fae5',
    200: '#a7f3d0',
    400: '#34d399',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
    800: '#065f46',
    900: '#064e3b',
  },
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
  // Status colors
  red: { 500: '#ef4444', 600: '#dc2626' },
  orange: { 500: '#f97316', 600: '#ea580c' },
  green: { 500: '#22c55e', 600: '#16a34a' },
  blue: { 500: '#3b82f6', 600: '#2563eb' },
  amber: { 500: '#f59e0b', 600: '#d97706' },
};
```

---

## Implementation Phases

### PHASE 1: Core Infrastructure

#### 1.1 Supabase Client

Create `lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config';
import { Database } from './types';

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

#### 1.2 Auth Context

Create `lib/auth-context.tsx`:

```typescript
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
```

#### 1.3 API Client

Create `lib/api.ts`:

```typescript
import { API_BASE_URL } from './config';
import { supabase } from './supabase';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }
  return headers;
}

export async function apiPost(path: string, body: object) {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  return response.json();
}

export async function apiGet(path: string) {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers,
  });
  return response.json();
}
```

#### 1.4 Language Context

Create `lib/language-context.tsx` — adapt from web version:

```typescript
import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTranslations, UITranslations } from './translations';

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
}

// SAME list as web repo — keep in sync
export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'so', name: 'Somali', nativeName: 'Af-Soomaali' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
  { code: 'th', name: 'Thai', nativeName: 'ภาษาไทย' },
];

const STORAGE_KEY = 'captube-target-language';

interface LanguageContextType {
  targetLanguage: string;
  setTargetLanguage: (lang: string) => void;
  languageName: string;
  nativeLanguageName: string;
  t: UITranslations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [targetLanguage, setTargetLanguageState] = useState('en');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) {
        setTargetLanguageState(saved);
      }
      setIsInitialized(true);
    });
  }, []);

  const setTargetLanguage = (lang: string) => {
    setTargetLanguageState(lang);
    AsyncStorage.setItem(STORAGE_KEY, lang);
  };

  const currentLanguage = SUPPORTED_LANGUAGES.find(l => l.code === targetLanguage);
  const t = useMemo(() => getTranslations(targetLanguage), [targetLanguage]);

  if (!isInitialized) return null;

  return (
    <LanguageContext.Provider value={{
      targetLanguage,
      setTargetLanguage,
      languageName: currentLanguage?.name || 'English',
      nativeLanguageName: currentLanguage?.nativeName || 'English',
      t,
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
```

#### 1.5 Copy Files from Web Repo (no changes needed)

Copy these files directly from `/Users/zakhassen/Documents/qalam/`:

| Source | Destination | Changes |
|--------|-------------|---------|
| `lib/translations.ts` | `lib/translations.ts` | None — copy as-is |
| `lib/srs.ts` | `lib/srs.ts` | None — copy as-is |
| `supabase/types.ts` | `lib/types.ts` | None — copy as-is |

---

### PHASE 2: RevenueCat & Hard Paywall

#### 2.1 RevenueCat Setup (Manual Steps)

1. Create account at https://app.revenuecat.com
2. Create a new project "CapTube AI"
3. In App Store Connect (requires Apple Developer Account):
   - Create app with bundle ID `com.captubeai.app`
   - Go to Subscriptions → create subscription group "CapTube AI Pro"
   - Add products:
     - `captubeai_pro_monthly` — $4.99/month
     - `captubeai_pro_yearly` — $49.99/year
4. In RevenueCat dashboard:
   - Connect App Store Connect
   - Create entitlement: `pro`
   - Create offering: `default` with both packages
   - Copy iOS API key for `REVENUECAT_API_KEY`

#### 2.2 Purchases Wrapper

Create `lib/purchases.ts`:

```typescript
import Purchases, { PurchasesPackage, CustomerInfo } from 'react-native-purchases';
import { REVENUECAT_API_KEY } from './config';

let isConfigured = false;

export async function initPurchases(userId?: string) {
  if (isConfigured) return;

  Purchases.configure({ apiKey: REVENUECAT_API_KEY });

  if (userId) {
    await Purchases.logIn(userId);
  }

  isConfigured = true;
}

export async function checkProAccess(): Promise<boolean> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo.entitlements.active['pro'] !== undefined;
  } catch {
    return false;
  }
}

export async function getOfferings(): Promise<PurchasesPackage[]> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current?.availablePackages ?? [];
  } catch {
    return [];
  }
}

export async function purchasePackage(pkg: PurchasesPackage): Promise<boolean> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return customerInfo.entitlements.active['pro'] !== undefined;
  } catch (error: any) {
    if (error.userCancelled) return false;
    throw error;
  }
}

export async function restorePurchases(): Promise<boolean> {
  try {
    const customerInfo = await Purchases.restorePurchases();
    return customerInfo.entitlements.active['pro'] !== undefined;
  } catch {
    return false;
  }
}
```

#### 2.3 Subscription Hook

Create `hooks/useSubscription.ts`:

```typescript
import { useState, useEffect, useCallback } from 'react';
import { checkProAccess, initPurchases } from '../lib/purchases';
import { useAuth } from '../lib/auth-context';

export function useSubscription() {
  const { user } = useAuth();
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setIsPro(false);
      setLoading(false);
      return;
    }

    try {
      await initPurchases(user.id);
      const pro = await checkProAccess();
      setIsPro(pro);
    } catch {
      setIsPro(false);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { isPro, loading, refresh };
}
```

#### 2.4 Paywall Screen

Create `app/(onboarding)/paywall.tsx`:

This is the **hard paywall**. Users cannot skip this screen. They must subscribe or restore purchases.

```typescript
import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { PurchasesPackage } from 'react-native-purchases';
import { getOfferings, purchasePackage, restorePurchases } from '../../lib/purchases';
import { useLanguage } from '../../lib/language-context';
import { Colors } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';

export default function PaywallScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<PurchasesPackage | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    loadOfferings();
  }, []);

  const loadOfferings = async () => {
    const pkgs = await getOfferings();
    setPackages(pkgs);
    // Default select yearly (best value)
    const yearly = pkgs.find(p => p.packageType === 'ANNUAL');
    setSelectedPkg(yearly || pkgs[0] || null);
  };

  const handlePurchase = async () => {
    if (!selectedPkg) return;
    setPurchasing(true);
    try {
      const success = await purchasePackage(selectedPkg);
      if (success) {
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      Alert.alert('Purchase Failed', error.message || 'Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const success = await restorePurchases();
      if (success) {
        router.replace('/(tabs)');
      } else {
        Alert.alert('No Purchases Found', 'No active subscriptions were found for your account.');
      }
    } catch {
      Alert.alert('Restore Failed', 'Please try again.');
    } finally {
      setRestoring(false);
    }
  };

  const features = [
    { icon: 'videocam', text: 'Unlimited Arabic video imports' },
    { icon: 'bulb', text: 'AI-powered word analysis' },
    { icon: 'albums', text: 'Unlimited flashcard creation' },
    { icon: 'refresh', text: 'Spaced repetition review' },
    { icon: 'globe', text: 'Support for 22 languages' },
    { icon: 'shield-checkmark', text: 'Priority support' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Unlock CapTube AI</Text>
        <Text style={styles.subtitle}>Master Arabic through video immersion</Text>
      </View>

      {/* Features */}
      <View style={styles.features}>
        {features.map((f, i) => (
          <View key={i} style={styles.featureRow}>
            <Ionicons name={f.icon as any} size={20} color={Colors.emerald[500]} />
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      {/* Package Selection */}
      <View style={styles.packages}>
        {packages.map((pkg) => {
          const isSelected = selectedPkg?.identifier === pkg.identifier;
          const isYearly = pkg.packageType === 'ANNUAL';
          return (
            <TouchableOpacity
              key={pkg.identifier}
              style={[styles.packageCard, isSelected && styles.packageCardSelected]}
              onPress={() => setSelectedPkg(pkg)}
            >
              {isYearly && (
                <View style={styles.saveBadge}>
                  <Text style={styles.saveBadgeText}>SAVE 16%</Text>
                </View>
              )}
              <View style={styles.packageInfo}>
                <Text style={[styles.packageTitle, isSelected && styles.packageTitleSelected]}>
                  {isYearly ? 'Yearly' : 'Monthly'}
                </Text>
                <Text style={[styles.packagePrice, isSelected && styles.packagePriceSelected]}>
                  {pkg.product.priceString}/{isYearly ? 'year' : 'month'}
                </Text>
              </View>
              <View style={[styles.radio, isSelected && styles.radioSelected]} />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Subscribe Button */}
      <TouchableOpacity
        style={[styles.subscribeButton, purchasing && styles.buttonDisabled]}
        onPress={handlePurchase}
        disabled={purchasing || !selectedPkg}
      >
        {purchasing ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.subscribeButtonText}>Start 7-Day Free Trial</Text>
        )}
      </TouchableOpacity>

      {/* Restore */}
      <TouchableOpacity onPress={handleRestore} disabled={restoring}>
        <Text style={styles.restoreText}>
          {restoring ? 'Restoring...' : 'Restore Purchases'}
        </Text>
      </TouchableOpacity>

      {/* Legal */}
      <Text style={styles.legalText}>
        Cancel anytime. Recurring billing after trial ends.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white', paddingHorizontal: 24, paddingTop: 60 },
  header: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.slate[900], marginBottom: 8 },
  subtitle: { fontSize: 16, color: Colors.slate[500], textAlign: 'center' },
  features: { marginBottom: 32 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  featureText: { fontSize: 16, color: Colors.slate[700], marginLeft: 12 },
  packages: { gap: 12, marginBottom: 24 },
  packageCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderRadius: 16, borderWidth: 2, borderColor: Colors.slate[200],
  },
  packageCardSelected: { borderColor: Colors.emerald[600], backgroundColor: Colors.emerald[50] },
  saveBadge: {
    position: 'absolute', top: -10, right: 16,
    backgroundColor: Colors.red[500], paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8,
  },
  saveBadgeText: { color: 'white', fontSize: 10, fontWeight: '700' },
  packageInfo: {},
  packageTitle: { fontSize: 16, fontWeight: '600', color: Colors.slate[700] },
  packageTitleSelected: { color: Colors.emerald[700] },
  packagePrice: { fontSize: 14, color: Colors.slate[500], marginTop: 2 },
  packagePriceSelected: { color: Colors.emerald[600] },
  radio: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: Colors.slate[300],
  },
  radioSelected: { borderColor: Colors.emerald[600], backgroundColor: Colors.emerald[600] },
  subscribeButton: {
    backgroundColor: Colors.emerald[600], paddingVertical: 18, borderRadius: 16,
    alignItems: 'center', marginBottom: 16,
  },
  buttonDisabled: { opacity: 0.6 },
  subscribeButtonText: { color: 'white', fontSize: 18, fontWeight: '700' },
  restoreText: { textAlign: 'center', color: Colors.emerald[600], fontSize: 14, marginBottom: 16 },
  legalText: { textAlign: 'center', color: Colors.slate[400], fontSize: 12 },
});
```

---

### PHASE 3: Onboarding Flow

#### 3.1 Language Selection Screen

`app/(onboarding)/language.tsx`

- Full-screen list of all 22 `SUPPORTED_LANGUAGES`
- Each row shows `nativeName` and `name`
- On select, call `setTargetLanguage(code)` and navigate to features
- Header: "What language do you speak?" (in English since they haven't chosen yet)
- Use `FlatList` for the language list
- Store selection in AsyncStorage
- Navigate to `/(onboarding)/features` on selection

#### 3.2 Feature Showcase

`app/(onboarding)/features.tsx`

- Horizontal `ScrollView` or `FlatList` with 3 pages (use `pagingEnabled`)
- Page indicators (dots) at bottom
- Each page shows:
  1. "Watch Arabic videos with smart subtitles" + illustration
  2. "Tap any word for instant AI analysis" + illustration
  3. "Master vocabulary with spaced repetition" + illustration
- All text should use translations from `useLanguage().t`
- "Continue" button on last page navigates to paywall
- Skip button navigates directly to paywall

#### 3.3 Root Entry Point

`app/index.tsx`:

```typescript
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../lib/auth-context';
import { checkProAccess, initPurchases } from '../lib/purchases';
import { View, ActivityIndicator } from 'react-native';

const ONBOARDING_KEY = 'captube-onboarding-complete';

export default function Index() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    const determine = async () => {
      // 1. Check if onboarding is complete
      const onboarded = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (!onboarded) {
        router.replace('/(onboarding)/language');
        return;
      }

      // 2. Check if user is logged in
      if (!user) {
        router.replace('/(auth)/login');
        return;
      }

      // 3. Check subscription
      await initPurchases(user.id);
      const isPro = await checkProAccess();
      if (!isPro) {
        router.replace('/(onboarding)/paywall');
        return;
      }

      // 4. All good — go to main app
      router.replace('/(tabs)');
    };

    determine().finally(() => setChecking(false));
  }, [authLoading, user]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' }}>
      <ActivityIndicator size="large" color="#059669" />
    </View>
  );
}
```

---

### PHASE 4: Auth Screens

#### 4.1 Login Screen

`app/(auth)/login.tsx`

- Email + password `TextInput` fields
- "Sign In" button → calls `signIn()` from auth context
- "Don't have an account? Sign Up" link → navigates to signup
- On success → check subscription → navigate to `/(tabs)` or paywall
- Error display below form
- Emerald gradient header matching web branding
- "Forgot password?" link → `supabase.auth.resetPasswordForEmail()`

#### 4.2 Signup Screen

`app/(auth)/signup.tsx`

- Email + password + confirm password fields
- "Create Account" button → calls `signUp()` from auth context
- "Already have an account? Sign In" link
- On success → auto-create free subscription in Supabase:
  ```typescript
  await supabase.from('subscriptions').insert({
    user_id: user.id,
    plan: 'free',
    status: 'active',
  } as any);
  ```
- Then navigate to paywall

---

### PHASE 5: Tab Screens

#### 5.1 Tab Layout

`app/(tabs)/_layout.tsx`:

```typescript
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.emerald[600],
        tabBarInactiveTintColor: Colors.slate[400],
        tabBarStyle: {
          borderTopColor: Colors.slate[200],
          backgroundColor: 'white',
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="import"
        options={{
          title: 'Import',
          tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          title: 'Review',
          tabBarIcon: ({ color, size }) => <Ionicons name="albums" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="videos"
        options={{
          title: 'Videos',
          tabBarIcon: ({ color, size }) => <Ionicons name="play-circle" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
```

#### 5.2 Dashboard (Home Tab)

`app/(tabs)/index.tsx`

Port from web: `app/app/page.tsx`

Key differences from web:
- Replace `div` → `View`, `p`/`h1` → `Text`, `Link` → `TouchableOpacity` + `router.push()`
- Replace Tailwind → `StyleSheet.create()`
- Replace `lucide-react` icons → `@expo/vector-icons` Ionicons
- Stats grid: use `flexDirection: 'row', flexWrap: 'wrap'`
- Supabase queries remain identical
- Use `useRouter()` from `expo-router`

#### 5.3 Import Tab

`app/(tabs)/import.tsx`

Port from web: `app/app/import/page.tsx`

- `TextInput` for YouTube URL (same validation)
- "Import" button
- API call: `apiPost('/api/youtube/captions', { url })` to get captions
- Then same Supabase insert logic for video + lines
- Demo URL button
- Usage limit check via Supabase query (same as web)

**IMPORTANT:** The caption extraction happens server-side via the API route. The mobile app does NOT need the `youtube-transcript` package — it calls the backend.

Actually, looking at the web code more carefully, the import page calls `extractCaptions()` and `fetchVideoMetadata()` directly from `lib/youtube-captions.ts` client-side. These functions use the `youtube-transcript` npm package which runs in Node.js. For the mobile app, you need to call the existing API routes instead:

```typescript
// Mobile: use API routes instead of direct library calls
const captionsResponse = await apiPost('/api/youtube/captions', { videoId });
const metadataResponse = await apiPost('/api/youtube/metadata', { videoId });
```

The API routes already exist and work.

#### 5.4 Video Library Tab

`app/(tabs)/videos.tsx`

Port from web: `app/app/videos/page.tsx`

- `FlatList` of videos with progress bars
- Filter chips (All, In Progress, Completed)
- Each video card shows: title, channel, progress percentage
- Tap → navigate to `router.push(`/watch/${video.id}`)`
- Delete button with confirmation `Alert.alert()`

#### 5.5 Review Tab

`app/(tabs)/review.tsx`

Port from web: `app/app/review/page.tsx` + `components/app/card-overview.tsx`

- Overview mode: grid of cards with due dates
- "Start Review" button → switches to swipe review mode
- Uses `SwipeReview` component (see below)

#### 5.6 Profile Tab

`app/(tabs)/profile.tsx`

Port from web: `app/app/profile/page.tsx`

Key differences:
- Subscription management: use RevenueCat instead of Stripe
  ```typescript
  import { useSubscription } from '../../hooks/useSubscription';
  // Show subscription status from RevenueCat
  // "Manage Subscription" → opens App Store subscription management
  import { Linking } from 'react-native';
  Linking.openURL('https://apps.apple.com/account/subscriptions');
  ```
- Usage stats: same Supabase queries
- Language selector: opens a modal/bottom sheet with language list
- Sign out button

---

### PHASE 6: Video Player

`app/watch/[videoId].tsx`

This is the most complex screen. Port from web: `app/app/watch/[videoId]/page.tsx`

#### YouTube Player

```typescript
import YoutubePlayer from 'react-native-youtube-iframe';

// In the component:
const [playing, setPlaying] = useState(false);
const [currentTime, setCurrentTime] = useState(0);
const playerRef = useRef<any>(null);

// Poll current time every 500ms when playing
useEffect(() => {
  if (!playing) return;
  const interval = setInterval(async () => {
    const time = await playerRef.current?.getCurrentTime();
    if (time !== undefined) {
      setCurrentTime(time * 1000); // Convert to ms
    }
  }, 500);
  return () => clearInterval(interval);
}, [playing]);

// Render:
<YoutubePlayer
  ref={playerRef}
  height={220}
  videoId={video.yt_id}
  play={playing}
  onChangeState={(state) => {
    if (state === 'playing') setPlaying(true);
    else if (state === 'paused' || state === 'ended') setPlaying(false);
  }}
/>
```

#### Subtitle Panel

- `FlatList` of subtitle lines below the player
- Current line highlighted (emerald border)
- Auto-scroll to current line using `flatListRef.current?.scrollToIndex()`
- Each line shows Arabic text (RTL) + English translation
- Tap on line → `playerRef.current?.seekTo(line.start_ms / 1000)`

#### Word Click → Analysis

- Each Arabic word is a separate `Text` component inside a `Pressable`
- On press → open `WordPopup` modal
- WordPopup calls the API: `apiPost('/api/cards/analyze', { targetToken, sentence, contextAbove, contextBelow, targetLanguage })`
- Display analysis results in a `Modal`
- "Save Card" button → same Supabase insert as web

#### Progress Saving

- Save progress every 10 seconds when playing (same as web)
- Call `apiPost('/api/videos/progress', { videoId, progressPercent, lastPositionMs })`

---

### PHASE 7: Swipe Review Component

Create `components/SwipeReview.tsx`

Port from web: `components/app/swipe-review.tsx`

Key differences:
- Use `react-native-gesture-handler`'s `PanGestureHandler` for real swipe gestures
- Or simpler: use button-based rating (Again/Hard/Good/Easy) like the web version
- The web version uses buttons, not actual swipes — so a direct port is fine
- Card flip animation: use `react-native-reanimated` for the show/hide answer transition
- SRS calculation: import from `lib/srs.ts` (copied from web, works as-is)

```typescript
// Rating buttons at bottom of card (same as web)
// On rate: calculate next review, update Supabase, move to next card
const handleRating = async (rating: number) => {
  const srsResult = calculateNextReview(currentCard.ease, currentCard.interval_days, rating);

  await (supabase.from('cards') as any)
    .update({
      ease: srsResult.ease,
      interval_days: srsResult.intervalDays,
      due_at: srsResult.dueDate.toISOString(),
    })
    .eq('id', currentCard.id);

  await supabase.from('reviews').insert({
    card_id: currentCard.id,
    rating: rating,
  } as any);

  // Move to next card or complete
};
```

---

### PHASE 8: Word Analysis Modal

Create `components/WordPopup.tsx`

Port from web: `components/app/word-popup.tsx`

- Use React Native `Modal` with `animationType="slide"`
- Same API call: `apiPost('/api/cards/analyze', { ... })`
- Same sections: Root, Lemma, Pronunciation, Pattern, Meaning, Grammar, Context
- "Save Card" button at bottom
- Close button (X) at top right
- Loading spinner while analysis is in progress

---

### PHASE 9: Root Layout & Providers

`app/_layout.tsx`:

```typescript
import { Stack } from 'expo-router';
import { AuthProvider } from '../lib/auth-context';
import { LanguageProvider } from '../lib/language-context';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="watch/[videoId]" options={{ presentation: 'card' }} />
        </Stack>
      </LanguageProvider>
    </AuthProvider>
  );
}
```

---

## RevenueCat Webhook → Supabase Sync

To keep the `subscriptions` table in sync with RevenueCat:

1. In RevenueCat dashboard → Integrations → Webhooks
2. Add webhook URL: `https://YOUR_RAILWAY_URL/api/revenuecat/webhook`
3. Create a new API route in the web repo:

Create `app/api/revenuecat/webhook/route.ts` in the **web repo** (qalam):

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Verify webhook (RevenueCat sends an authorization header)
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.REVENUECAT_WEBHOOK_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const event = body.event;
    const userId = body.app_user_id; // This is the Supabase user ID we passed to RevenueCat

    if (!userId) {
      return NextResponse.json({ error: 'No user ID' }, { status: 400 });
    }

    const supabase = createServerSupabaseClient();

    const activeEntitlements = event.entitlement_ids || [];
    const isPro = activeEntitlements.includes('pro');

    const expirationDate = event.expiration_at_ms
      ? new Date(event.expiration_at_ms).toISOString()
      : null;

    await (supabase.from('subscriptions') as any).upsert({
      user_id: userId,
      plan: isPro ? 'pro' : 'free',
      status: isPro ? 'active' : 'canceled',
      current_period_end: expirationDate,
    }, { onConflict: 'user_id' });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('RevenueCat webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
```

**Add this file to the web repo (qalam), not the mobile repo.** Then commit and push to deploy it on Railway.

---

## Implementation Order (for the implementing model)

Execute in this exact order:

1. **Project setup** — create Expo project, install deps, configure app.json
2. **Copy shared files** — translations.ts, srs.ts, types.ts from web repo
3. **Core infra** — config.ts, supabase.ts, auth-context.tsx, language-context.tsx, api.ts, colors.ts
4. **Root layout** — _layout.tsx with providers
5. **Onboarding: language selection** — language.tsx
6. **Onboarding: features showcase** — features.tsx (can use placeholder images)
7. **Auth screens** — login.tsx, signup.tsx
8. **RevenueCat setup** — purchases.ts, useSubscription.ts
9. **Paywall screen** — paywall.tsx (hard paywall)
10. **Entry point routing** — index.tsx (determines where to send user)
11. **Tab layout** — (tabs)/_layout.tsx
12. **Dashboard** — (tabs)/index.tsx
13. **Import** — (tabs)/import.tsx
14. **Video library** — (tabs)/videos.tsx
15. **Profile** — (tabs)/profile.tsx
16. **Video player** — watch/[videoId].tsx (most complex)
17. **Word analysis modal** — WordPopup.tsx
18. **Card review** — (tabs)/review.tsx + SwipeReview.tsx
19. **RevenueCat webhook** — add route to web repo (qalam)
20. **Testing on iOS simulator**
21. **App Store submission assets** — icons, screenshots, metadata

---

## Backend Changes Needed (in qalam web repo)

Before the mobile app can work, these changes are needed in the web repo:

### 1. Add CORS headers for mobile

In `next.config.mjs`, add CORS headers so the mobile app can call API routes:

```javascript
{
  source: '/api/:path*',
  headers: [
    { key: 'Access-Control-Allow-Origin', value: '*' },
    { key: 'Access-Control-Allow-Methods', value: 'GET, POST, OPTIONS' },
    { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
  ],
},
```

### 2. Add RevenueCat webhook route

As described above — `app/api/revenuecat/webhook/route.ts`

### 3. Add REVENUECAT_WEBHOOK_SECRET to Railway env vars

---

## App Store Submission Checklist

- [ ] Apple Developer Account ($99/year)
- [ ] App icon (1024x1024 PNG, no transparency)
- [ ] Screenshots: 6.7" (iPhone 14 Pro Max), 6.5" (iPhone 11 Pro Max), 5.5" (iPhone 8 Plus)
- [ ] App description (localized for key languages)
- [ ] Keywords
- [ ] Category: Education
- [ ] Privacy Policy URL: https://YOUR_DOMAIN/privacy
- [ ] Terms of Service URL: https://YOUR_DOMAIN/terms
- [ ] Age rating: 4+
- [ ] In-App Purchase descriptions for review
- [ ] Demo account for Apple review team
- [ ] Build uploaded via EAS Build: `eas build --platform ios`
- [ ] Submit via EAS Submit: `eas submit --platform ios`

---

## Environment Variables Summary

### Mobile App (lib/config.ts)
- `API_BASE_URL` — Railway URL
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_ANON_KEY` — Supabase anon key
- `REVENUECAT_API_KEY` — RevenueCat iOS API key

### Railway Backend (env vars)
- All existing vars from .env.local
- `REVENUECAT_WEBHOOK_SECRET` — for webhook verification

### RevenueCat Dashboard
- App Store Connect API key
- Webhook URL pointing to Railway
