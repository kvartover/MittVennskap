import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { Text, TextInput } from '../components/Tekst';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { logoFont, useTheme, type Theme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { bildeLenker, lastOppBilde, slettBilder } from '../lib/bilder';
import TingVisning from '../components/TingVisning';
import Kalender from '../components/Kalender';
import { periode } from '../lib/datoer';
import Kvittering from '../components/Kvittering';

const MAKS_BILDER = 6;
const KATEGORIER = ['klaer', 'sko', 'accessories', 'annet'] as const;
type Kategori = (typeof KATEGORIER)[number];
// Et bilde er enten nytt (bare uri) eller allerede lastet opp (har sti).
type Bilde = { uri: string; sti?: string };

export default function LeggUtScreen({ redigerId }: { redigerId?: string }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { session, username } = useSession();
  const userId = session?.user.id;

  const [bilder, setBilder] = useState<Bilde[]>([]);
  const [opprinnelige, setOpprinnelige] = useState<string[]>([]);
  const [forhand, setForhand] = useState(false);
  const [tittel, setTittel] = useState('');
  const [kategori, setKategori] = useState<Kategori>('klaer');
  // Størrelser: faste valg (flere kan velges) og/eller egen tekst.
  const [storrelser, setStorrelser] = useState<string[]>([]);
  const [egenStorrelse, setEgenStorrelse] = useState('');
  const [visEgenStorrelse, setVisEgenStorrelse] = useState(false);
  const [merke, setMerke] = useState('');
  const [notater, setNotater] = useState('');
  const [vilkar, setVilkar] = useState<string[]>([]);
  const [maksDager, setMaksDager] = useState<number | null>(null);
  // Blokkerte perioder for en ny ting. Lagres når tingen er lagt ut.
  const [blokker, setBlokker] = useState<{ start: string; end: string }[]>([]);
  const [visKalender, setVisKalender] = useState(false);
  const [blokkStart, setBlokkStart] = useState<string | null>(null);
  const [blokkSlutt, setBlokkSlutt] = useState<string | null>(null);
  const [egneVilkar, setEgneVilkar] = useState<string[]>([]);
  const [nyttVilkar, setNyttVilkar] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);
  const [manglerTittel, setManglerTittel] = useState(false);
  const [lagtUt, setLagtUt] = useState<{ blokkFeil: boolean } | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);

  // Ved redigering: hent tingen og fyll inn feltene.
  useEffect(() => {
    if (!redigerId) return;
    (async () => {
      const { data } = await supabase.from('items').select('*').eq('id', redigerId).single();
      if (!data) return;
      const lenker = await bildeLenker(data.image_paths);
      setBilder(data.image_paths.map((sti: string) => ({ uri: lenker[sti], sti })).filter((b: Bilde) => b.uri));
      setOpprinnelige(data.image_paths);
      setTittel(data.title);
      setKategori(data.category);
      // Del opp lagret størrelse i faste valg og egen tekst.
      const deler = (data.size ?? '').split('/').map((d: string) => d.trim()).filter(Boolean);
      const faste = tekst.leggUt.storrelser[data.category] ?? [];
      setStorrelser(deler.filter((d: string) => faste.includes(d)));
      const egen = deler.filter((d: string) => !faste.includes(d)).join('/');
      setEgenStorrelse(egen);
      setVisEgenStorrelse(!!egen);
      setMerke(data.brand ?? '');
      setNotater(data.notes ?? '');
      setVilkar(data.terms);
      setMaksDager(data.max_days ?? null);
      setEgneVilkar(data.terms.filter((v: string) => !tekst.leggUt.standardVilkar.includes(v)));
    })();
  }, [redigerId]);

  function nullstill() {
    setBilder([]);
    setOpprinnelige([]);
    setTittel('');
    setKategori('klaer');
    setStorrelser([]);
    setEgenStorrelse('');
    setVisEgenStorrelse(false);
    setMerke('');
    setNotater('');
    setVilkar([]);
    setMaksDager(null);
    setBlokker([]);
    setVisKalender(false);
    setEgneVilkar([]);
    setNyttVilkar(null);
    setFeil(null);
  }

  function leggTilBilder() {
    Alert.alert(tekst.leggUt.leggTilBilder, undefined, [
      { text: tekst.leggUt.taBilde, onPress: taBilde },
      { text: tekst.leggUt.velgBilder, onPress: velgBilder },
      { text: tekst.leggUt.avbryt, style: 'cancel' },
    ]);
  }

  async function taBilde() {
    const tillatelse = await ImagePicker.requestCameraPermissionsAsync();
    if (!tillatelse.granted) {
      Alert.alert(tekst.leggUt.ingenKamera);
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1, exif: false });
    if (!res.canceled) setBilder((b) => [...b, ...res.assets.map((a) => ({ uri: a.uri }))].slice(0, MAKS_BILDER));
  }

  async function velgBilder() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAKS_BILDER - bilder.length,
      quality: 1,
      exif: false,
    });
    if (!res.canceled) setBilder((b) => [...b, ...res.assets.map((a) => ({ uri: a.uri }))].slice(0, MAKS_BILDER));
  }

  function veksleVilkar(v: string) {
    setVilkar((liste) => (liste.includes(v) ? liste.filter((x) => x !== v) : [...liste, v]));
  }

  function lagreEgetVilkar() {
    const v = (nyttVilkar ?? '').trim().slice(0, 60);
    if (v && !egneVilkar.includes(v) && !tekst.leggUt.standardVilkar.includes(v)) {
      setEgneVilkar((l) => [...l, v]);
      setVilkar((l) => [...l, v]);
    }
    setNyttVilkar(null);
  }

  const faste = tekst.leggUt.storrelser[kategori] ?? [];
  // Lagres som én tekst, f.eks. «S/M» eller «38/39». Faste valg i fast rekkefølge.
  const storrelse = [...faste.filter((s) => storrelser.includes(s)), egenStorrelse.trim()]
    .filter(Boolean)
    .join('/')
    .slice(0, 30);

  function veksleStorrelse(s: string) {
    setStorrelser(storrelser.includes(s) ? storrelser.filter((x) => x !== s) : [...storrelser, s]);
  }

  // Sjekk feltene og vis forhåndsvisning før publisering.
  function forhandsvis() {
    const utenTittel = !tittel.trim();
    setManglerTittel(utenTittel);
    if (bilder.length === 0 || utenTittel) {
      setFeil(bilder.length === 0 ? tekst.leggUt.manglerBilde : tekst.leggUt.manglerTittel);
      // Feltene ligger øverst, så vis dem.
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    setFeil(null);
    setForhand(true);
  }

  async function publiser() {
    if (!userId || busy) return;
    setBusy(true);
    setFeil(null);
    const opplastet: string[] = [];
    try {
      const stier: string[] = [];
      for (const b of bilder) {
        if (b.sti) stier.push(b.sti);
        else {
          const sti = await lastOppBilde(userId, b.uri);
          opplastet.push(sti);
          stier.push(sti);
        }
      }
      const felt = {
        title: tittel.trim().slice(0, 80),
        category: kategori,
        size: storrelse || null,
        brand: merke.trim() || null,
        notes: notater.trim() || null,
        terms: vilkar,
        max_days: maksDager,
        image_paths: stier,
      };
      const { data: lagret, error } = redigerId
        ? await supabase.from('items').update(felt).eq('id', redigerId).select('id').single()
        : await supabase.from('items').insert(felt).select('id').single();
      if (error) throw error;
      // Tingen er lagret. Feiler blokkeringene, kan de legges til senere.
      let blokkFeil = false;
      if (!redigerId && blokker.length > 0) {
        const { error: bf } = await supabase
          .from('item_blocks')
          .insert(blokker.map((b) => ({ item_id: lagret.id, start_date: b.start, end_date: b.end })));
        blokkFeil = !!bf;
      }
      // Slett bilder som ble fjernet under redigering.
      await slettBilder(opprinnelige.filter((s) => !stier.includes(s)));
      setForhand(false);
      if (redigerId) {
        router.back();
      } else {
        nullstill();
        setLagtUt({ blokkFeil });
      }
    } catch {
      setForhand(false);
      // Rydd opp bilder som ble lastet opp før feilen.
      await slettBilder(opplastet);
      setFeil(tekst.felles.noeGikkGalt);
    } finally {
      setBusy(false);
    }
  }

  const alleVilkar = [...tekst.leggUt.standardVilkar, ...egneVilkar];

  // Bekreftelse etter at tingen er lagt ut.
  if (lagtUt) {
    return (
      <Kvittering
        tittel={tekst.leggUt.deltTittel}
        tekst={lagtUt.blokkFeil ? `${tekst.leggUt.deltTekst} ${tekst.leggUt.blokkFeil}` : tekst.leggUt.deltTekst}
        knapp={tekst.leggUt.seISkapet}
        onKnapp={() => {
          setLagtUt(null);
          router.navigate('/profil');
        }}
        ekstraKnapp={tekst.leggUt.leggUtMer}
        onEkstraKnapp={() => setLagtUt(null)}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.flex, { backgroundColor: t.bg }]}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.container, { paddingTop: redigerId ? 16 : insets.top + 16 }]}
        keyboardShouldPersistTaps="handled"
      >
        {!redigerId && <Text style={[styles.title, { color: t.accent }]}>{tekst.leggUt.tittel}</Text>}

        <View style={styles.photos}>
          {bilder.length < MAKS_BILDER && (
            <Pressable
              onPress={leggTilBilder}
              accessibilityRole="button"
              style={({ pressed }) => [
                bilder.length === 0 ? styles.addBig : styles.photo,
                styles.add,
                { borderColor: t.muted, backgroundColor: t.surface, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <Ionicons name="camera-outline" size={bilder.length === 0 ? 30 : 24} color={t.accent} />
              {bilder.length === 0 && (
                <Text style={[styles.addText, { color: t.accent }]}>{tekst.leggUt.leggTilBilder}</Text>
              )}
            </Pressable>
          )}
          {bilder.map(({ uri }) => (
            <View key={uri} style={styles.photo}>
              <Image source={{ uri }} style={styles.photoImage} />
              <Pressable
                onPress={() => setBilder((b) => b.filter((x) => x.uri !== uri))}
                accessibilityLabel={tekst.leggUt.fjernBilde}
                hitSlop={8}
                style={[styles.remove, { backgroundColor: t.surface }]}
              >
                <Ionicons name="close" size={14} color={t.text} />
              </Pressable>
            </View>
          ))}
        </View>

        <Felt t={t} label={tekst.leggUt.hva} obligatorisk>
          <Input
            t={t}
            value={tittel}
            onChangeText={(v) => {
              setTittel(v);
              if (v.trim()) setManglerTittel(false);
            }}
            placeholder={tekst.leggUt.hvaPlassholder}
            maxLength={80}
            mangler={manglerTittel}
          />
          {manglerTittel && <Text style={[styles.mangler, { color: t.feil }]}>{tekst.leggUt.manglerTittel}</Text>}
        </Felt>

        <Felt t={t} label={tekst.leggUt.kategori}>
          <View style={styles.chips}>
            {KATEGORIER.map((k) => (
              <Chip key={k} t={t} label={tekst.leggUt.kategorier[k]} valgt={k === kategori} onPress={() => {
                  // Faste størrelser gjelder bare én kategori.
                  if (k !== kategori) setStorrelser([]);
                  setKategori(k);
                }} />
            ))}
          </View>
        </Felt>

        <Felt t={t} label={tekst.leggUt.storrelse} hjelp={faste.length > 0 ? tekst.leggUt.storrelseHjelp : undefined}>
          <View style={styles.chips}>
            {faste.map((s) => (
              <Chip key={s} t={t} label={s} valgt={storrelser.includes(s)} onPress={() => veksleStorrelse(s)} />
            ))}
            {visEgenStorrelse ? (
              <TextInput
                value={egenStorrelse}
                onChangeText={setEgenStorrelse}
                onBlur={() => !egenStorrelse.trim() && setVisEgenStorrelse(false)}
                autoFocus={!egenStorrelse}
                maxLength={30}
                placeholder={tekst.leggUt.egendefinertPlassholder}
                placeholderTextColor={t.muted}
                accessibilityLabel={tekst.leggUt.egendefinertPlassholder}
                returnKeyType="done"
                style={[styles.chip, styles.chipInput, { borderColor: t.accent, color: t.text }]}
              />
            ) : (
              <Chip t={t} label={tekst.leggUt.egendefinert} stiplet onPress={() => setVisEgenStorrelse(true)} />
            )}
          </View>
        </Felt>

        <Felt t={t} label={tekst.leggUt.merke}>
          <Input t={t} value={merke} onChangeText={setMerke} placeholder={tekst.leggUt.valgfritt} maxLength={60} />
        </Felt>

        <Felt t={t} label={tekst.leggUt.bemerkninger}>
          <Input
            t={t}
            value={notater}
            onChangeText={setNotater}
            placeholder={tekst.leggUt.bemerkningerPlassholder}
            maxLength={1000}
            multiline
          />
        </Felt>

        <Felt t={t} label={tekst.leggUt.maksLanetid} hjelp={tekst.leggUt.maksHjelp}>
          <View style={styles.chips}>
            {tekst.leggUt.lanetider.map((v) => (
              <Chip
                key={v.label}
                t={t}
                label={v.label}
                valgt={v.dager === maksDager}
                onPress={() => setMaksDager(v.dager)}
              />
            ))}
          </View>
        </Felt>

        <Felt t={t} label={tekst.blokker.tittel} hjelp={tekst.leggUt.blokkHjelp}>
          {redigerId ? (
            <View style={styles.chips}>
              <Chip t={t} label={tekst.leggUt.velgDatoer} stiplet onPress={() => router.push(`/blokker/${redigerId}`)} />
            </View>
          ) : (
            <>
              <View style={styles.chips}>
                {blokker.map((b, i) => (
                  <Chip
                    key={`${b.start}-${i}`}
                    t={t}
                    label={`${periode(b.start, b.end)}  ×`}
                    valgt
                    onPress={() => setBlokker(blokker.filter((_, j) => j !== i))}
                  />
                ))}
                {!visKalender && (
                  <Chip t={t} label={tekst.leggUt.velgDatoer} stiplet onPress={() => setVisKalender(true)} />
                )}
              </View>
              {visKalender && (
                <>
                  <Kalender
                    start={blokkStart}
                    slutt={blokkSlutt}
                    opptatt={blokker}
                    onVelg={(a, b) => {
                      setBlokkStart(a);
                      setBlokkSlutt(b);
                    }}
                  />
                  <View style={styles.chips}>
                    <Chip
                      t={t}
                      label={tekst.ting.avbryt}
                      onPress={() => {
                        setVisKalender(false);
                        setBlokkStart(null);
                        setBlokkSlutt(null);
                      }}
                    />
                    {blokkStart && (
                      <Chip
                        t={t}
                        label={`${tekst.blokker.lagre} ${periode(blokkStart, blokkSlutt ?? blokkStart)}`}
                        valgt
                        onPress={() => {
                          setBlokker([...blokker, { start: blokkStart, end: blokkSlutt ?? blokkStart }]);
                          setBlokkStart(null);
                          setBlokkSlutt(null);
                          setVisKalender(false);
                        }}
                      />
                    )}
                  </View>
                </>
              )}
            </>
          )}
        </Felt>

        <Felt t={t} label={tekst.leggUt.vilkar} hjelp={tekst.leggUt.vilkarHjelp}>
          <View style={styles.chips}>
            {alleVilkar.map((v) => (
              <Chip key={v} t={t} label={v} valgt={vilkar.includes(v)} onPress={() => veksleVilkar(v)} />
            ))}
            {nyttVilkar === null ? (
              <Chip t={t} label={tekst.leggUt.egetVilkar} stiplet onPress={() => setNyttVilkar('')} />
            ) : (
              <TextInput
                value={nyttVilkar}
                onChangeText={setNyttVilkar}
                onSubmitEditing={lagreEgetVilkar}
                onBlur={lagreEgetVilkar}
                autoFocus
                maxLength={60}
                placeholder={tekst.leggUt.egetVilkarPlassholder}
                placeholderTextColor={t.muted}
                returnKeyType="done"
                style={[styles.chip, styles.chipInput, { borderColor: t.accent, color: t.text }]}
              />
            )}
          </View>
        </Felt>

        {feil && <Text style={[styles.feil, { color: t.text }]}>{feil}</Text>}

        <Pressable
          onPress={forhandsvis}
          disabled={busy}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
          ]}
        >
          {busy ? (
            <View style={styles.busyRow}>
              <ActivityIndicator color={t.onFill} />
              <Text style={[styles.buttonText, { color: t.onFill }]}>{tekst.leggUt.laster}</Text>
            </View>
          ) : (
            <Text style={[styles.buttonText, { color: t.onFill }]}>{tekst.leggUt.forhandsvis}</Text>
          )}
        </Pressable>
      </ScrollView>


      <Modal visible={forhand} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setForhand(false)}>
        <View style={[styles.flex, { backgroundColor: t.bg }]}>
          <Text style={[styles.forhandTittel, { color: t.muted, borderBottomColor: t.border }]}>
            {tekst.leggUt.forhandTittel}
          </Text>
          <TingVisning
            ting={{
              bilder: bilder.map((b) => b.uri),
              tittel: tittel.trim(),
              kategori,
              storrelse: storrelse || null,
              merke: merke.trim() || null,
              notater: notater.trim() || null,
              vilkar: maksDager ? [tekst.leggUt.maksTekst(maksDager), ...vilkar] : vilkar,
              eierNavn: `@${username ?? ''}`,
            }}
          />
          <View style={[styles.footer, styles.footerRow, { borderTopColor: t.border }]}>
            <Pressable
              onPress={() => setForhand(false)}
              disabled={busy}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                styles.outlineButton,
                { borderColor: t.border, transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}
            >
              <Text style={[styles.buttonText, { color: t.text }]}>{tekst.leggUt.endreMer}</Text>
            </Pressable>
            <Pressable
              onPress={publiser}
              disabled={busy}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                styles.flex,
                { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
              ]}
            >
              {busy ? (
                <ActivityIndicator color={t.onFill} />
              ) : (
                <Text style={[styles.buttonText, { color: t.onFill }]}>
                  {redigerId ? tekst.leggUt.lagreEndringer : tekst.leggUt.del}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function Felt({
  t,
  label,
  hjelp,
  obligatorisk,
  children,
}: {
  t: Theme;
  label: string;
  hjelp?: string;
  obligatorisk?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View>
      <Text style={[styles.label, { color: t.text }]}>
        {label}
        {obligatorisk && (
          <Text accessibilityLabel={tekst.leggUt.obligatorisk} style={{ color: t.accent }}>
            {' *'}
          </Text>
        )}
      </Text>
      {hjelp && <Text style={[styles.hjelp, { color: t.muted }]}>{hjelp}</Text>}
      {children}
    </View>
  );
}

function Input({
  t,
  multiline,
  mangler,
  ...props
}: { t: Theme; multiline?: boolean; mangler?: boolean } & React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      {...props}
      multiline={multiline}
      placeholderTextColor={t.muted}
      accessibilityLabel={props.placeholder}
      style={[
        styles.input,
        multiline && styles.multiline,
        { backgroundColor: t.surface, borderColor: t.border, color: t.text },
        mangler && { borderColor: t.feil, borderWidth: 2 },
      ]}
    />
  );
}

function Chip({
  t,
  label,
  valgt,
  stiplet,
  onPress,
}: {
  t: Theme;
  label: string;
  valgt?: boolean;
  stiplet?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!valgt }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: valgt ? t.fill : 'transparent',
          borderColor: valgt ? t.fill : stiplet ? t.muted : t.border,
          borderStyle: stiplet ? 'dashed' : 'solid',
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <Text style={[styles.chipText, { color: valgt ? t.onFill : stiplet ? t.accent : t.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { paddingHorizontal: 20, paddingBottom: 24, gap: 24 },
  title: { fontFamily: logoFont, fontWeight: 'normal', fontSize: 28, lineHeight: 40 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  add: { borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 8 },
  addBig: { width: '100%', height: 200, borderRadius: 18 },
  addText: { fontSize: 14, fontWeight: '500' },
  photo: { width: '31.5%', aspectRatio: 1, borderRadius: 14 },
  photoImage: { width: '100%', height: '100%', borderRadius: 14 },
  remove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 15, fontWeight: '600', marginBottom: 8 },
  mangler: { fontSize: 13, marginTop: 6 },
  hjelp: { fontSize: 13, marginTop: -4, marginBottom: 10 },
  input: { height: 50, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, fontSize: 15 },
  multiline: { height: 96, paddingTop: 12, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, justifyContent: 'center' },
  chipInput: { minWidth: 160, fontSize: 14 },
  chipText: { fontSize: 14, fontWeight: '500' },
  feil: { fontSize: 14, textAlign: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 24, borderTopWidth: 1 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  busyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  footerRow: { flexDirection: 'row', gap: 10, paddingBottom: 32 },
  outlineButton: { borderWidth: 1, paddingHorizontal: 20 },
  forhandTittel: { fontSize: 13, fontWeight: '600', textAlign: 'center', paddingVertical: 14, borderBottomWidth: 1 },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
