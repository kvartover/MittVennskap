import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tekst';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { bildeLenker } from '../lib/bilder';
import TingRutenett, { type Ting } from '../components/TingRutenett';

type Profil = { username: string; display_name: string | null; bio: string | null };

// En venns profil. Tilgangsreglene sørger for at bare venner får se den.
export default function VenneprofilScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [profil, setProfil] = useState<Profil | null | undefined>(undefined);
  const [ting, setTing] = useState<Ting[]>([]);
  const [lenker, setLenker] = useState<Record<string, string>>({});
  const [utlant, setUtlant] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [p, x] = await Promise.all([
          supabase.from('profiles').select('username, display_name, bio').eq('id', id).maybeSingle(),
          supabase
            .from('items')
            .select('id, title, image_paths')
            .eq('owner_id', id)
            .eq('is_active', true)
            .order('created_at', { ascending: false }),
        ]);
        setProfil(p.data ?? null);
        setTing(x.data ?? []);
        const [l, { data: ute }] = await Promise.all([
          bildeLenker((x.data ?? []).flatMap((i) => i.image_paths)),
          supabase.rpc('items_lent_now', { p_items: (x.data ?? []).map((i) => i.id) }),
        ]);
        setLenker(l);
        setUtlant(new Set((ute ?? []).map((u: { item_id: string }) => u.item_id)));
      })();
    }, [id]),
  );

  const tilbake = (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel={tekst.ting.tilbake}
      style={({ pressed }) => [styles.tilbake, { transform: [{ scale: pressed ? 0.9 : 1 }] }]}
    >
      <Ionicons name="chevron-back" size={24} color={t.text} />
    </Pressable>
  );

  if (profil === undefined) {
    return (
      <View style={[styles.senter, { backgroundColor: t.bg }]}>
        <ActivityIndicator color={t.muted} />
      </View>
    );
  }

  if (profil === null) {
    return (
      <View style={[styles.flex, { backgroundColor: t.bg, paddingTop: insets.top + 8, paddingHorizontal: 12 }]}>
        {tilbake}
        <Text style={[styles.tom, { color: t.muted }]}>{tekst.venneprofil.ikkeTilgang}</Text>
      </View>
    );
  }

  const navn = profil.display_name ?? `@${profil.username}`;
  const kortNavn = profil.display_name?.split(' ')[0] ?? `@${profil.username}`;

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={[styles.container, { paddingTop: insets.top + 8 }]}>
      {tilbake}

      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: t.accentSoft }]}>
          <Text style={[styles.avatarText, { color: t.accent }]}>
            {navn.replace('@', '').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.name, { color: t.text }]}>{navn}</Text>
        {profil.display_name && <Text style={[styles.username, { color: t.muted }]}>@{profil.username}</Text>}
        {profil.bio && <Text style={[styles.bio, { color: t.text }]}>{profil.bio}</Text>}
      </View>

      <Text style={[styles.h2, { color: t.text }]}>{tekst.venneprofil.skap(kortNavn)}</Text>
      {ting.length === 0 ? (
        <Text style={[styles.tom, { color: t.muted }]}>{tekst.venneprofil.tomtSkap}</Text>
      ) : (
        <TingRutenett ting={ting} lenker={lenker} utlant={utlant} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  senter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingHorizontal: 20, paddingBottom: 32, gap: 18 },
  tilbake: { width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', gap: 6 },
  avatar: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  avatarText: { fontSize: 32, fontWeight: '600' },
  name: { fontSize: 24, fontWeight: '600', letterSpacing: -0.4 },
  username: { fontSize: 14 },
  bio: { fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 4, paddingHorizontal: 12 },
  h2: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  tom: { fontSize: 15, textAlign: 'center', marginTop: 16 },
});
