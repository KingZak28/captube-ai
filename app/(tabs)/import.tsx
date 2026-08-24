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
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../lib/auth-context';
import { useLanguage } from '../../lib/language-context';
import { useSubscription } from '../../hooks/useSubscription';
import { apiPost } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { DEMO_YOUTUBE_URL, extractYoutubeId, normalizeCaptions } from '../../lib/youtube';
import { Colors } from '../../constants/colors';

interface OEmbed {
  title?: string;
  author_name?: string;
  thumbnail_url?: string;
}

export default function ImportScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { isPro } = useSubscription();
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const importVideo = async (rawUrl: string) => {
    if (!user) return;
    if (!isPro) {
      router.replace('/(onboarding)/paywall');
      return;
    }
    const videoId = extractYoutubeId(rawUrl);
    if (!videoId) {
      setError('Enter a valid YouTube URL.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      let title = `YouTube ${videoId}`;
      let channel: string | null = null;
      let thumbnail: string | null = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

      try {
        const meta = await apiPost<OEmbed>('/api/youtube/metadata', { videoId });
        title = meta.title || title;
        channel = meta.author_name || null;
        thumbnail = meta.thumbnail_url || thumbnail;
      } catch {
        try {
          const oembed = await fetch(
            `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
          );
          if (oembed.ok) {
            const meta = (await oembed.json()) as OEmbed;
            title = meta.title || title;
            channel = meta.author_name || null;
            thumbnail = meta.thumbnail_url || thumbnail;
          }
        } catch {
          // keep fallback metadata
        }
      }

      const captionsRaw = await apiPost('/api/youtube/captions', {
        videoId,
        url: `https://www.youtube.com/watch?v=${videoId}`,
      });
      const captions = normalizeCaptions(captionsRaw);
      if (captions.length === 0) {
        throw new Error('No captions were returned for this video.');
      }

      const { data: video, error: videoError } = await supabase
        .from('videos')
        .insert({
          user_id: user.id,
          yt_id: videoId,
          title,
          channel,
          thumbnail_url: thumbnail,
          progress_percent: 0,
          last_position_ms: 0,
        } as never)
        .select()
        .single();

      if (videoError || !video) {
        throw new Error(videoError?.message || 'Could not save video.');
      }

      const rows = captions.map((line) => ({
        video_id: (video as { id: string }).id,
        start_ms: line.start_ms,
        end_ms: line.end_ms,
        text: line.text,
        translation: line.translation,
        idx: line.idx,
      }));

      const { error: lineError } = await supabase.from('lines').insert(rows as never);
      if (lineError) throw new Error(lineError.message);

      router.push(`/watch/${(video as { id: string }).id}`);
      setUrl('');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Import failed. The caption API is not available until the web backend is deployed.';
      setError(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <Text style={styles.title}>{t.importTitle}</Text>
          <Text style={styles.subtitle}>{t.importSubtitle}</Text>
          <TextInput
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={t.pasteYoutubeUrl}
            placeholderTextColor={Colors.slate[400]}
            style={styles.input}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable
            onPress={() => importVideo(url)}
            disabled={busy}
            style={[styles.cta, busy && { opacity: 0.6 }]}
          >
            {busy ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.ctaText}>{t.importButton}</Text>
            )}
          </Pressable>
          <Pressable onPress={() => importVideo(DEMO_YOUTUBE_URL)} disabled={busy}>
            <Text style={styles.demo}>{t.demoVideo}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'white' },
  content: { padding: 20 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.slate[900], marginBottom: 8 },
  subtitle: { fontSize: 16, color: Colors.slate[500], marginBottom: 20, lineHeight: 22 },
  input: {
    borderWidth: 1,
    borderColor: Colors.slate[200],
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.slate[900],
    marginBottom: 12,
  },
  error: { color: Colors.red[600], marginBottom: 12, lineHeight: 20 },
  cta: {
    backgroundColor: Colors.emerald[600],
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  ctaText: { color: 'white', fontWeight: '700', fontSize: 16 },
  demo: { textAlign: 'center', color: Colors.emerald[600], fontWeight: '600', marginTop: 16 },
});
