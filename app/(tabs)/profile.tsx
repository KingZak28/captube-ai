import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/auth-context';
import { useLanguage, SUPPORTED_LANGUAGES } from '../../lib/language-context';
import { useSubscription } from '../../hooks/useSubscription';
import { supabase } from '../../lib/supabase';
import { Colors } from '../../constants/colors';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { t, languageName, nativeLanguageName, targetLanguage, setTargetLanguage } = useLanguage();
  const { isPro, loading: subLoading } = useSubscription();
  const [videoCount, setVideoCount] = useState(0);
  const [cardCount, setCardCount] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      Promise.all([
        supabase.from('videos').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('cards').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
      ]).then(([videos, cards]) => {
        setVideoCount(videos.count ?? 0);
        setCardCount(cards.count ?? 0);
      });
    }, [user])
  );

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t.profileTab}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <View style={styles.card}>
          <Text style={styles.label}>{t.subscription}</Text>
          {subLoading ? (
            <ActivityIndicator color={Colors.emerald[600]} />
          ) : (
            <View style={styles.row}>
              <Text style={styles.value}>{isPro ? t.pro : t.free}</Text>
              <View style={[styles.badge, isPro && styles.badgePro]}>
                <Text style={[styles.badgeText, isPro && styles.badgeTextPro]}>
                  {isPro ? t.active : t.free}
                </Text>
              </View>
            </View>
          )}
          <Pressable
            onPress={() => Linking.openURL('https://apps.apple.com/account/subscriptions')}
            style={styles.linkBtn}
          >
            <Text style={styles.link}>{t.manageSubscription}</Text>
          </Pressable>
        </View>

        <Pressable onPress={() => setPickerOpen(true)} style={styles.card}>
          <Text style={styles.label}>{t.language}</Text>
          <View style={styles.row}>
            <Text style={styles.value}>
              {nativeLanguageName} · {languageName}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.slate[400]} />
          </View>
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.label}>{t.usage}</Text>
          <Text style={styles.usageLine}>
            {t.videosImported}: {videoCount}
          </Text>
          <Text style={styles.usageLine}>
            {t.cardsCreated}: {cardCount}
          </Text>
        </View>

        <Pressable onPress={handleSignOut} style={styles.signOut}>
          <Text style={styles.signOutText}>{t.signOut}</Text>
        </Pressable>
      </ScrollView>

      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t.language}</Text>
            <Pressable onPress={() => setPickerOpen(false)}>
              <Ionicons name="close" size={24} color={Colors.slate[500]} />
            </Pressable>
          </View>
          <ScrollView>
            {SUPPORTED_LANGUAGES.map((lang) => {
              const selected = lang.code === targetLanguage;
              return (
                <Pressable
                  key={lang.code}
                  onPress={() => {
                    setTargetLanguage(lang.code);
                    setPickerOpen(false);
                  }}
                  style={[styles.langRow, selected && styles.langOn]}
                >
                  <View>
                    <Text style={styles.langNative}>{lang.nativeName}</Text>
                    <Text style={styles.langName}>{lang.name}</Text>
                  </View>
                  {selected ? (
                    <Ionicons name="checkmark" size={20} color={Colors.emerald[600]} />
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.slate[50] },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.slate[900] },
  email: { color: Colors.slate[500], marginBottom: 20, marginTop: 4 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  label: { fontSize: 12, fontWeight: '700', color: Colors.slate[500], marginBottom: 8 },
  value: { fontSize: 16, fontWeight: '700', color: Colors.slate[800] },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: {
    backgroundColor: Colors.slate[100],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  badgePro: { backgroundColor: Colors.emerald[50] },
  badgeText: { fontSize: 12, fontWeight: '700', color: Colors.slate[600] },
  badgeTextPro: { color: Colors.emerald[700] },
  linkBtn: { marginTop: 12 },
  link: { color: Colors.emerald[600], fontWeight: '600' },
  usageLine: { color: Colors.slate[700], marginTop: 4 },
  signOut: {
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: Colors.red[500],
  },
  signOutText: { color: Colors.red[600], fontWeight: '700' },
  modal: { flex: 1, backgroundColor: 'white' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  modalTitle: { fontSize: 22, fontWeight: '800', color: Colors.slate[900] },
  langRow: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  langOn: { backgroundColor: Colors.emerald[50] },
  langNative: { fontSize: 16, fontWeight: '700', color: Colors.slate[800] },
  langName: { fontSize: 13, color: Colors.slate[500] },
});
