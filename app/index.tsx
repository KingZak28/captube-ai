import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../lib/auth-context';
import { checkProAccess, initPurchases } from '../lib/purchases';
import { ONBOARDING_KEY } from '../lib/config';
import { Colors } from '../constants/colors';

export default function Index() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    const determine = async () => {
      const onboarded = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (!onboarded) {
        router.replace('/(onboarding)/language');
        return;
      }

      if (!user) {
        router.replace('/(auth)/login');
        return;
      }

      await initPurchases(user.id);
      const isPro = await checkProAccess();
      if (!isPro) {
        router.replace('/(onboarding)/paywall');
        return;
      }

      router.replace('/(tabs)');
    };

    determine().finally(() => setChecking(false));
  }, [authLoading, user, router]);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
      }}
    >
      {(authLoading || checking) && (
        <ActivityIndicator size="large" color={Colors.emerald[600]} />
      )}
    </View>
  );
}
