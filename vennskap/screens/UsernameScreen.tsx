import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, TextInput } from '../components/Tekst';
import { signOut, slettKonto } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { logoFont, useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';

// Samme regel som i databasen: 3–30 tegn, små bokstaver, tall, _ og .
export const VALID = /^[a-z0-9_.]{3,30}$/;

export default function UsernameScreen({ userId, onDone }: { userId: string; onDone: () => void }) {
  const t = useTheme();
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tatt, setTatt] = useState(false);

  // Aldersgrense 16 år. Bare bekreftelsen kreves, alderen lagres ikke (personvern).
  const [over16, setOver16] = useState(false);

  const ok = VALID.test(username) && !tatt && over16;

  // Sjekk om brukernavnet er ledig mens man skriver (litt etter siste tastetrykk).
  useEffect(() => {
    setTatt(false);
    setError(null);
    if (!VALID.test(username)) return;
    let aktuell = true;
    const timer = setTimeout(async () => {
      // Tar også hensyn til gamle brukernavn som holdes av i 30 dager.
      const { data } = await supabase.rpc('brukernavn_ledig', { p_username: username });
      if (aktuell) setTatt(data === false);
    }, 400);
    return () => {
      aktuell = false;
      clearTimeout(timer);
    };
  }, [username, userId]);

  // Tilbake før brukernavn er valgt: kontoen er tom, så den slettes (personvern).
  async function tilbake() {
    try {
      await slettKonto(userId);
    } catch {
      await signOut();
    }
  }

  async function save() {
    if (!ok) return;
    setBusy(true);
    setError(null);
    const { error } = await supabase.from('profiles').update({ username }).eq('id', userId);
    setBusy(false);
    if (error) {
      setError(error.code === '23505' ? tekst.brukernavn.tatt : tekst.felles.noeGikkGalt);
      return;
    }
    onDone();
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: t.bg }]}
    >
      <Pressable onPress={tilbake} accessibilityRole="button" hitSlop={12} style={styles.tilbake}>
        <Text style={[styles.tilbakeTekst, { color: t.accent }]}>{tekst.login.tilbake}</Text>
      </Pressable>
      <View style={styles.top}>
        <Text style={[styles.logo, { color: t.accent }]}>vennskap</Text>
        <Text style={[styles.title, { color: t.text }]}>{tekst.brukernavn.tittel}</Text>
        <Text style={[styles.help, { color: t.muted }]}>
          {tekst.brukernavn.hjelp}
        </Text>

        <View style={[styles.inputRow, { backgroundColor: t.surface, borderColor: t.border }]}>
          <Text style={[styles.at, { color: t.muted }]}>@</Text>
          <TextInput
            value={username}
            onChangeText={(v) => setUsername(v.toLowerCase().replace(/\s/g, ''))}
            placeholder={tekst.brukernavn.plassholder}
            placeholderTextColor={t.muted}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            maxLength={30}
            accessibilityLabel={tekst.brukernavn.plassholder}
            style={[styles.input, { color: t.text }]}
            onSubmitEditing={save}
            returnKeyType="done"
          />
        </View>
        {(tatt || error) && (
          <Text style={[styles.error, { color: t.feil }]}>{tatt ? tekst.brukernavn.tatt : error}</Text>
        )}

        <Pressable
          onPress={() => setOver16((v) => !v)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: over16 }}
          hitSlop={8}
          style={styles.alder}
        >
          <Ionicons name={over16 ? 'checkbox' : 'square-outline'} size={24} color={over16 ? t.accent : t.muted} />
          <Text style={[styles.alderTekst, { color: t.text }]}>{tekst.brukernavn.alder}</Text>
        </Pressable>

        <Pressable
          onPress={save}
          disabled={!ok || busy}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: ok ? t.fill : t.border, transform: [{ scale: pressed ? 0.96 : 1 }] },
          ]}
        >
          {busy ? (
            <ActivityIndicator color={t.onFill} />
          ) : (
            <Text style={[styles.buttonText, { color: ok ? t.onFill : t.muted }]}>{tekst.brukernavn.knapp}</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 64, paddingBottom: 48 },
  tilbake: { alignSelf: 'flex-start', marginBottom: 12 },
  tilbakeTekst: { fontSize: 15, fontWeight: '600' },
  top: { gap: 12 },
  logo: { fontFamily: logoFont, fontSize: 28, lineHeight: 34, marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '600' },
  help: { fontSize: 15, lineHeight: 21 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginTop: 12,
  },
  at: { fontSize: 17, marginRight: 2 },
  input: { flex: 1, fontSize: 17, height: '100%' },
  error: { fontSize: 14 },
  alder: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  alderTekst: { fontSize: 15 },
  button: { height: 54, marginTop: 12, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
