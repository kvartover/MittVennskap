import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Tekst';
import { logoFont, useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';

// Personvernerklæringen. Vises som et vindu fra innloggingen og fra Innstillinger.
export function Personvern({ synlig, lukk }: { synlig: boolean; lukk: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const p = tekst.personvern;
  return (
    <Modal visible={synlig} animationType="slide" presentationStyle="pageSheet" onRequestClose={lukk}>
      <View style={[styles.flex, { backgroundColor: t.bg }]}>
        <View style={styles.topp}>
          <Text style={[styles.tittel, { color: t.accent }]}>{p.tittel.toLowerCase()}</Text>
          <Pressable onPress={lukk} accessibilityRole="button" hitSlop={8}>
            <Text style={[styles.lukk, { color: t.accent }]}>{p.lukk}</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={[styles.innhold, { paddingBottom: insets.bottom + 32 }]}>
          <Text style={[styles.dato, { color: t.muted }]}>{p.oppdatert}</Text>
          {p.deler.map((d) => (
            <View key={d.overskrift} style={styles.del}>
              <Text style={[styles.overskrift, { color: t.text }]}>{d.overskrift}</Text>
              <Text style={[styles.tekst, { color: t.text }]}>{d.tekst}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topp: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  tittel: { fontFamily: logoFont, fontWeight: 'normal', fontSize: 28, lineHeight: 40 },
  lukk: { fontSize: 16, fontWeight: '600' },
  innhold: { paddingHorizontal: 20, gap: 20 },
  dato: { fontSize: 13 },
  del: { gap: 6 },
  overskrift: { fontSize: 16, fontWeight: '600' },
  tekst: { fontSize: 15, lineHeight: 22 },
});
