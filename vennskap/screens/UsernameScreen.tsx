import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '../components/Tekst';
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

  const ok = VALID.test(username);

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
        {error && <Text style={[styles.error, { color: t.text }]}>{error}</Text>}
      </View>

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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 100, paddingBottom: 48 },
  top: { flex: 1, gap: 12 },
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
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
