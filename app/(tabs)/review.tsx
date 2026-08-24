import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../lib/auth-context';
import { useLanguage } from '../../lib/language-context';
import { supabase } from '../../lib/supabase';
import { Card } from '../../lib/types';
import { CardOverview } from '../../components/CardOverview';
import { SwipeReview } from '../../components/SwipeReview';
import { Colors } from '../../constants/colors';

export default function ReviewScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('cards')
      .select('*')
      .eq('user_id', user.id)
      .order('due_at', { ascending: true });
    setCards((data as Card[]) ?? []);
    setLoading(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
      setReviewing(false);
    }, [load])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={Colors.emerald[600]} />
      </SafeAreaView>
    );
  }

  if (cards.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.title}>{t.reviewTab}</Text>
        <Text style={styles.empty}>{t.noCardsDue}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.title}>{t.reviewTab}</Text>
      {reviewing ? (
        <View style={{ flex: 1, paddingHorizontal: 20 }}>
          <SwipeReview
            cards={cards}
            onComplete={() => {
              setReviewing(false);
              load();
            }}
          />
        </View>
      ) : (
        <View style={{ flex: 1, paddingHorizontal: 20 }}>
          <CardOverview
            cards={cards}
            onStartReview={() => setReviewing(true)}
            startLabel={t.startReview}
            dueLabel={t.cardsDue}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.slate[50], paddingTop: 8 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.slate[900],
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  empty: { paddingHorizontal: 20, color: Colors.slate[500], lineHeight: 22 },
});
