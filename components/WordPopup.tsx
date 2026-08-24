import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { useAuth } from '../lib/auth-context';
import { useLanguage } from '../lib/language-context';
import { supabase } from '../lib/supabase';
import { DEFAULT_EASE } from '../lib/srs';
import { useCardAnalysis } from '../hooks/useCardAnalysis';

interface Props {
  visible: boolean;
  onClose: () => void;
  token: string;
  sentence: string;
  contextAbove?: string;
  contextBelow?: string;
  videoId?: string;
  lineId?: string;
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export function WordPopup({
  visible,
  onClose,
  token,
  sentence,
  contextAbove,
  contextBelow,
  videoId,
  lineId,
}: Props) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { analyze, loading, result, error, reset } = useCardAnalysis();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!visible) {
      reset();
      setSaved(false);
      return;
    }
    analyze({
      targetToken: token,
      sentence,
      contextAbove,
      contextBelow,
    }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, token]);

  const handleSave = async () => {
    if (!user || !result || saved) return;
    setSaving(true);
    try {
      const due = new Date();
      await supabase.from('cards').insert({
        user_id: user.id,
        video_id: videoId ?? null,
        line_id: lineId ?? null,
        token,
        sentence,
        meaning: result.meaning ?? null,
        root: result.root ?? null,
        lemma: result.lemma ?? null,
        pronunciation: result.pronunciation ?? null,
        pattern: result.pattern ?? null,
        grammar: result.grammar ?? null,
        context: result.context ?? null,
        analysis: result as never,
        ease: DEFAULT_EASE,
        interval_days: 0,
        due_at: due.toISOString(),
      } as never);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.token}>{token}</Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={24} color={Colors.slate[500]} />
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator color={Colors.emerald[600]} />
              <Text style={styles.hint}>{t.analyzing}</Text>
            </View>
          ) : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : (
            <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
              <Row label={t.root} value={result?.root} />
              <Row label={t.lemma} value={result?.lemma} />
              <Row label={t.pronunciation} value={result?.pronunciation} />
              <Row label={t.pattern} value={result?.pattern} />
              <Row label={t.meaning} value={result?.meaning} />
              <Row label={t.grammar} value={result?.grammar} />
              <Row label={t.context} value={result?.context} />
            </ScrollView>
          )}

          <Pressable
            onPress={handleSave}
            disabled={loading || !result || saving || saved}
            style={[styles.saveBtn, (loading || !result || saved) && { opacity: 0.5 }]}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.saveText}>{saved ? t.cardSaved : t.saveCard}</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  token: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.slate[900],
    writingDirection: 'rtl',
  },
  center: { alignItems: 'center', paddingVertical: 32, gap: 12 },
  hint: { color: Colors.slate[500] },
  error: { color: Colors.red[600], marginBottom: 16 },
  row: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '700', color: Colors.emerald[700], marginBottom: 4 },
  value: { fontSize: 16, color: Colors.slate[800], lineHeight: 22 },
  saveBtn: {
    backgroundColor: Colors.emerald[600],
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveText: { color: 'white', fontWeight: '700', fontSize: 16 },
});
