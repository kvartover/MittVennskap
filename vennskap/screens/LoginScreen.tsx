import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, useColorScheme, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Text } from '../components/Tekst';
import { Personvern } from '../components/Personvern';
import { signInWithApple, signInWithGoogle } from '../lib/auth';
import { logoFont, useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';

export default function LoginScreen() {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visPersonvern, setVisPersonvern] = useState(false);
  const [harApple, setHarApple] = useState(false);
  const mork = useColorScheme() === 'dark';

  // Apple-innlogging finnes bare på iPhone (og iPad).
  useEffect(() => {
    AppleAuthentication.isAvailableAsync().then(setHarApple).catch(() => setHarApple(false));
  }, []);

  async function logginn(metode: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await metode();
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
        {harApple && (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={
              mork
                ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                : AppleAuthentication.AppleAuthenticationButtonStyle.WHITE_OUTLINE
            }
            cornerRadius={27}
            style={[styles.button, busy && styles.dempet]}
            onPress={() => !busy && logginn(signInWithApple)}
          />
        )}
        <Pressable
          onPress={() => logginn(signInWithGoogle)}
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
  dempet: { opacity: 0.5 },
  error: { fontSize: 14, textAlign: 'center' },
  small: { fontSize: 13, textAlign: 'center' },
  lenke: { fontWeight: '600' },
});
