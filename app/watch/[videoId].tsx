import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import YoutubePlayer, { YoutubeIframeRef } from 'react-native-youtube-iframe';
import { useLanguage } from '../../lib/language-context';
import { apiPost } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { Line, Video } from '../../lib/types';
import { tokenizeLine } from '../../lib/youtube';
import { WordPopup } from '../../components/WordPopup';
import { Colors } from '../../constants/colors';

export default function WatchScreen() {
  const { videoId } = useLocalSearchParams<{ videoId: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const playerRef = useRef<YoutubeIframeRef>(null);
  const listRef = useRef<FlatList<Line>>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [playing, setPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [selected, setSelected] = useState<{
    token: string;
    sentence: string;
    above?: string;
    below?: string;
    lineId: string;
  } | null>(null);

  useEffect(() => {
    if (!videoId) return;
    Promise.all([
      supabase.from('videos').select('*').eq('id', videoId).single(),
      supabase.from('lines').select('*').eq('video_id', videoId).order('idx', { ascending: true }),
    ]).then(([videoRes, lineRes]) => {
      setVideo((videoRes.data as Video) ?? null);
      setLines((lineRes.data as Line[]) ?? []);
    });
  }, [videoId]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(async () => {
      const time = await playerRef.current?.getCurrentTime();
      const duration = await playerRef.current?.getDuration();
      if (time != null) setCurrentTimeMs(time * 1000);
      if (duration != null) setDurationMs(duration * 1000);
    }, 500);
    return () => clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (!video || !playing) return;
    const timer = setInterval(async () => {
      const time = await playerRef.current?.getCurrentTime();
      const duration = await playerRef.current?.getDuration();
      if (time == null) return;
      const lastPositionMs = Math.round(time * 1000);
      const progressPercent =
        duration && duration > 0 ? Math.min(100, Math.round((time / duration) * 100)) : 0;
      await supabase
        .from('videos')
        .update({
          progress_percent: progressPercent,
          last_position_ms: lastPositionMs,
        } as never)
        .eq('id', video.id);
      try {
        await apiPost('/api/videos/progress', {
          videoId: video.id,
          progressPercent,
          lastPositionMs,
        });
      } catch {
        // local supabase write is enough if the API is not deployed yet
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [playing, video]);

  const currentIndex = useMemo(() => {
    if (lines.length === 0) return 0;
    const idx = lines.findIndex((line, i) => {
      const next = lines[i + 1];
      const start = line.start_ms;
      const end = line.end_ms ?? next?.start_ms ?? durationMs;
      return currentTimeMs >= start && currentTimeMs < end;
    });
    return idx >= 0 ? idx : 0;
  }, [lines, currentTimeMs, durationMs]);

  useEffect(() => {
    if (lines.length === 0) return;
    listRef.current?.scrollToIndex({ index: currentIndex, animated: true, viewPosition: 0.3 });
  }, [currentIndex, lines.length]);

  if (!video) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.emerald[600]} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={Colors.slate[800]} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {video.title}
        </Text>
      </View>
      <YoutubePlayer
        ref={playerRef}
        height={220}
        videoId={video.yt_id}
        play={playing}
        onChangeState={(state: string) => {
          if (state === 'playing') setPlaying(true);
          else if (state === 'paused' || state === 'ended') setPlaying(false);
        }}
        onReady={() => {
          if (video.last_position_ms) {
            playerRef.current?.seekTo(video.last_position_ms / 1000, true);
            setCurrentTimeMs(video.last_position_ms);
          }
        }}
      />
      <Text style={styles.hint}>{t.tapWordHint}</Text>
      <FlatList
        ref={listRef}
        data={lines}
        keyExtractor={(item) => item.id}
        onScrollToIndexFailed={(info) => {
          setTimeout(() => {
            listRef.current?.scrollToIndex({ index: info.index, animated: true });
          }, 250);
        }}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        renderItem={({ item, index }) => {
          const active = index === currentIndex;
          const above = lines[index - 1]?.text;
          const below = lines[index + 1]?.text;
          const tokens = tokenizeLine(item.text);
          return (
            <Pressable
              onPress={() => playerRef.current?.seekTo(item.start_ms / 1000, true)}
              style={[styles.line, active && styles.lineActive]}
            >
              <View style={styles.tokenRow}>
                {tokens.map((token, tokenIndex) => {
                  if (/^\s+$/.test(token)) {
                    return <Text key={`${item.id}-${tokenIndex}`}> </Text>;
                  }
                  return (
                    <Pressable
                      key={`${item.id}-${tokenIndex}`}
                      onPress={() => {
                        setPlaying(false);
                        setSelected({
                          token,
                          sentence: item.text,
                          above,
                          below,
                          lineId: item.id,
                        });
                      }}
                    >
                      <Text style={[styles.arabic, active && styles.arabicActive]}>{token}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {item.translation ? <Text style={styles.translation}>{item.translation}</Text> : null}
            </Pressable>
          );
        }}
      />
      <WordPopup
        visible={Boolean(selected)}
        onClose={() => setSelected(null)}
        token={selected?.token ?? ''}
        sentence={selected?.sentence ?? ''}
        contextAbove={selected?.above}
        contextBelow={selected?.below}
        videoId={video.id}
        lineId={selected?.lineId}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'white' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  backBtn: { padding: 8 },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.slate[900],
    paddingRight: 16,
  },
  hint: {
    textAlign: 'center',
    color: Colors.slate[500],
    fontSize: 13,
    paddingVertical: 8,
    backgroundColor: Colors.slate[50],
  },
  line: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    marginBottom: 10,
    backgroundColor: 'white',
  },
  lineActive: {
    borderColor: Colors.emerald[600],
    backgroundColor: Colors.emerald[50],
  },
  tokenRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  arabic: {
    fontSize: 20,
    color: Colors.slate[800],
    writingDirection: 'rtl',
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  arabicActive: { color: Colors.emerald[800], fontWeight: '700' },
  translation: { marginTop: 8, color: Colors.slate[500], fontSize: 14 },
});
