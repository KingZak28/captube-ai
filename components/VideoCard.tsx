import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Video } from '../lib/types';

interface Props {
  video: Video;
  onPress: () => void;
  onDelete?: () => void;
}

export function VideoCard({ video, onPress, onDelete }: Props) {
  const progress = Math.min(100, Math.max(0, video.progress_percent ?? 0));
  const thumb = video.thumbnail_url || `https://img.youtube.com/vi/${video.yt_id}/hqdefault.jpg`;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Image source={{ uri: thumb }} style={styles.thumb} />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {video.title}
        </Text>
        {video.channel ? (
          <Text style={styles.channel} numberOfLines={1}>
            {video.channel}
          </Text>
        ) : null}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressLabel}>{Math.round(progress)}%</Text>
      </View>
      {onDelete ? (
        <Pressable onPress={onDelete} hitSlop={12} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color={Colors.red[500]} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    gap: 12,
  },
  thumb: { width: 96, height: 64, borderRadius: 10, backgroundColor: Colors.slate[100] },
  body: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', color: Colors.slate[900] },
  channel: { fontSize: 13, color: Colors.slate[500], marginTop: 2 },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.slate[100],
    borderRadius: 99,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: { height: 6, backgroundColor: Colors.emerald[500], borderRadius: 99 },
  progressLabel: { fontSize: 11, color: Colors.slate[400], marginTop: 4 },
  deleteBtn: { padding: 4, alignSelf: 'flex-start' },
});
