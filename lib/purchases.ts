import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { DEV_PRO_KEY, REVENUECAT_API_KEY, hasRevenueCatConfig } from './config';

type PackageType = 'ANNUAL' | 'MONTHLY' | 'WEEKLY' | 'LIFETIME' | 'CUSTOM' | 'UNKNOWN';

export interface OfferPackage {
  identifier: string;
  packageType: PackageType;
  product: {
    priceString: string;
    identifier?: string;
  };
  raw?: unknown;
}

const MOCK_PACKAGES: OfferPackage[] = [
  {
    identifier: 'captubeai_pro_yearly',
    packageType: 'ANNUAL',
    product: { priceString: '$49.99', identifier: 'captubeai_pro_yearly' },
  },
  {
    identifier: 'captubeai_pro_monthly',
    packageType: 'MONTHLY',
    product: { priceString: '$4.99', identifier: 'captubeai_pro_monthly' },
  },
];

let isConfigured = false;

function canUseNativePurchases() {
  return (
    hasRevenueCatConfig &&
    Platform.OS !== 'web' &&
    Boolean(REVENUECAT_API_KEY)
  );
}

async function loadPurchases() {
  if (!canUseNativePurchases()) return null;
  try {
    const mod = await import('react-native-purchases');
    return mod.default;
  } catch {
    return null;
  }
}

export async function initPurchases(userId?: string) {
  if (isConfigured) return;
  const Purchases = await loadPurchases();
  if (!Purchases) {
    isConfigured = true;
    return;
  }

  Purchases.configure({ apiKey: REVENUECAT_API_KEY });
  if (userId) {
    await Purchases.logIn(userId);
  }
  isConfigured = true;
}

export async function checkProAccess(): Promise<boolean> {
  if (__DEV__) {
    const devPro = await AsyncStorage.getItem(DEV_PRO_KEY);
    if (devPro === 'true') return true;
  }

  const Purchases = await loadPurchases();
  if (!Purchases) {
    return false;
  }

  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo.entitlements.active.pro !== undefined;
  } catch {
    return false;
  }
}

export async function getOfferings(): Promise<OfferPackage[]> {
  const Purchases = await loadPurchases();
  if (!Purchases) return MOCK_PACKAGES;

  try {
    const offerings = await Purchases.getOfferings();
    const packages = offerings.current?.availablePackages ?? [];
    if (packages.length === 0) return MOCK_PACKAGES;
    return packages.map((pkg) => ({
      identifier: pkg.identifier,
      packageType: pkg.packageType as PackageType,
      product: { priceString: pkg.product.priceString, identifier: pkg.product.identifier },
      raw: pkg,
    }));
  } catch {
    return MOCK_PACKAGES;
  }
}

export async function purchasePackage(pkg: OfferPackage): Promise<boolean> {
  const Purchases = await loadPurchases();
  if (!Purchases || !pkg.raw) {
    if (__DEV__) {
      await AsyncStorage.setItem(DEV_PRO_KEY, 'true');
      return true;
    }
    return false;
  }

  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg.raw as never);
    return customerInfo.entitlements.active.pro !== undefined;
  } catch (error: unknown) {
    const cancelled = (error as { userCancelled?: boolean }).userCancelled;
    if (cancelled) return false;
    throw error;
  }
}

export async function restorePurchases(): Promise<boolean> {
  const Purchases = await loadPurchases();
  if (!Purchases) {
    if (__DEV__) {
      const devPro = await AsyncStorage.getItem(DEV_PRO_KEY);
      return devPro === 'true';
    }
    return false;
  }

  try {
    const customerInfo = await Purchases.restorePurchases();
    return customerInfo.entitlements.active.pro !== undefined;
  } catch {
    return false;
  }
}

export async function grantDevProAccess() {
  await AsyncStorage.setItem(DEV_PRO_KEY, 'true');
}
