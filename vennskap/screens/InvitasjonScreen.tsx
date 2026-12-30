import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Text } from '../components/Tekst';
import { supabase } from '../lib/supabase';
import { logoFont, useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';

type Svar = { status: 'sendt' | 'finnes' | 'egen' | 'ugyldig'; username: string | null };

// Vises når noen åpner en invitasjonslenke. Sender en venneforespørsel til den som inviterte.
export default function InvitasjonScreen() {
  const t = useTheme();
  const { token } = useLocalSearchParams<{ token: string }>();
  const [svar, setSvar] = useState<Svar | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.rpc('bruk_invitasjon', { p_token: token });
      setSvar(error || !data?.[0] ? { status: 'ugyldig', username: null } : data[0]);
    })();
  }, [token]);

  function melding(s: Svar) {
    const navn = s.username ?? '';
    if (s.status === 'sendt') return tekst.invitasjon.sendt(navn);
    if (s.status === 'finnes') return tekst.invitasjon.finnes(navn);
    if (s.status === 'egen') return tekst.invitasjon.egen;
    return tekst.invitasjon.ugyldig;
  }

  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <Text style={[styles.logo, { color: t.accent }]}>vennskap</Text>
      {svar ? (
        <>
          <Text style={[styles.melding, { color: t.text }]}>{melding(svar)}</Text>
          <Pressable
            onPress={() => router.replace('/venner')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <Text style={[styles.buttonText, { color: t.onFill }]}>{tekst.invitasjon.tilVenner}</Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator color={t.muted} />
          <Text style={[styles.melding, { color: t.muted }]}>{tekst.invitasjon.laster}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 20 },
  logo: { fontFamily: logoFont, fontSize: 40, lineHeight: 50 },
  melding: { fontSize: 17, lineHeight: 24, textAlign: 'center' },
  button: { height: 52, paddingHorizontal: 32, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
