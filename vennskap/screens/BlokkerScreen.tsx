import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tekst';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { periode } from '../lib/datoer';
import Kalender from '../components/Kalender';

type Blokk = { id: string; start_date: string; end_date: string };

// Eieren velger dager tingen ikke kan lånes ut.
// Tilgangsreglene sørger for at bare eieren ser og endrer blokkeringene.
export default function BlokkerScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [blokker, setBlokker] = useState<Blokk[]>([]);
  const [opptatt, setOpptatt] = useState<{ start: string; end: string }[]>([]);
  const [start, setStart] = useState<string | null>(null);
  const [slutt, setSlutt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);

  const hent = useCallback(async () => {
    const [{ data: b }, { data: opp }] = await Promise.all([
      supabase.from('item_blocks').select('id, start_date, end_date').eq('item_id', id).order('start_date'),
      supabase.rpc('item_busy_dates', { p_item: id }),
    ]);
    setBlokker(b ?? []);
    setOpptatt((opp ?? []).map((o: { start_date: string; end_date: string }) => ({ start: o.start_date, end: o.end_date })));
  }, [id]);

  useEffect(() => {
    hent();
  }, [hent]);

  async function lagre() {
    if (!start || busy) return;
    setBusy(true);
    setFeil(null);
    const { error } = await supabase.from('item_blocks').insert({ item_id: id, start_date: start, end_date: slutt ?? start });
    setBusy(false);
    if (error) return setFeil(tekst.felles.noeGikkGalt);
    setStart(null);
    setSlutt(null);
    hent();
  }

  async function fjern(blokkId: string) {
    const { error } = await supabase.from('item_blocks').delete().eq('id', blokkId);
    if (error) return setFeil(tekst.felles.noeGikkGalt);
    hent();
  }

  const klar = !!start && !busy;

  return (
    <View style={[styles.flex, { backgroundColor: t.bg }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.dempet, { color: t.muted }]}>{tekst.blokker.hjelp}</Text>

        <Kalender
          start={start}
          slutt={slutt}
          opptatt={opptatt}
          onVelg={(a, b) => {
            setStart(a);
            setSlutt(b);
            setFeil(null);
          }}
        />

        <View style={styles.seksjon}>
          <Text style={[styles.h2, { color: t.text }]}>{tekst.blokker.blokkerte}</Text>
          {blokker.length === 0 ? (
            <Text style={[styles.dempet, { color: t.muted }]}>{tekst.blokker.ingen}</Text>
          ) : (
            blokker.map((b) => (
              <View key={b.id} style={[styles.rad, { backgroundColor: t.surface, borderColor: t.border }]}>
                <Text style={[styles.radTekst, { color: t.text }]}>{periode(b.start_date, b.end_date)}</Text>
                <Pressable
                  onPress={() => fjern(b.id)}
                  accessibilityRole="button"
                  accessibilityLabel={tekst.blokker.fjern}
                  hitSlop={10}
                  style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.9 : 1 }] })}
                >
                  <Ionicons name="close" size={20} color={t.muted} />
                </Pressable>
              </View>
            ))
          )}
        </View>

        {feil && <Text style={[styles.feil, { color: t.text }]}>{feil}</Text>}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: t.border, paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          onPress={lagre}
          disabled={!klar}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.knapp,
            { backgroundColor: klar ? t.fill : t.border, transform: [{ scale: pressed ? 0.96 : 1 }] },
          ]}
        >
          {busy ? (
            <ActivityIndicator color={t.onFill} />
          ) : (
            <Text style={[styles.knappTekst, { color: klar ? t.onFill : t.muted }]}>
              {start ? `${tekst.blokker.lagre} ${periode(start, slutt ?? start)}` : tekst.blokker.lagre}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, gap: 20 },
  dempet: { fontSize: 14, lineHeight: 20 },
  seksjon: { gap: 10 },
  h2: { fontSize: 16, fontWeight: '600' },
  rad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  radTekst: { fontSize: 15 },
  feil: { fontSize: 14, textAlign: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  knapp: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  knappTekst: { fontSize: 16, fontWeight: '600' },
});
