import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { bildeLenker } from '../lib/bilder';
import BildeKarusell from '../components/BildeKarusell';

type Ting = { id: string; title: string; image_paths: string[] };

export default function ProfileScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { session, username } = useSession();
  const userId = session?.user.id;

  const [fulltNavn, setFulltNavn] = useState<string | null>(null);
  const [bio, setBio] = useState<string | null>(null);
  const [skap, setSkap] = useState<Ting[]>([]);
  const [utlant, setUtlant] = useState<Ting[]>([]);
  const [antallVenner, setAntallVenner] = useState(0);
  const [antallLan, setAntallLan] = useState(0);
  const [fane, setFane] = useState<'skap' | 'ute'>('skap');
  const [lenker, setLenker] = useState<Record<string, string>>({});

  // Hent på nytt hver gang fanen åpnes, så tallene er oppdaterte.
  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      (async () => {
        const [profil, ting, venner, lan, ute] = await Promise.all([
          supabase.from('profiles').select('display_name, bio').eq('id', userId).single(),
          supabase.from('items').select('id, title, image_paths').eq('owner_id', userId).eq('is_active', true),
          supabase.from('friendships').select('id', { count: 'exact', head: true }).eq('status', 'accepted'),
          supabase.from('loans').select('id', { count: 'exact', head: true }).in('status', ['active', 'returned']),
          supabase.from('loans').select('items(id, title, image_paths)').eq('owner_id', userId).eq('status', 'active'),
        ]);
        setFulltNavn(profil.data?.display_name ?? null);
        setBio(profil.data?.bio ?? null);
        setSkap(ting.data ?? []);
        setAntallVenner(venner.count ?? 0);
        setAntallLan(lan.count ?? 0);
        const utlantListe: Ting[] = (ute.data ?? []).flatMap((l: any) => (l.items ? [l.items] : []));
        setUtlant(utlantListe);
        // Alle bildene, som midlertidige private lenker.
        const alleBilder = [...(ting.data ?? []), ...utlantListe].flatMap((x) => x.image_paths);
        setLenker(await bildeLenker([...new Set(alleBilder)]));
      })();
    }, [userId]),
  );

  const visning = fane === 'skap' ? skap : utlant;
  const tittel = fulltNavn ?? `@${username}`;
  const forbokstav = (fulltNavn ?? username ?? '?').charAt(0).toUpperCase();

  const tall = [
    { verdi: skap.length, tekst: tekst.profil.ting },
    { verdi: antallVenner, tekst: tekst.profil.venner },
    { verdi: antallLan, tekst: tekst.profil.lan },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 8 }]}
    >
      <View style={styles.topRow}>
        <Pressable
          onPress={() => router.push('/innstillinger')}
          accessibilityRole="button"
          accessibilityLabel={tekst.profil.innstillinger}
          style={({ pressed }) => [styles.iconButton, { transform: [{ scale: pressed ? 0.9 : 1 }] }]}
        >
          <Ionicons name="options-outline" size={24} color={t.text} />
        </Pressable>
      </View>

      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: t.accentSoft }]}>
          <Text style={[styles.avatarText, { color: t.accent }]}>{forbokstav}</Text>
        </View>
        <Text style={[styles.name, { color: t.text }]}>{tittel}</Text>
        {fulltNavn && <Text style={[styles.username, { color: t.muted }]}>@{username}</Text>}
        {bio && <Text style={[styles.bio, { color: t.text }]}>{bio}</Text>}
        <View style={styles.privateRow}>
          <Ionicons name="lock-closed-outline" size={13} color={t.muted} />
          <Text style={[styles.small, { color: t.muted }]}>{tekst.profil.privat}</Text>
        </View>
      </View>

      <View style={[styles.stats, { backgroundColor: t.surface, borderColor: t.border }]}>
        {tall.map((s, i) => (
          <View
            key={s.tekst}
            style={[styles.stat, i === 1 && { borderLeftWidth: 1, borderRightWidth: 1, borderColor: t.border }]}
          >
            <Text style={[styles.statValue, { color: t.text }]}>{s.verdi}</Text>
            <Text style={[styles.statLabel, { color: t.muted }]}>{s.tekst}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.segment, { backgroundColor: t.border }]}>
        {(['skap', 'ute'] as const).map((f) => {
          const valgt = f === fane;
          return (
            <Pressable
              key={f}
              onPress={() => setFane(f)}
              accessibilityRole="tab"
              accessibilityState={{ selected: valgt }}
              style={[styles.segmentButton, valgt && { backgroundColor: t.surface }]}
            >
              <Text style={[styles.segmentText, { color: valgt ? t.text : t.muted }]}>
                {f === 'skap' ? tekst.profil.mittSkap : tekst.profil.lantUt}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {visning.length === 0 ? (
        <Text style={[styles.empty, { color: t.muted }]}>
          {fane === 'skap' ? tekst.profil.tomtSkap : tekst.profil.ingenUtlant}
        </Text>
      ) : (
        <View style={styles.grid}>
          {visning.map((ting) => (
            <View key={ting.id} style={[styles.tile, { backgroundColor: t.accentSoft }]}>
              <BildeKarusell
                uris={ting.image_paths.map((s) => lenker[s]).filter(Boolean)}
                style={StyleSheet.absoluteFill}
                onPress={() => router.push(`/ting/${ting.id}`)}
                smaPrikker
              />
              <Text pointerEvents="none" numberOfLines={1} style={[styles.tileLabel, { backgroundColor: t.surface, color: t.text }]}>
                {ting.title}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 32, gap: 22 },
  topRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', gap: 6 },
  avatar: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  avatarText: { fontSize: 32, fontWeight: '600' },
  name: { fontSize: 24, fontWeight: '600', letterSpacing: -0.4 },
  username: { fontSize: 14 },
  bio: { fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 4, paddingHorizontal: 12 },
  privateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  small: { fontSize: 13 },
  stats: { flexDirection: 'row', paddingVertical: 14, borderRadius: 18, borderWidth: 1 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '600' },
  statLabel: { fontSize: 12, marginTop: 2 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 14 },
  segmentButton: { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentText: { fontSize: 14, fontWeight: '600' },
  empty: { fontSize: 15, textAlign: 'center', marginTop: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { width: '31.5%', aspectRatio: 4 / 5, borderRadius: 14, justifyContent: 'flex-end', padding: 6, overflow: 'hidden' },
  tileLabel: { fontSize: 11, fontWeight: '500', paddingVertical: 3, paddingHorizontal: 7, borderRadius: 8, overflow: 'hidden' },
});
