import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../lib/language-context';
import { useAuth } from '../../lib/auth-context';
import {
  OfferPackage,
  getOfferings,
  grantDevProAccess,
  purchasePackage,
  restorePurchases,
} from '../../lib/purchases';
import { Colors } from '../../constants/colors';

const FEATURES = [
  { icon: 'videocam' as const, text: 'Unlimited Arabic video imports' },
  { icon: 'bulb' as const, text: 'AI-powered word analysis' },
  { icon: 'albums' as const, text: 'Unlimited flashcard creation' },
  { icon: 'refresh' as const, text: 'Spaced repetition review' },
  { icon: 'globe' as const, text: 'Support for 22 languages' },
  { icon: 'shield-checkmark' as const, text: 'Priority support' },
];

export default function PaywallScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [packages, setPackages] = useState<OfferPackage[]>([]);
  const [selected, setSelected] = useState<OfferPackage | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    getOfferings().then((pkgs) => {
      setPackages(pkgs);
      const yearly = pkgs.find((p) => p.packageType === 'ANNUAL');
      setSelected(yearly || pkgs[0] || null);
    });
  }, []);

  const afterUnlock = () => {
    router.replace(user ? '/(tabs)' : '/(auth)/login');
  };

  const handlePurchase = async () => {
    if (!selected) return;
    setPurchasing(true);
    try {
      const success = await purchasePackage(selected);
      if (success) afterUnlock();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t.purchaseFailed;
      Alert.alert(t.purchaseFailed, message);
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const success = await restorePurchases();
      if (success) afterUnlock();
      else Alert.alert(t.noPurchasesFound);
    } catch {
      Alert.alert(t.restoreFailed);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>{t.unlockTitle}</Text>
      <Text style={styles.subtitle}>{t.unlockSubtitle}</Text>

      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.text} style={styles.featureRow}>
            <Ionicons name={f.icon} size={20} color={Colors.emerald[500]} />
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.packages}>
        {packages.map((pkg) => {
          const isSelected = selected?.identifier === pkg.identifier;
          const isYearly = pkg.packageType === 'ANNUAL';
          return (
            <Pressable
              key={pkg.identifier}
              onPress={() => setSelected(pkg)}
              style={[styles.pkg, isSelected && styles.pkgOn]}
            >
              {isYearly ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{t.saveBadge}</Text>
                </View>
              ) : null}
              <View>
                <Text style={[styles.pkgTitle, isSelected && { color: Colors.emerald[700] }]}>
                  {isYearly ? t.yearly : t.monthly}
                </Text>
                <Text style={styles.pkgPrice}>
                  {pkg.product.priceString}/{isYearly ? 'year' : 'month'}
                </Text>
              </View>
              <View style={[styles.radio, isSelected && styles.radioOn]} />
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={handlePurchase}
        disabled={purchasing || !selected}
        style={[styles.cta, (purchasing || !selected) && { opacity: 0.6 }]}
      >
        {purchasing ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.ctaText}>{t.startTrial}</Text>
        )}
      </Pressable>

      <Pressable onPress={handleRestore} disabled={restoring}>
        <Text style={styles.restore}>{restoring ? t.restoring : t.restorePurchases}</Text>
      </Pressable>

      {__DEV__ ? (
        <Pressable
          onPress={async () => {
            await grantDevProAccess();
            afterUnlock();
          }}
        >
          <Text style={styles.dev}>Continue with development access</Text>
        </Pressable>
      ) : null}

      <Text style={styles.legal}>{t.legalText}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'white' },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.slate[900], textAlign: 'center' },
  subtitle: { fontSize: 16, color: Colors.slate[500], textAlign: 'center', marginTop: 8, marginBottom: 24 },
  features: { marginBottom: 24 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  featureText: { fontSize: 16, color: Colors.slate[700] },
  packages: { gap: 12, marginBottom: 20 },
  pkg: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.slate[200],
  },
  pkgOn: { borderColor: Colors.emerald[600], backgroundColor: Colors.emerald[50] },
  badge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: Colors.red[500],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeText: { color: 'white', fontSize: 10, fontWeight: '800' },
  pkgTitle: { fontSize: 16, fontWeight: '700', color: Colors.slate[700] },
  pkgPrice: { fontSize: 14, color: Colors.slate[500], marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.slate[300] },
  radioOn: { borderColor: Colors.emerald[600], backgroundColor: Colors.emerald[600] },
  cta: {
    backgroundColor: Colors.emerald[600],
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  ctaText: { color: 'white', fontSize: 18, fontWeight: '700' },
  restore: { textAlign: 'center', color: Colors.emerald[600], fontSize: 14, marginBottom: 12 },
  dev: { textAlign: 'center', color: Colors.slate[400], fontSize: 12, marginBottom: 12 },
  legal: { textAlign: 'center', color: Colors.slate[400], fontSize: 12 },
});
