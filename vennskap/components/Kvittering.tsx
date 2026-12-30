import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Tekst';
import VHjerte from './VHjerte';
import { useTheme } from '../lib/theme';

// Bekreftelse i appens stil (i stedet for telefonens grå varselboks).
export default function Kvittering({
  tittel,
  tekst,
  knapp,
  onKnapp,
  ekstraKnapp,
  onEkstraKnapp,
}: {
  tittel: string;
  tekst: string;
  knapp: string;
  onKnapp: () => void;
  ekstraKnapp?: string;
  onEkstraKnapp?: () => void;
}) {
  const t = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <View style={[styles.sirkel, { backgroundColor: t.accentSoft }]}>
        <VHjerte storrelse={44} farge={t.accent} />
      </View>
      <Text style={[styles.tittel, { color: t.text }]}>{tittel}</Text>
      <Text style={[styles.tekst, { color: t.muted }]}>{tekst}</Text>
      <Pressable
        onPress={onKnapp}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.knapp,
          { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
        ]}
      >
        <Text style={[styles.knappTekst, { color: t.onFill }]}>{knapp}</Text>
      </Pressable>
      {ekstraKnapp && onEkstraKnapp && (
        <Pressable onPress={onEkstraKnapp} accessibilityRole="button" hitSlop={8}>
          <Text style={[styles.lenke, { color: t.accent }]}>{ekstraKnapp}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  sirkel: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  tittel: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  tekst: { fontSize: 16, lineHeight: 23, textAlign: 'center' },
  knapp: { height: 52, paddingHorizontal: 40, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  knappTekst: { fontSize: 16, fontWeight: '600' },
  lenke: { fontSize: 15, fontWeight: '600', paddingTop: 4 },
});
