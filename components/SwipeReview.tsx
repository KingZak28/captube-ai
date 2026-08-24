import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import { Card } from '../lib/types';
import { calculateNextReview } from '../lib/srs';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth-context';
import { useLanguage } from '../lib/language-context';

interface Props {
  cards: Card[];
  onComplete: () => void;
}

export function SwipeReview({ cards, onComplete }: Props) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const dueCards = useMemo(
    () => cards.filter((c) => new Date(c.due_at).getTime() <= Date.now()),
    [cards]
  );
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [busy, setBusy] = useState(false);

  const current = dueCards[index];

  const handleRating = async (rating: number) => {
    if (!current || busy) return;
    setBusy(true);
    const result = calculateNextReview(current.ease, current.interval_days, rating);
    await supabase
      .from('cards')
      .update({
        ease: result.ease,
        interval_days: result.intervalDays,
        due_at: result.dueDate.toISOString(),
      } as never)
      .eq('id', current.id);

    await supabase.from('reviews').insert({
      user_id: user?.id ?? null,
      card_id: current.id,
      rating,
    } as never);

    setShowAnswer(false);
    setBusy(false);
    if (index + 1 >= dueCards.length) {
      onComplete();
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (!current) {
    return (
      <View style={styles.center}>
        <Text style={styles.done}>{t.reviewComplete}</Text>
        <Pressable onPress={onComplete} style={styles.primary}>
          <Text style={styles.primaryText}>{t.continue}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.progress}>
        {index + 1} / {dueCards.length}
      </Text>
      <View style={styles.card}>
        <Text style={styles.token}>{current.token}</Text>
        {showAnswer ? (
          <Animated.View entering={FadeIn.duration(220)} style={styles.answer}>
            {current.meaning ? <Text style={styles.meaning}>{current.meaning}</Text> : null}
            {current.pronunciation ? (
              <Text style={styles.meta}>{current.pronunciation}</Text>
            ) : null}
            {current.root ? <Text style={styles.meta}>Root: {current.root}</Text> : null}
            {current.sentence ? <Text style={styles.sentence}>{current.sentence}</Text> : null}
          </Animated.View>
        ) : (
          <Pressable onPress={() => setShowAnswer(true)} style={styles.showBtn}>
            <Text style={styles.showText}>{t.showAnswer}</Text>
          </Pressable>
        )}
      </View>

      {showAnswer ? (
        <Animated.View entering={FadeIn.duration(220)} style={styles.ratings}>
          <Pressable onPress={() => handleRating(1)} style={[styles.rate, { backgroundColor: Colors.red[500] }]}>
            <Text style={styles.rateText}>{t.again}</Text>
          </Pressable>
          <Pressable onPress={() => handleRating(2)} style={[styles.rate, { backgroundColor: Colors.orange[500] }]}>
            <Text style={styles.rateText}>{t.hard}</Text>
          </Pressable>
          <Pressable onPress={() => handleRating(3)} style={[styles.rate, { backgroundColor: Colors.green[500] }]}>
            <Text style={styles.rateText}>{t.good}</Text>
          </Pressable>
          <Pressable onPress={() => handleRating(4)} style={[styles.rate, { backgroundColor: Colors.emerald[600] }]}>
            <Text style={styles.rateText}>{t.easy}</Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  progress: { textAlign: 'center', color: Colors.slate[500], marginBottom: 12 },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    minHeight: 280,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  token: {
    fontSize: 40,
    fontWeight: '800',
    color: Colors.slate[900],
    writingDirection: 'rtl',
    textAlign: 'center',
    marginBottom: 20,
  },
  showBtn: {
    backgroundColor: Colors.slate[100],
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  showText: { color: Colors.slate[700], fontWeight: '700' },
  answer: { alignItems: 'center', gap: 8 },
  meaning: { fontSize: 20, fontWeight: '700', color: Colors.emerald[700], textAlign: 'center' },
  meta: { fontSize: 14, color: Colors.slate[500] },
  sentence: { fontSize: 16, color: Colors.slate[700], textAlign: 'center', marginTop: 8 },
  ratings: { flexDirection: 'row', gap: 8, marginTop: 20 },
  rate: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  rateText: { color: 'white', fontWeight: '800', fontSize: 13 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  done: { fontSize: 22, fontWeight: '800', color: Colors.slate[900] },
  primary: {
    backgroundColor: Colors.emerald[600],
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  primaryText: { color: 'white', fontWeight: '700' },
});
