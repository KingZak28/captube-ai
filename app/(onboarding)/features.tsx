import { useRef, useState } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../lib/language-context';
import { ONBOARDING_KEY } from '../../lib/config';
import { Colors } from '../../constants/colors';

const { width } = Dimensions.get('window');

export default function FeaturesScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const [page, setPage] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const pages = [
    { icon: 'play-circle' as const, title: t.feature1Title, body: t.feature1Body },
    { icon: 'sparkles' as const, title: t.feature2Title, body: t.feature2Body },
    { icon: 'albums' as const, title: t.feature3Title, body: t.feature3Body },
  ];

  const goPaywall = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    router.replace('/(onboarding)/paywall');
  };

  const goNext = async () => {
    if (page < pages.length - 1) {
      scrollRef.current?.scrollTo({ x: width * (page + 1), animated: true });
      return;
    }
    await goPaywall();
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    setPage(next);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Pressable onPress={goPaywall} style={styles.skip}>
        <Text style={styles.skipText}>{t.skip}</Text>
      </Pressable>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {pages.map((p) => (
          <View key={p.title} style={[styles.page, { width }]}>
            <View style={styles.iconWrap}>
              <Ionicons name={p.icon} size={72} color={Colors.emerald[600]} />
            </View>
            <Text style={styles.title}>{p.title}</Text>
            <Text style={styles.body}>{p.body}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {pages.map((_, i) => (
          <View key={i} style={[styles.dot, i === page && styles.dotOn]} />
        ))}
      </View>

      <Pressable onPress={goNext} style={styles.cta}>
        <Text style={styles.ctaText}>{t.continue}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'white' },
  skip: { alignSelf: 'flex-end', padding: 20 },
  skipText: { color: Colors.slate[500], fontWeight: '600' },
  page: { paddingHorizontal: 28, alignItems: 'center', justifyContent: 'center' },
  iconWrap: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.emerald[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.slate[900],
    textAlign: 'center',
    marginBottom: 12,
  },
  body: { fontSize: 16, color: Colors.slate[500], textAlign: 'center', lineHeight: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.slate[200] },
  dotOn: { width: 22, backgroundColor: Colors.emerald[600] },
  cta: {
    marginHorizontal: 24,
    marginBottom: 24,
    backgroundColor: Colors.emerald[600],
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaText: { color: 'white', fontSize: 17, fontWeight: '700' },
});
