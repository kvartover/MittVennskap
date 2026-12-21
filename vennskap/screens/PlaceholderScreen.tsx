import { StyleSheet, View } from 'react-native';
import { Text } from '../components/Tekst';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';

// Midlertidig skjerm for faner som ikke er laget ennå.
export default function PlaceholderScreen({ title }: { title: string }) {
  const t = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <Text style={[styles.title, { color: t.text }]}>{title}</Text>
      <Text style={[styles.small, { color: t.muted }]}>{tekst.felles.kommerSnart}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  title: { fontSize: 24, fontWeight: '600' },
  small: { fontSize: 15 },
});
