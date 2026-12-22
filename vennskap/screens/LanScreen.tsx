import { useCallback, useState } from 'react';
import { Alert, Image, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tekst';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { logoFont, useTheme, type Theme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { bildeLenker } from '../lib/bilder';
import { antallDager, fraDato, idag, periode } from '../lib/datoer';

type Status = 'requested' | 'accepted' | 'declined' | 'active' | 'returned' | 'cancelled';
type Lan = {
  id: string;
  item_id: string;
  owner_id: string;
  borrower_id: string;
  start_date: string;
  end_date: string;
  message: string | null;
  status: Status;
  return_reported: boolean;
  items: { title: string; image_paths: string[] } | null;
};

const AVSLUTTET: Status[] = ['returned', 'declined', 'cancelled'];

export default function LanScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const myId = session?.user.id;

  const [lan, setLan] = useState<Lan[]>([]);
  const [navn, setNavn] = useState<Record<string, string>>({});
  const [lenker, setLenker] = useState<Record<string, string>>({});
  const [fane, setFane] = useState<'ut' | 'inn'>('ut');
  const [laster, setLaster] = useState(false);
  const [busy, setBusy] = useState(false);

  const hent = useCallback(async () => {
    if (!myId) return;
    const { data } = await supabase
      .from('loans')
      .select('id, item_id, owner_id, borrower_id, start_date, end_date, message, status, return_reported, items(title, image_paths)')
      .order('start_date', { ascending: true });
    const liste = (data ?? []) as unknown as Lan[];
    setLan(liste);

    const andre = [...new Set(liste.map((l) => (l.owner_id === myId ? l.borrower_id : l.owner_id)))];
    if (andre.length > 0) {
      const { data: p } = await supabase.from('profiles').select('id, username, display_name').in('id', andre);
      const kart: Record<string, string> = {};
      for (const r of p ?? []) kart[r.id] = r.display_name?.split(' ')[0] ?? `@${r.username}`;
      setNavn(kart);
    }
    setLenker(await bildeLenker(liste.flatMap((l) => l.items?.image_paths.slice(0, 1) ?? [])));
    return liste;
  }, [myId]);

  useFocusEffect(
    useCallback(() => {
      // Venter noe på deg under «Låner ut», åpnes den delen.
      hent().then((liste) => {
        const venter = liste?.some(
          (l) => l.owner_id === myId && (l.status === 'requested' || (l.status === 'active' && l.return_reported)),
        );
        if (venter) setFane('ut');
      });
    }, [hent, myId]),
  );

  async function oppdater() {
    setLaster(true);
    await hent();
    setLaster(false);
  }

  async function meldLevert(id: string) {
    setBusy(true);
    const { error } = await supabase.from('loans').update({ return_reported: true }).eq('id', id);
    setBusy(false);
    if (error) Alert.alert(tekst.felles.noeGikkGalt);
    await hent();
  }

  async function settStatus(id: string, status: Status) {
    setBusy(true);
    const { error } = await supabase.from('loans').update({ status }).eq('id', id);
    setBusy(false);
    if (error) Alert.alert(error.message.includes('opptatt') ? tekst.lan.opptatt : tekst.felles.noeGikkGalt);
    await hent();
  }

  const mine = lan.filter((l) => (fane === 'ut' ? l.owner_id === myId : l.borrower_id === myId));
  const med = (s: Status) => mine.filter((l) => l.status === s);
  const tidligere = mine.filter((l) => AVSLUTTET.includes(l.status)).reverse().slice(0, 10);
  const annen = (l: Lan) => navn[fane === 'ut' ? l.borrower_id : l.owner_id] ?? tekst.lan.enVenn;
  const tittel = (l: Lan) => l.items?.title ?? '';
  const bilde = (l: Lan) => (l.items ? lenker[l.items.image_paths[0]] : undefined);

  const kortProps = (l: Lan) => ({ t, bilde: bilde(l), onPress: () => router.push(`/ting/${l.item_id}`) });

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 16 }]}
      refreshControl={<RefreshControl refreshing={laster} onRefresh={oppdater} tintColor={t.muted} />}
    >
      <Text style={[styles.tittel, { color: t.accent }]}>{tekst.lan.tittel}</Text>

      <View style={[styles.segment, { backgroundColor: t.border }]}>
        {(['ut', 'inn'] as const).map((f) => {
          const valgt = f === fane;
          return (
            <Pressable
              key={f}
              onPress={() => setFane(f)}
              accessibilityRole="tab"
              accessibilityState={{ selected: valgt }}
              style={[styles.segmentKnapp, valgt && { backgroundColor: t.surface }]}
            >
              <Text style={[styles.segmentTekst, { color: valgt ? t.text : t.muted }]}>
                {f === 'ut' ? tekst.lan.lanerUt : tekst.lan.laner}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mine.length === 0 && (
        <Text style={[styles.tom, { color: t.muted }]}>{fane === 'ut' ? tekst.lan.tomtUt : tekst.lan.tomtInn}</Text>
      )}

      {fane === 'ut' ? (
        <>
          <Seksjon t={t} tittel={tekst.lan.vilLaneAvDeg} vis={med('requested').length > 0}>
            {med('requested').map((l) => (
              <Kort key={l.id} {...kortProps(l)} tittel={tekst.lan.vilLaneTing(annen(l), tittel(l))} under={dagerTekst(l)} melding={l.message}>
                <Knapp t={t} label={tekst.lan.ikkeNa} onPress={() => settStatus(l.id, 'declined')} disabled={busy} />
                <Knapp t={t} label={tekst.lan.ja} fylt onPress={() => settStatus(l.id, 'accepted')} disabled={busy} />
              </Kort>
            ))}
          </Seksjon>
          <Seksjon t={t} tittel={tekst.lan.avtalt} vis={med('accepted').length > 0}>
            {med('accepted').map((l) => (
              <Kort key={l.id} {...kortProps(l)} tittel={tittel(l)} melding={l.message} under={`${tekst.lan.hos(annen(l))} · ${dagerTekst(l)}`}>
                <Knapp t={t} label={tekst.lan.avlys} onPress={() => settStatus(l.id, 'cancelled')} disabled={busy} />
                <Knapp t={t} label={tekst.lan.utlevert} fylt onPress={() => settStatus(l.id, 'active')} disabled={busy} />
              </Kort>
            ))}
          </Seksjon>
          <Seksjon t={t} tittel={tekst.lan.uteEventyr} vis={med('active').length > 0}>
            {med('active').map((l) => (
              <Kort key={l.id} {...kortProps(l)} tittel={tittel(l)} melding={l.message} under={`${l.return_reported ? tekst.lan.harLevert(annen(l)) : tekst.lan.hos(annen(l))} · ${periode(l.start_date, l.end_date)}`} aktivt={l}>
                <Knapp
                  t={t}
                  label={l.return_reported ? tekst.lan.bekreftLevert : tekst.lan.levertTilbake}
                  fylt
                  onPress={() => settStatus(l.id, 'returned')}
                  disabled={busy}
                />
              </Kort>
            ))}
          </Seksjon>
        </>
      ) : (
        <>
          <Seksjon t={t} tittel={tekst.lan.venterSvar} vis={med('requested').length > 0}>
            {med('requested').map((l) => (
              <Kort key={l.id} {...kortProps(l)} tittel={tittel(l)} melding={l.message} under={`${tekst.lan.fraNavn(annen(l))} · ${dagerTekst(l)}`}>
                <Knapp t={t} label={tekst.lan.angre} onPress={() => settStatus(l.id, 'cancelled')} disabled={busy} />
              </Kort>
            ))}
          </Seksjon>
          <Seksjon t={t} tittel={tekst.lan.avtalt} vis={med('accepted').length > 0}>
            {med('accepted').map((l) => (
              <Kort key={l.id} {...kortProps(l)} tittel={tittel(l)} melding={l.message} under={`${tekst.lan.fraNavn(annen(l))} · ${dagerTekst(l)}`}>
                <Knapp t={t} label={tekst.lan.angre} onPress={() => settStatus(l.id, 'cancelled')} disabled={busy} />
              </Kort>
            ))}
          </Seksjon>
          <Seksjon t={t} tittel={tekst.lan.hosDeg} vis={med('active').length > 0}>
            {med('active').map((l) => (
              <Kort key={l.id} {...kortProps(l)} tittel={tittel(l)} melding={l.message} under={`${tekst.lan.fraNavn(annen(l))} · ${periode(l.start_date, l.end_date)}`} aktivt={l}>
                {l.return_reported ? (
                  <Text style={[styles.venter, { color: t.muted }]}>{tekst.lan.venterBekreftelse(annen(l))}</Text>
                ) : (
                  <Knapp t={t} label={tekst.lan.meldLevert} fylt onPress={() => meldLevert(l.id)} disabled={busy} />
                )}
              </Kort>
            ))}
          </Seksjon>
        </>
      )}

      <Seksjon t={t} tittel={tekst.lan.tidligere} vis={tidligere.length > 0}>
        {tidligere.map((l) => (
          <Kort
            key={l.id}
            {...kortProps(l)}
            tittel={tittel(l)}
            under={`${annen(l)} · ${periode(l.start_date, l.end_date)} · ${tekst.lan.status[l.status]}`}
            dempet
          />
        ))}
      </Seksjon>
    </ScrollView>
  );
}

function dagerTekst(l: Lan) {
  return `${periode(l.start_date, l.end_date)} · ${tekst.lan.dager(antallDager(l.start_date, l.end_date))}`;
}

function Seksjon({ t, tittel, vis, children }: { t: Theme; tittel: string; vis: boolean; children: React.ReactNode }) {
  if (!vis) return null;
  return (
    <View style={styles.seksjon}>
      <Text style={[styles.h2, { color: t.text }]}>{tittel}</Text>
      {children}
    </View>
  );
}

function Kort({
  t,
  bilde,
  tittel,
  under,
  melding,
  aktivt,
  dempet,
  onPress,
  children,
}: {
  t: Theme;
  bilde?: string;
  tittel: string;
  under: string;
  melding?: string | null;
  aktivt?: Lan;
  dempet?: boolean;
  onPress: () => void;
  children?: React.ReactNode;
}) {
  // Hvor langt lånet har kommet, og hvor mange dager som er igjen.
  let igjen = 0;
  let andel = 0;
  if (aktivt) {
    const iDag = fraDato(idag()).getTime();
    igjen = Math.round((fraDato(aktivt.end_date).getTime() - iDag) / 86400000);
    const total = antallDager(aktivt.start_date, aktivt.end_date);
    andel = Math.min(1, Math.max(0, (total - igjen - 1) / total));
  }

  return (
    <View style={[styles.kort, { backgroundColor: t.surface, borderColor: t.border, opacity: dempet ? 0.75 : 1 }]}>
      <Pressable onPress={onPress} style={styles.kortTopp}>
        <View style={[styles.miniBilde, { backgroundColor: t.accentSoft }]}>
          {bilde && <Image source={{ uri: bilde }} style={StyleSheet.absoluteFill} />}
        </View>
        <View style={styles.flex}>
          <Text style={[styles.kortTittel, { color: t.text }]}>{tittel}</Text>
          <Text style={[styles.kortUnder, { color: t.muted }]}>{under}</Text>
        </View>
        {aktivt && (
          <Text style={[styles.merke, { backgroundColor: t.accentSoft, color: t.accent }]}>
            {tekst.lan.dagerIgjen(igjen)}
          </Text>
        )}
      </Pressable>
      {melding && <Text style={[styles.melding, { backgroundColor: t.bg, color: t.text }]}>«{melding}»</Text>}
      {aktivt && (
        <View style={[styles.bar, { backgroundColor: t.border }]}>
          <View style={[styles.barFyll, { backgroundColor: t.accent, width: `${andel * 100}%` }]} />
        </View>
      )}
      {children && <View style={styles.knapper}>{children}</View>}
    </View>
  );
}

function Knapp({
  t,
  label,
  fylt,
  onPress,
  disabled,
}: {
  t: Theme;
  label: string;
  fylt?: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.knapp,
        fylt ? { backgroundColor: t.fill } : { borderWidth: 1, borderColor: t.border },
        { transform: [{ scale: pressed ? 0.95 : 1 }] },
      ]}
    >
      <Text style={[styles.knappTekst, { color: fylt ? t.onFill : t.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  container: { paddingHorizontal: 20, paddingBottom: 32, gap: 20 },
  tittel: { fontFamily: logoFont, fontWeight: 'normal', fontSize: 28, lineHeight: 40 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 14 },
  segmentKnapp: { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentTekst: { fontSize: 14, fontWeight: '600' },
  tom: { fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 16 },
  seksjon: { gap: 10 },
  h2: { fontSize: 15, fontWeight: '600' },
  kort: { padding: 16, borderRadius: 18, borderWidth: 1, gap: 12 },
  kortTopp: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  miniBilde: { width: 48, height: 60, borderRadius: 10, overflow: 'hidden' },
  kortTittel: { fontSize: 15, fontWeight: '600' },
  kortUnder: { fontSize: 13, marginTop: 2 },
  venter: { flex: 1, fontSize: 14, textAlign: 'center' },
  merke: { fontSize: 12, fontWeight: '600', paddingVertical: 4, paddingHorizontal: 9, borderRadius: 10, overflow: 'hidden' },
  melding: { fontSize: 14, lineHeight: 20, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFyll: { height: 6, borderRadius: 3 },
  knapper: { flexDirection: 'row', gap: 8 },
  knapp: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  knappTekst: { fontSize: 15, fontWeight: '600' },
});
