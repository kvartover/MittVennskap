import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tekst';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { bildeLenker, slettBilder } from '../lib/bilder';
import TingVisning, { type TingData } from '../components/TingVisning';
import { fraDato } from '../lib/datoer';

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
  const [utlantTil, setUtlantTil] = useState<string | null>(null);
  const [lanerNavn, setLanerNavn] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const { data } = await supabase.from('items').select('*').eq('id', id).maybeSingle();
        if (!data) return setFinnes(false);

        const minTing = data.owner_id === myId;
        let eierNavn = tekst.ting.deg;
        const { data: p } = await supabase
          .from('profiles')
          .select('username, display_name, avatar_path')
          .eq('id', data.owner_id)
          .maybeSingle();
        if (!minTing) eierNavn = p?.display_name ?? `@${p?.username ?? ''}`;
        const eierAvatar = p?.avatar_path ?? null;
        const [lenker, { data: ute }] = await Promise.all([
          bildeLenker(data.image_paths),
          supabase.rpc('items_lent_now', { p_items: [id] }),
        ]);
        setUtlantTil(ute?.[0]?.end_date ?? null);
        // Egen ting som er lånt ut: vis hvem som har den (bare eieren ser dette).
        setLanerNavn(null);
        if (minTing && ute?.[0]) {
          const { data: lan } = await supabase
            .from('loans')
            .select('borrower_id')
            .eq('item_id', id)
            .eq('status', 'active')
            .maybeSingle();
          if (lan) {
            const { data: p } = await supabase
              .from('profiles')
              .select('username, display_name')
              .eq('id', lan.borrower_id)
              .maybeSingle();
            setLanerNavn(p?.display_name?.split(' ')[0] ?? (p ? `@${p.username}` : null));
          }
        }
        setEgen(minTing);
        setStier(data.image_paths);
        setTing({
          bilder: data.image_paths.map((s: string) => lenker[s]).filter(Boolean),
          tittel: data.title,
          kategori: data.category,
          storrelse: data.size,
          merke: data.brand,
          notater: data.notes,
          vilkar: data.max_days ? [tekst.leggUt.maksTekst(data.max_days), ...data.terms] : data.terms,
          eierNavn,
          eierAvatar,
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
      <TingVisning
        ting={ting}
        onTilbake={() => router.back()}
        status={
          utlantTil
            ? {
                tekst: lanerNavn
                  ? tekst.lan.utlantAvDeg(lanerNavn, fraDato(utlantTil).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' }))
                  : tekst.lan.utlantTil(fraDato(utlantTil).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' })),
                ledig: false,
              }
            : { tekst: tekst.lan.ledig, ledig: true }
        }
      />
      {!egen && (
        <View style={[styles.footer, { borderTopColor: t.border }]}>
          <Pressable
            onPress={() => router.push(`/lane/${id}`)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              styles.flex,
              { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <Text style={[styles.buttonText, { color: t.onFill }]}>{tekst.lan.vilLane}</Text>
          </Pressable>
        </View>
      )}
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
            onPress={() => router.push(`/blokker/${id}`)}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel={tekst.ting.blokker}
            style={({ pressed }) => [
              styles.button,
              styles.ikonKnapp,
              { borderWidth: 1, borderColor: t.border, transform: [{ scale: pressed ? 0.96 : 1 }] },
            ]}
          >
            <Ionicons name="calendar-outline" size={22} color={t.text} />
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
  ikonKnapp: { width: 54, paddingHorizontal: 0 },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
