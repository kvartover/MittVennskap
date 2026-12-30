import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Text } from '../components/Tekst';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { lenkeFor } from '../lib/invitasjon';

type Invitasjon = { token: string; expires_at: string };

// Viser din invitasjon som QR-kode og lenke. Den virker i 7 dager.
export default function InviterScreen() {
  const t = useTheme();
  const { session } = useSession();
  const [inv, setInv] = useState<Invitasjon | null>(null);
  const [busy, setBusy] = useState(false);

  async function lagNy() {
    setBusy(true);
    const { data, error } = await supabase.rpc('lag_invitasjon');
    setBusy(false);
    if (error || !data?.[0]) {
      Alert.alert(tekst.felles.noeGikkGalt);
      return;
    }
    setInv(data[0]);
  }

  // Bruk den du har, hvis den fortsatt virker. Ellers lag en ny.
  useEffect(() => {
    if (!session) return;
    (async () => {
      const { data } = await supabase
        .from('invites')
        .select('token, expires_at')
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();
      if (data) setInv(data);
      else await lagNy();
    })();
  }, [session]);

  const lenke = inv ? lenkeFor(inv.token) : '';
  const dato = inv
    ? new Date(inv.expires_at).toLocaleDateString('nb-NO', { day: 'numeric', month: 'long' })
    : '';

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={styles.container}>
      <Text style={[styles.hjelp, { color: t.muted }]}>{tekst.invitasjon.hjelp}</Text>

      <View style={[styles.qr, { backgroundColor: '#FFFFFF' }]}>
        {inv && !busy ? (
          <QRCode value={lenke} size={220} color="#2E2840" backgroundColor="#FFFFFF" />
        ) : (
          <View style={styles.qrTom}>
            <ActivityIndicator color={t.muted} />
          </View>
        )}
      </View>

      {inv && <Text style={[styles.liten, { color: t.muted }]}>{tekst.invitasjon.virkerTil(dato)}</Text>}

      <Pressable
        onPress={() => Share.share({ message: tekst.invitasjon.delTekst(lenke) })}
        disabled={!inv || busy}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
          (!inv || busy) && styles.dempet,
        ]}
      >
        <Text style={[styles.buttonText, { color: t.onFill }]}>{tekst.invitasjon.del}</Text>
      </Pressable>

      <Pressable onPress={lagNy} disabled={busy} accessibilityRole="button" hitSlop={8}>
        <Text style={[styles.lenkeKnapp, { color: t.accent }]}>{tekst.invitasjon.nyLenke}</Text>
      </Pressable>
      <Text style={[styles.liten, { color: t.muted }]}>{tekst.invitasjon.nyLenkeHjelp}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 16, alignItems: 'stretch' },
  hjelp: { fontSize: 15, lineHeight: 21, textAlign: 'center' },
  // QR-koden står alltid på hvit bakgrunn, så den kan skannes også i mørk modus.
  qr: { alignSelf: 'center', padding: 20, borderRadius: 24, marginTop: 8 },
  qrTom: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center' },
  liten: { fontSize: 13, textAlign: 'center' },
  button: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  buttonText: { fontSize: 16, fontWeight: '600' },
  lenkeKnapp: { fontSize: 15, fontWeight: '600', textAlign: 'center', paddingTop: 8 },
  dempet: { opacity: 0.5 },
});
