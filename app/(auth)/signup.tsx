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
import { Colors } from '../../constants/colors';

export default function SignupScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSignUp = async () => {
    if (password !== confirm) {
      setError(t.passwordsDoNotMatch);
      return;
    }
    setBusy(true);
    setError(null);
    const { error: nextError } = await signUp(email.trim(), password);
    setBusy(false);
    if (nextError) {
      setError(nextError.message);
      return;
    }
    router.replace('/(onboarding)/paywall');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient colors={[Colors.emerald[700], Colors.emerald[500]]} style={styles.hero}>
        <SafeAreaView>
          <Text style={styles.brand}>CapTube AI</Text>
          <Text style={styles.heroSub}>{t.createAccount}</Text>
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
        <Text style={styles.label}>{t.confirmPassword}</Text>
        <TextInput
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor={Colors.slate[400]}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable onPress={handleSignUp} disabled={busy} style={styles.cta}>
          {busy ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.ctaText}>{t.createAccount}</Text>
          )}
        </Pressable>
        <Pressable onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.switch}>{t.alreadyHaveAccount}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 24, paddingBottom: 36, paddingTop: 12 },
  brand: { color: 'white', fontSize: 32, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.85)', marginTop: 6, fontSize: 16 },
  form: {
    flex: 1,
    backgroundColor: 'white',
    marginTop: -16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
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
  error: { color: Colors.red[600], marginTop: 12 },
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
