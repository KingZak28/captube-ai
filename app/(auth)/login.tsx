import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../lib/auth-context';
import { useLanguage } from '../../lib/language-context';
import { checkProAccess, initPurchases } from '../../lib/purchases';
import { Colors } from '../../constants/colors';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, resetPassword } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      setError(t.errorGeneric);
      return;
    }
    setBusy(true);
    setError(null);
    const { error: nextError } = await signIn(email.trim(), password);
    if (nextError) {
      setError(nextError.message);
      setBusy(false);
      return;
    }
    const { data } = await (await import('../../lib/supabase')).supabase.auth.getUser();
    if (data.user) await initPurchases(data.user.id);
    const isPro = await checkProAccess();
    setBusy(false);
    router.replace(isPro ? '/(tabs)' : '/(onboarding)/paywall');
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setError(t.email);
      return;
    }
    const { error: nextError } = await resetPassword(email.trim());
    if (nextError) setError(nextError.message);
    else setInfo(t.resetEmailSent);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient colors={[Colors.emerald[700], Colors.emerald[500]]} style={styles.hero}>
        <SafeAreaView>
          <Text style={styles.brand}>CapTube AI</Text>
          <Text style={styles.heroSub}>Learn Arabic through video immersion</Text>
        </SafeAreaView>
      </LinearGradient>
      <View style={styles.form}>
        <Text style={styles.label}>{t.email}</Text>
        <TextInput
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          placeholder="you@email.com"
          placeholderTextColor={Colors.slate[400]}
        />
        <Text style={styles.label}>{t.password}</Text>
        <TextInput
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor={Colors.slate[400]}
        />
        <Pressable onPress={handleReset}>
          <Text style={styles.link}>{t.forgotPassword}</Text>
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {info ? <Text style={styles.info}>{info}</Text> : null}
        <Pressable onPress={handleSignIn} disabled={busy} style={styles.cta}>
          {busy ? <ActivityIndicator color="white" /> : <Text style={styles.ctaText}>{t.signIn}</Text>}
        </Pressable>
        <Pressable onPress={() => router.push('/(auth)/signup')}>
          <Text style={styles.switch}>{t.dontHaveAccount}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 24, paddingBottom: 36, paddingTop: 12 },
  brand: { color: 'white', fontSize: 32, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.85)', marginTop: 6, fontSize: 16 },
  form: { flex: 1, backgroundColor: 'white', marginTop: -16, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  label: { fontSize: 13, fontWeight: '700', color: Colors.slate[600], marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: Colors.slate[200],
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.slate[900],
  },
  link: { color: Colors.emerald[600], marginTop: 10, fontWeight: '600' },
  error: { color: Colors.red[600], marginTop: 12 },
  info: { color: Colors.emerald[700], marginTop: 12 },
  cta: {
    backgroundColor: Colors.emerald[600],
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  ctaText: { color: 'white', fontWeight: '700', fontSize: 16 },
  switch: { textAlign: 'center', color: Colors.slate[600], marginTop: 18 },
});
