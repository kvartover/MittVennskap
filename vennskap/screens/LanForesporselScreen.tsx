import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '../components/Tekst';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { bildeLenker } from '../lib/bilder';
import { antallDager, fraDato, kortDato, tilDato } from '../lib/datoer';
import Kalender from '../components/Kalender';
import Kvittering from '../components/Kvittering';

type Info = { maks: number | null; tittel: string; storrelse: string | null; vilkar: string[]; bilde?: string; eier: string };

export default function LanForesporselScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [info, setInfo] = useState<Info | null>(null);
  const [opptatt, setOpptatt] = useState<{ start: string; end: string }[]>([]);
  const [start, setStart] = useState<string | null>(null);
  const [slutt, setSlutt] = useState<string | null>(null);
  const [melding, setMelding] = useState('');
  const [godtar, setGodtar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);
  const [sendt, setSendt] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: ting } = await supabase
        .from('items')
        .select('title, size, terms, image_paths, owner_id, max_days')
        .eq('id', id)
        .maybeSingle();
      if (!ting) return;
      const [{ data: p }, lenker, { data: opp }] = await Promise.all([
        supabase.from('profiles').select('username, display_name').eq('id', ting.owner_id).maybeSingle(),
        bildeLenker(ting.image_paths.slice(0, 1)),
        supabase.rpc('item_busy_dates', { p_item: id }),
      ]);
      setOpptatt((opp ?? []).map((o: { start_date: string; end_date: string }) => ({ start: o.start_date, end: o.end_date })));
      setInfo({
        maks: ting.max_days,
        tittel: ting.title,
        storrelse: ting.size,
        vilkar: ting.terms,
        bilde: lenker[ting.image_paths[0]],
        eier: p?.display_name?.split(' ')[0] ?? (p ? `@${p.username}` : tekst.lan.enVenn),
      });
    })();
  }, [id]);

  // Uten vilkår er det ingenting å godta.
  const vilkarOk = godtar || (info?.vilkar.length ?? 0) === 0;
  const klar = !!start && !!slutt && vilkarOk && !busy;

  async function send() {
    if (!klar || !start || !slutt) return;
    setBusy(true);
    setFeil(null);
    const { error } = await supabase.from('loans').insert({
      item_id: id,
      start_date: start,
      end_date: slutt,
      message: melding.trim().slice(0, 1000) || null,
      terms_accepted: true,
    });
    setBusy(false);
    if (error) {
      setFeil(
        error.message.includes('opptatt')
          ? tekst.lan.opptatt
          : error.message.includes('maks')
            ? tekst.lan.forLang
            : tekst.felles.noeGikkGalt,
      );
      return;
    }
    setSendt(true);
  }

  // Siste dag man kan velge, når første dag er valgt og tingen har maks lånetid.
  const senest =
    start && !slutt && info?.maks
      ? (() => {
          const s = fraDato(start);
          return kortDato(tilDato(new Date(s.getFullYear(), s.getMonth(), s.getDate() + info.maks - 1)));
        })()
      : null;

  if (!info) {
    return (
      <View style={[styles.senter, { backgroundColor: t.bg }]}>
        <ActivityIndicator color={t.muted} />
      </View>
    );
  }

  // Bekreftelse etter sending, i appens stil.
  if (sendt) {
    return (
      <Kvittering
        tittel={tekst.lan.sendtTittel}
        tekst={tekst.lan.sendtTekst(info.eier)}
        knapp={tekst.lan.sendtOk}
        onKnapp={() => router.back()}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.flex, { backgroundColor: t.bg }]}
    >
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={tekst.ting.avbryt}
          style={({ pressed }) => [styles.lukk, { transform: [{ scale: pressed ? 0.9 : 1 }] }]}
        >
          <Ionicons name="close" size={24} color={t.text} />
        </Pressable>
        <Text style={[styles.headerTittel, { color: t.text }]}>{tekst.lan.sporTittel}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={[styles.tingKort, { backgroundColor: t.surface, borderColor: t.border }]}>
          <View style={[styles.miniBilde, { backgroundColor: t.accentSoft }]}>
            {info.bilde && <Image source={{ uri: info.bilde }} style={StyleSheet.absoluteFill} />}
          </View>
          <View style={styles.flex}>
            <Text style={[styles.tingTittel, { color: t.text }]}>{info.tittel}</Text>
            <Text style={[styles.dempet, { color: t.muted }]}>
              {[info.eier, info.storrelse].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </View>

        <View style={styles.seksjon}>
          <Text style={[styles.h2, { color: t.text }]}>{tekst.lan.melding(info.eier)}</Text>
          <TextInput
            value={melding}
            onChangeText={setMelding}
            placeholder={tekst.lan.meldingPlassholder}
            placeholderTextColor={t.muted}
            multiline
            maxLength={1000}
            accessibilityLabel={tekst.lan.melding(info.eier)}
            style={[styles.melding, { backgroundColor: t.surface, borderColor: t.border, color: t.text }]}
          />
        </View>

        <View style={styles.seksjon}>
          <Text style={[styles.h2, { color: t.text }]}>{tekst.lan.nar}</Text>
          <View style={styles.datoer}>
            {[
              { label: tekst.lan.fra, verdi: start },
              { label: tekst.lan.til, verdi: slutt },
            ].map((d, i) => {
              const aktiv = (i === 0 && !start) || (i === 1 && !!start && !slutt);
              return (
                <View
                  key={d.label}
                  style={[
                    styles.datoBoks,
                    { backgroundColor: t.surface, borderColor: aktiv ? t.accent : t.border, borderWidth: aktiv ? 2 : 1 },
                  ]}
                >
                  <Text style={[styles.datoLabel, { color: t.muted }]}>{d.label}</Text>
                  <Text numberOfLines={1} style={[styles.datoVerdi, { color: d.verdi ? t.text : t.muted }]}>
                    {d.verdi ? kortDato(d.verdi) : tekst.lan.velgDato}
                  </Text>
                </View>
              );
            })}
          </View>
          <Kalender
            start={start}
            slutt={slutt}
            opptatt={opptatt}
            maksDager={info.maks}
            onVelg={(a, b) => {
              setStart(a);
              setSlutt(b);
              setFeil(null);
            }}
          />
          <Text style={[styles.dempet, { color: t.muted }]}>
            {start && slutt
              ? tekst.lan.dager(antallDager(start, slutt))
              : start
                ? senest
                  ? tekst.lan.velgSluttSenest(senest)
                  : tekst.lan.velgSlutt
                : info.maks
                  ? tekst.lan.maks(info.maks)
                  : opptatt.length > 0
                    ? tekst.lan.opptattHjelp
                    : ' '}
          </Text>
        </View>


        <View style={[styles.vilkarBoks, { backgroundColor: t.surface, borderColor: t.border }]}>
          <Text style={[styles.vilkarTittel, { color: t.text }]}>{tekst.lan.vilkarTil(info.eier)}</Text>
          <Text style={[styles.vilkarTekst, { color: t.muted }]}>
            {info.vilkar.length > 0 ? info.vilkar.join(' · ') : tekst.lan.ingenVilkar}
          </Text>
          {info.vilkar.length > 0 && (
            <Pressable
              onPress={() => setGodtar(!godtar)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: godtar }}
              style={styles.avkryss}
            >
              <View
                style={[
                  styles.boks,
                  { borderColor: godtar ? t.accent : t.muted, backgroundColor: godtar ? t.accent : 'transparent' },
                ]}
              >
                {godtar && <Ionicons name="checkmark" size={16} color={t.surface} />}
              </View>
              <Text style={[styles.avkryssTekst, { color: t.text }]}>{tekst.lan.godtar}</Text>
            </Pressable>
          )}
        </View>

        <Text style={[styles.dempet, { color: t.muted }]}>{tekst.lan.info(info.eier)}</Text>
        {feil && <Text style={[styles.feil, { color: t.text }]}>{feil}</Text>}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: t.border, paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          onPress={send}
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
            <Text style={[styles.knappTekst, { color: klar ? t.onFill : t.muted }]}>{tekst.lan.send(info.eier)}</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  senter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 8 },
  lukk: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTittel: { fontSize: 17, fontWeight: '600' },
  container: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24, gap: 24 },
  tingKort: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 16, borderWidth: 1 },
  miniBilde: { width: 56, height: 70, borderRadius: 10, overflow: 'hidden' },
  tingTittel: { fontSize: 15, fontWeight: '600' },
  dempet: { fontSize: 13, lineHeight: 19 },
  seksjon: { gap: 10 },
  h2: { fontSize: 16, fontWeight: '600' },
  datoer: { flexDirection: 'row', gap: 10 },
  datoBoks: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12 },
  datoLabel: { fontSize: 13 },
  datoVerdi: { flexShrink: 1, fontSize: 14, fontWeight: '600' },
  melding: { minHeight: 90, borderRadius: 14, borderWidth: 1, padding: 14, paddingTop: 12, fontSize: 15, textAlignVertical: 'top' },
  vilkarBoks: { padding: 16, borderRadius: 16, borderWidth: 1 },
  vilkarTittel: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  vilkarTekst: { fontSize: 14, lineHeight: 21 },
  avkryss: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, minHeight: 44 },
  boks: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  avkryssTekst: { fontSize: 15, flex: 1 },
  feil: { fontSize: 14, textAlign: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  knapp: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  knappTekst: { fontSize: 16, fontWeight: '600' },
});
