import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../lib/auth-context';
import { useLanguage } from '../../lib/language-context';
import { supabase } from '../../lib/supabase';
import { Video } from '../../lib/types';
import { VideoCard } from '../../components/VideoCard';
import { Colors } from '../../constants/colors';

type Filter = 'all' | 'progress' | 'completed';

export default function VideosScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('videos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setVideos((data as Video[]) ?? []);
    setLoading(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const visible = useMemo(() => {
    return videos.filter((v) => {
      const p = v.progress_percent ?? 0;
      if (filter === 'progress') return p > 0 && p < 100;
      if (filter === 'completed') return p >= 100;
      return true;
    });
  }, [videos, filter]);

  const handleDelete = (video: Video) => {
    Alert.alert(t.deleteVideo, t.deleteVideoConfirm, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: async () => {
          await supabase.from('lines').delete().eq('video_id', video.id);
          await supabase.from('cards').delete().eq('video_id', video.id);
          await supabase.from('videos').delete().eq('id', video.id);
          setVideos((current) => current.filter((item) => item.id !== video.id));
        },
      },
    ]);
  };

  const chips: { id: Filter; label: string }[] = [
    { id: 'all', label: t.all },
    { id: 'progress', label: t.inProgress },
    { id: 'completed', label: t.completed },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>{t.videosTab}</Text>
      <View style={styles.chips}>
        {chips.map((chip) => (
          <Pressable
            key={chip.id}
            onPress={() => setFilter(chip.id)}
            style={[styles.chip, filter === chip.id && styles.chipOn]}
          >
            <Text style={[styles.chipText, filter === chip.id && styles.chipTextOn]}>
              {chip.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {loading ? (
        <ActivityIndicator color={Colors.emerald[600]} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20, paddingTop: 8 }}
          ListEmptyComponent={<Text style={styles.empty}>{t.noVideosYet}</Text>}
          renderItem={({ item }) => (
            <VideoCard
              video={item}
              onPress={() => router.push(`/watch/${item.id}`)}
              onDelete={() => handleDelete(item)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.slate[50] },
  title: { fontSize: 28, fontWeight: '800', color: Colors.slate[900], paddingHorizontal: 20, paddingTop: 8 },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingVertical: 12 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  chipOn: { backgroundColor: Colors.emerald[600], borderColor: Colors.emerald[600] },
  chipText: { color: Colors.slate[600], fontWeight: '600' },
  chipTextOn: { color: 'white' },
  empty: { color: Colors.slate[500], marginTop: 12 },
});
