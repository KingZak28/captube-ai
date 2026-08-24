import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage, SUPPORTED_LANGUAGES } from '../../lib/language-context';
import { Colors } from '../../constants/colors';

export default function LanguageScreen() {
  const router = useRouter();
  const { t, targetLanguage, setTargetLanguage } = useLanguage();

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>{t.chooseLanguageTitle}</Text>
      <Text style={styles.subtitle}>{t.chooseLanguageSubtitle}</Text>
      <FlatList
        data={SUPPORTED_LANGUAGES}
        keyExtractor={(item) => item.code}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => {
          const selected = item.code === targetLanguage;
          return (
            <Pressable
              onPress={() => {
                setTargetLanguage(item.code);
                router.push('/(onboarding)/features');
              }}
              style={[styles.row, selected && styles.rowSelected]}
            >
              <View>
                <Text style={[styles.native, selected && styles.selectedText]}>{item.nativeName}</Text>
                <Text style={styles.name}>{item.name}</Text>
              </View>
              <View style={[styles.radio, selected && styles.radioOn]} />
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'white', paddingHorizontal: 20, paddingTop: 12 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.slate[900], marginBottom: 8 },
  subtitle: { fontSize: 16, color: Colors.slate[500], marginBottom: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.slate[200],
    marginBottom: 10,
  },
  rowSelected: { borderColor: Colors.emerald[600], backgroundColor: Colors.emerald[50] },
  native: { fontSize: 17, fontWeight: '700', color: Colors.slate[800] },
  selectedText: { color: Colors.emerald[700] },
  name: { fontSize: 13, color: Colors.slate[500], marginTop: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.slate[300],
  },
  radioOn: { borderColor: Colors.emerald[600], backgroundColor: Colors.emerald[600] },
});
