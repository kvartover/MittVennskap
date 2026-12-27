import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tekst';
import { Personvern } from '../components/Personvern';
import { signInWithGoogle } from '../lib/auth';
import { logoFont, useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';

export default function LoginScreen() {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visPersonvern, setVisPersonvern] = useState(false);

  async function google() {
    setBusy(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (e) {
      setError(e instanceof Error ? e.message : tekst.felles.noeGikkGalt);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <View style={styles.top}>
        <Text style={[styles.logo, { color: t.accent }]}>vennskap</Text>
        <Text style={[styles.tagline, { color: t.muted }]}>{tekst.login.tagline}</Text>
      </View>

      <View style={styles.bottom}>
        <Pressable
          onPress={google}
          disabled={busy}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
          ]}
        >
          {busy ? (
            <ActivityIndicator color={t.onFill} />
          ) : (
            <Text style={[styles.buttonText, { color: t.onFill }]}>{tekst.login.google}</Text>
          )}
        </Pressable>

        {error && <Text style={[styles.error, { color: t.text }]}>{error}</Text>}

        <Text style={[styles.small, { color: t.muted }]}>
          {tekst.login.privat}
        </Text>
        <Pressable onPress={() => setVisPersonvern(true)} accessibilityRole="link" hitSlop={8}>
          <Text style={[styles.small, styles.lenke, { color: t.accent }]}>{tekst.personvern.loginLenke}</Text>
        </Pressable>
      </View>
      <Personvern synlig={visPersonvern} lukk={() => setVisPersonvern(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 120, paddingBottom: 56 },
  top: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  logo: { fontFamily: logoFont, fontSize: 48, lineHeight: 56 },
  tagline: { fontSize: 16 },
  bottom: { gap: 16 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
  error: { fontSize: 14, textAlign: 'center' },
  small: { fontSize: 13, textAlign: 'center' },
  lenke: { fontWeight: '600' },
});
