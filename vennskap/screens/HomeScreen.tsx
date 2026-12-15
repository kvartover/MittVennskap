import { StyleSheet, Text, View } from 'react-native';
import { logoFont, useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';

// Midlertidig: viser at innloggingen virker. Erstattes av feeden.
export default function HomeScreen({ username }: { username: string }) {
  const t = useTheme();
  const name = `@${username}`;

  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <Text style={[styles.logo, { color: t.accent }]}>vennskap</Text>
      <Text style={[styles.hello, { color: t.text }]}>{tekst.hjem.hei(name)}</Text>
      <Text style={[styles.small, { color: t.muted }]}>{tekst.hjem.loggetInn}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  logo: { fontFamily: logoFont, fontSize: 32, lineHeight: 40, marginBottom: 16 },
  hello: { fontSize: 24, fontWeight: '600' },
  small: { fontSize: 15 },
});
