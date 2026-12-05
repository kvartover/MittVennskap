import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { logoFont, useTheme } from '../lib/theme';

// Samme regel som i databasen: 3–30 tegn, små bokstaver, tall, _ og .
const VALID = /^[a-z0-9_.]{3,30}$/;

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
      setError(error.code === '23505' ? 'Det brukernavnet er tatt. Prøv et annet.' : 'Noe gikk galt. Prøv igjen.');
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
        <Text style={[styles.title, { color: t.text }]}>Velg et brukernavn</Text>
        <Text style={[styles.help, { color: t.muted }]}>
          Vennene dine finner deg på dette navnet. Små bokstaver, tall, _ og punktum.
        </Text>

        <View style={[styles.inputRow, { backgroundColor: t.surface, borderColor: t.border }]}>
          <Text style={[styles.at, { color: t.muted }]}>@</Text>
          <TextInput
            value={username}
            onChangeText={(v) => setUsername(v.toLowerCase().replace(/\s/g, ''))}
            placeholder="brukernavn"
            placeholderTextColor={t.muted}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            maxLength={30}
            accessibilityLabel="Brukernavn"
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
          <Text style={[styles.buttonText, { color: ok ? t.onFill : t.muted }]}>Det er meg!</Text>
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
