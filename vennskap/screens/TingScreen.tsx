import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { bildeLenker, slettBilder } from '../lib/bilder';
import TingVisning, { type TingData } from '../components/TingVisning';

export default function TingScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useSession();
  const myId = session?.user.id;

  const [ting, setTing] = useState<TingData | null>(null);
  const [stier, setStier] = useState<string[]>([]);
  const [egen, setEgen] = useState(false);
  const [finnes, setFinnes] = useState(true);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { data } = await supabase.from('items').select('*').eq('id', id).maybeSingle();
        if (!data) return setFinnes(false);

        const minTing = data.owner_id === myId;
        let eierNavn = tekst.ting.deg;
        if (!minTing) {
          const { data: p } = await supabase
            .from('profiles')
            .select('username, display_name')
            .eq('id', data.owner_id)
            .maybeSingle();
          eierNavn = p?.display_name ?? `@${p?.username ?? ''}`;
        }
        const lenker = await bildeLenker(data.image_paths);
        setEgen(minTing);
        setStier(data.image_paths);
        setTing({
          bilder: data.image_paths.map((s: string) => lenker[s]).filter(Boolean),
          tittel: data.title,
          kategori: data.category,
          storrelse: data.size,
          merke: data.brand,
          notater: data.notes,
          vilkar: data.terms,
          eierNavn,
          lagtUt: data.created_at,
        });
      })();
    }, [id, myId]),
  );

  async function slett() {
    // Ikke slett ting som er lånt ut eller har en åpen forespørsel.
    const { count } = await supabase
      .from('loans')
      .select('id', { count: 'exact', head: true })
      .eq('item_id', id)
      .in('status', ['requested', 'accepted', 'active']);
    if (count) return Alert.alert(tekst.ting.kanIkkeSlette);

    Alert.alert(tekst.ting.slettTittel, tekst.ting.slettTekst, [
      { text: tekst.ting.avbryt, style: 'cancel' },
      {
        text: tekst.ting.slett,
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          const { error } = await supabase.from('items').delete().eq('id', id);
          if (error) {
            setBusy(false);
            return Alert.alert(tekst.felles.noeGikkGalt);
          }
          await slettBilder(stier);
          router.back();
        },
      },
    ]);
  }

  if (!finnes) {
    return (
      <View style={[styles.senter, { backgroundColor: t.bg }]}>
        <Text style={{ color: t.muted }}>{tekst.ting.ikkeFunnet}</Text>
      </View>
    );
  }
  if (!ting) {
    return (
      <View style={[styles.senter, { backgroundColor: t.bg }]}>
        <ActivityIndicator color={t.muted} />
      </View>
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: t.bg }]}>
      <TingVisning ting={ting} onTilbake={() => router.back()} />
      {egen && (
        <View style={[styles.footer, { borderTopColor: t.border }]}>
          <Pressable
            onPress={slett}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              { borderWidth: 1, borderColor: t.border, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <Text style={[styles.buttonText, { color: t.text }]}>{tekst.ting.slett}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push(`/rediger/${id}`)}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              styles.flex,
              { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <Text style={[styles.buttonText, { color: t.onFill }]}>{tekst.ting.rediger}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  senter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, borderTopWidth: 1 },
  button: { height: 54, paddingHorizontal: 24, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
