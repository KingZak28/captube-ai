import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../lib/auth-context';
import { useLanguage } from '../../lib/language-context';
import { supabase } from '../../lib/supabase';
import { Card, Video } from '../../lib/types';
import { VideoCard } from '../../components/VideoCard';
import { Colors } from '../../constants/colors';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [videos, setVideos] = useState<Video[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [videoRes, cardRes] = await Promise.all([
      supabase.from('videos').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('cards').select('*').eq('user_id', user.id),
    ]);
    setVideos((videoRes.data as Video[]) ?? []);
    setCards((cardRes.data as Card[]) ?? []);
    setLoading(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const dueCount = cards.filter((c) => new Date(c.due_at).getTime() <= Date.now()).length;
  const continueVideos = videos.filter((v) => {
    const p = v.progress_percent ?? 0;
    return p > 0 && p < 100;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>{t.welcomeBack}</Text>
        <Text style={styles.email}>{user?.email ?? ''}</Text>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{dueCount}</Text>
            <Text style={styles.statLabel}>{t.dueToday}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{videos.length}</Text>
            <Text style={styles.statLabel}>{t.videosImported}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{cards.length}</Text>
            <Text style={styles.statLabel}>{t.cardsCreated}</Text>
          </View>
        </View>

        {dueCount > 0 ? (
          <Pressable onPress={() => router.push('/(tabs)/review')} style={styles.reviewCta}>
            <Text style={styles.reviewCtaText}>
              {t.startReview} · {dueCount} {t.cardsDue}
            </Text>
          </Pressable>
        ) : null}

        <Text style={styles.section}>{t.continueWatching}</Text>
        {loading ? (
          <ActivityIndicator color={Colors.emerald[600]} />
        ) : continueVideos.length === 0 && videos.length === 0 ? (
          <Pressable onPress={() => router.push('/(tabs)/import')}>
            <Text style={styles.empty}>{t.noVideosYet}</Text>
            <Text style={styles.importLink}>{t.importTab}</Text>
          </Pressable>
        ) : (
          (continueVideos.length ? continueVideos : videos.slice(0, 5)).map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onPress={() => router.push(`/watch/${video.id}`)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.slate[50] },
  content: { padding: 20, paddingBottom: 40 },
  kicker: { fontSize: 16, color: Colors.slate[500], fontWeight: '600' },
  email: { fontSize: 24, fontWeight: '800', color: Colors.slate[900], marginBottom: 20 },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  stat: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  statValue: { fontSize: 22, fontWeight: '800', color: Colors.emerald[700] },
  statLabel: { fontSize: 12, color: Colors.slate[500], marginTop: 4 },
  reviewCta: {
    backgroundColor: Colors.emerald[600],
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 24,
  },
  reviewCtaText: { color: 'white', fontWeight: '700' },
  section: { fontSize: 18, fontWeight: '800', color: Colors.slate[900], marginBottom: 12 },
  empty: { color: Colors.slate[500], lineHeight: 22 },
  importLink: { color: Colors.emerald[600], fontWeight: '700', marginTop: 8 },
});
