import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { Card } from '../lib/types';

interface Props {
  cards: Card[];
  onStartReview: () => void;
  startLabel: string;
  dueLabel: string;
}

function isDue(card: Card) {
  return new Date(card.due_at).getTime() <= Date.now();
}

export function CardOverview({ cards, onStartReview, startLabel, dueLabel }: Props) {
  const dueCount = cards.filter(isDue).length;

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={styles.due}>
          {dueCount} {dueLabel}
        </Text>
        <Pressable
          onPress={onStartReview}
          disabled={dueCount === 0}
          style={[styles.startBtn, dueCount === 0 && styles.startBtnDisabled]}
        >
          <Text style={styles.startText}>{startLabel}</Text>
        </Pressable>
      </View>
      <View style={styles.grid}>
        {cards.map((card) => {
          const due = isDue(card);
          return (
            <View key={card.id} style={[styles.tile, due && styles.tileDue]}>
              <Text style={styles.token} numberOfLines={1}>
                {card.token}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {due ? 'Due' : new Date(card.due_at).toLocaleDateString()}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  due: { fontSize: 16, fontWeight: '700', color: Colors.slate[800] },
  startBtn: {
    backgroundColor: Colors.emerald[600],
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  startBtnDisabled: { opacity: 0.4 },
  startText: { color: 'white', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.slate[200],
  },
  tileDue: { borderColor: Colors.emerald[400], backgroundColor: Colors.emerald[50] },
  token: { fontSize: 18, fontWeight: '700', color: Colors.slate[900], writingDirection: 'rtl' },
  meta: { fontSize: 12, color: Colors.slate[500], marginTop: 6 },
});
