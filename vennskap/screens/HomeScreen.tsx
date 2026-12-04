import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { signOut } from '../lib/auth';
import { logoFont, useTheme } from '../lib/theme';

// Midlertidig: viser at innloggingen virker. Erstattes av feeden.
export default function HomeScreen({ session }: { session: Session }) {
  const t = useTheme();
  const meta = session.user.user_metadata;
  const name = meta?.full_name ?? meta?.name ?? 'deg';

  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <Text style={[styles.logo, { color: t.accent }]}>vennskap</Text>
      <Text style={[styles.hello, { color: t.text }]}>Hei, {name}!</Text>
      <Text style={[styles.small, { color: t.muted }]}>Du er logget inn.</Text>

      <Pressable
        onPress={signOut}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          { borderColor: t.border, transform: [{ scale: pressed ? 0.96 : 1 }] },
        ]}
      >
        <Text style={[styles.buttonText, { color: t.text }]}>Logg ut</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  logo: { fontFamily: logoFont, fontSize: 32, lineHeight: 40, marginBottom: 16 },
  hello: { fontSize: 24, fontWeight: '600' },
  small: { fontSize: 15 },
  button: {
    marginTop: 24,
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 15, fontWeight: '600' },
});
