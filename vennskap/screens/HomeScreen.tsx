import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tekst';
import { router, useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { logoFont, useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { bildeLenker } from '../lib/bilder';
import BildeKarusell from '../components/BildeKarusell';
import { fraDato } from '../lib/datoer';

const KATEGORIER = ['klaer', 'sko', 'accessories', 'annet'] as const;
type Kategori = (typeof KATEGORIER)[number];

const SORTERINGER = ['nyeste', 'ledig', 'venn'] as const;
type Sortering = (typeof SORTERINGER)[number];

type FeedTing = {
  id: string;
  title: string;
  size: string | null;
  category: Kategori;
  image_paths: string[];
  owner_id: string;
};

// Feed: vennenes ting, nyeste først. Tilgangsreglene sørger for at
// bare venners ting kommer med.
export default function HomeScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const myId = session?.user.id;

  const [ting, setTing] = useState<FeedTing[]>([]);
  const [navn, setNavn] = useState<Record<string, string>>({});
  const [lenker, setLenker] = useState<Record<string, string>>({});
  const [utlant, setUtlant] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<Kategori | null>(null);
  const [sortering, setSortering] = useState<Sortering>('nyeste');
  const [laster, setLaster] = useState(false);

  const hent = useCallback(async () => {
    if (!myId) return;
    const { data } = await supabase
      .from('items')
      .select('id, title, size, category, image_paths, owner_id')
      .neq('owner_id', myId)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(100);
    const liste = (data ?? []) as FeedTing[];
    setTing(liste);

    const eiere = [...new Set(liste.map((x) => x.owner_id))];
    if (eiere.length > 0) {
      const { data: p } = await supabase.from('profiles').select('id, username, display_name').in('id', eiere);
      const kart: Record<string, string> = {};
      for (const r of p ?? []) kart[r.id] = r.display_name?.split(' ')[0] ?? `@${r.username}`;
      setNavn(kart);
    }
    const [l, { data: ute }] = await Promise.all([
      bildeLenker(liste.flatMap((x) => x.image_paths)),
      supabase.rpc('items_lent_now', { p_items: liste.map((x) => x.id) }),
    ]);
    setLenker(l);
    const kart: Record<string, string> = {};
    for (const u of ute ?? []) kart[u.item_id] = u.end_date;
    setUtlant(kart);
  }, [myId]);

  useFocusEffect(
    useCallback(() => {
      hent();
    }, [hent]),
  );

  async function oppdater() {
    setLaster(true);
    await hent();
    setLaster(false);
  }

  const filtrert = filter ? ting.filter((x) => x.category === filter) : ting;
  // Listen kommer nyeste først. Sorteringene under bevarer det innenfor hver gruppe.
  const synlige =
    sortering === 'ledig'
      ? [
          ...filtrert.filter((x) => !utlant[x.id]),
          ...filtrert.filter((x) => utlant[x.id]).sort((a, b) => utlant[a.id].localeCompare(utlant[b.id])),
        ]
      : sortering === 'venn'
        ? [...filtrert].sort((a, b) => (navn[a.owner_id] ?? '').localeCompare(navn[b.owner_id] ?? '', 'nb'))
        : filtrert;

  function velgSortering() {
    Alert.alert(
      tekst.hjem.sorter,
      undefined,
      SORTERINGER.map((s) => ({ text: tekst.hjem.sortering[s], onPress: () => setSortering(s) })),
      { cancelable: true },
    );
  }
  const chips: { key: Kategori | null; label: string }[] = [
    { key: null, label: tekst.hjem.alle },
    ...KATEGORIER.map((k) => ({ key: k, label: tekst.leggUt.kategorier[k] })),
  ];

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 12 }, ting.length === 0 && styles.fyll]}
      refreshControl={<RefreshControl refreshing={laster} onRefresh={oppdater} tintColor={t.muted} />}
    >
      <Text style={[styles.logo, { color: t.accent }]}>vennskap</Text>

      <View>
        <Text style={[styles.title, { color: t.text }]}>
          {tekst.hjem.tittelStart}
          <Text style={[styles.titleLogo, { color: t.accent }]}>{tekst.hjem.tittelLogo}</Text>
        </Text>
        {ting.length > 0 && (
          <View style={styles.subRad}>
            <Text style={[styles.sub, styles.flex, { color: t.muted }]}>{tekst.hjem.antall(ting.length)}</Text>
            {ting.length > 1 && (
              <Pressable
                onPress={velgSortering}
                accessibilityRole="button"
                accessibilityLabel={`${tekst.hjem.sorter}: ${tekst.hjem.sortering[sortering]}`}
                hitSlop={8}
                style={({ pressed }) => [styles.sorter, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}
              >
                <Ionicons name="swap-vertical" size={15} color={t.accent} />
                <Text style={[styles.sorterTekst, { color: t.accent }]}>{tekst.hjem.sortering[sortering]}</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>

      {ting.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipRow}>
          {chips.map((c) => {
            const valgt = c.key === filter;
            return (
              <Pressable
                key={c.label}
                onPress={() => setFilter(c.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: valgt }}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    backgroundColor: valgt ? t.fill : 'transparent',
                    borderColor: valgt ? t.fill : t.border,
                    transform: [{ scale: pressed ? 0.95 : 1 }],
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: valgt ? t.onFill : t.text }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {synlige.length === 0 ? (
        ting.length === 0 ? (
          // Midt på skjermen når ingen venner har lagt ut noe.
          <View style={styles.midt}>
            <Text style={[styles.tom, styles.ingenMarg, { color: t.muted }]}>{tekst.hjem.antall(0)}</Text>
          </View>
        ) : (
          <Text style={[styles.tom, { color: t.muted }]}>{tekst.hjem.tomKategori}</Text>
        )
      ) : (
        <View style={styles.grid}>
          {synlige.map((x) => (
            <Pressable key={x.id} onPress={() => router.push(`/ting/${x.id}`)} style={styles.kort}>
              <BildeKarusell
                uris={x.image_paths.map((s) => lenker[s]).filter(Boolean)}
                style={[styles.bilde, { backgroundColor: t.accentSoft }, !!utlant[x.id] && { opacity: 0.5 }]}
                onPress={() => router.push(`/ting/${x.id}`)}
              />
              <Text
                pointerEvents="none"
                style={[
                  styles.merke,
                  utlant[x.id]
                    ? { backgroundColor: t.surface, color: t.muted }
                    : { backgroundColor: t.accentSoft, color: t.accent },
                ]}
              >
                {utlant[x.id]
                  ? tekst.lan.utlantTil(fraDato(utlant[x.id]).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' }))
                  : tekst.lan.ledig}
              </Text>
              <Text numberOfLines={1} style={[styles.navn, { color: t.text }]}>
                {x.title}
              </Text>
              <Text numberOfLines={1} style={[styles.eier, { color: t.muted }]}>
                {[navn[x.owner_id], x.size].filter(Boolean).join(' · ')}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 32, gap: 18 },
  logo: { fontFamily: logoFont, fontSize: 26, lineHeight: 34 },
  title: { fontSize: 28, fontWeight: '600', lineHeight: 40, letterSpacing: -0.5 },
  titleLogo: { fontFamily: logoFont, fontWeight: 'normal', letterSpacing: 0 },
  sub: { fontSize: 15 },
  subRad: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  flex: { flex: 1 },
  sorter: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sorterTekst: { fontSize: 14, fontWeight: '600' },
  chipRow: { marginHorizontal: -20 },
  chips: { gap: 8, paddingHorizontal: 20 },
  chip: { height: 36, paddingHorizontal: 16, borderRadius: 18, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontSize: 14, fontWeight: '500' },
  tom: { fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 24 },
  fyll: { flexGrow: 1 },
  midt: { flex: 1, justifyContent: 'center', paddingBottom: 60 },
  ingenMarg: { marginTop: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 20 },
  kort: { width: '47%' },
  bilde: { width: '100%', aspectRatio: 4 / 5, borderRadius: 16, overflow: 'hidden' },
  merke: {
    position: 'absolute',
    left: 10,
    top: 10,
    fontSize: 12,
    fontWeight: '600',
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 10,
    overflow: 'hidden',
  },
  navn: { fontSize: 15, fontWeight: '600', marginTop: 10 },
  eier: { fontSize: 13, marginTop: 2 },
});
