import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '../components/Tekst';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { logoFont, useTheme, type Theme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import ProfilBilde from '../components/Avatar';

type Vennskap = {
  id: string;
  other_id: string;
  username: string;
  display_name: string | null;
  status: 'pending' | 'accepted';
  incoming: boolean;
};

type Treff = { id: string; username: string } | 'ingen' | null;

export default function FriendsScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const myId = session?.user.id;

  const [liste, setListe] = useState<Vennskap[]>([]);
  const [antallTing, setAntallTing] = useState<Record<string, number>>({});
  const [avatarer, setAvatarer] = useState<Record<string, string | null>>({});
  const [sok, setSok] = useState('');
  const [treff, setTreff] = useState<Treff>(null);
  const [busy, setBusy] = useState(false);
  const [laster, setLaster] = useState(false);

  const hent = useCallback(async () => {
    const { data } = await supabase.rpc('my_friendships');
    const rader = (data ?? []) as Vennskap[];
    setListe(rader);

    const venneIder = rader.filter((r) => r.status === 'accepted').map((r) => r.other_id);
    if (venneIder.length === 0) {
      setAntallTing({});
      setAvatarer({});
      return;
    }
    const [{ data: ting }, { data: profiler }] = await Promise.all([
      supabase.from('items').select('owner_id').in('owner_id', venneIder).eq('is_active', true),
      supabase.from('profiles').select('id, avatar_path').in('id', venneIder),
    ]);
    setAvatarer(Object.fromEntries((profiler ?? []).map((p) => [p.id, p.avatar_path])));
    const telling: Record<string, number> = {};
    for (const rad of ting ?? []) telling[rad.owner_id] = (telling[rad.owner_id] ?? 0) + 1;
    setAntallTing(telling);
  }, []);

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

  async function sokEtter() {
    const navn = sok.trim().toLowerCase();
    if (navn.length < 3) return;
    setBusy(true);
    const { data } = await supabase.rpc('find_user', { p_username: navn });
    setBusy(false);
    const funnet = (data ?? [])[0];
    setTreff(funnet ? { id: funnet.id, username: funnet.username } : 'ingen');
  }

  async function utfor(handling: PromiseLike<{ error: { message?: string } | null }>) {
    setBusy(true);
    const { error } = await handling;
    setBusy(false);
    if (error?.message === 'aktivt_lan') Alert.alert(tekst.venner.aktivtLanTittel, tekst.venner.aktivtLanTekst);
    else if (error) Alert.alert(tekst.felles.noeGikkGalt);
    await hent();
    return !error;
  }

  function tomSok() {
    setSok('');
    setTreff(null);
  }

  // Fra søket: tøm søket etterpå, så personen bare vises i listen under.
  const sendForesporsel = async (id: string) => {
    if (await utfor(supabase.from('friendships').insert({ addressee_id: id }))) tomSok();
  };
  const godta = (id: string) => utfor(supabase.from('friendships').update({ status: 'accepted' }).eq('id', id));
  const godtaFraSok = async (id: string) => {
    if (await godta(id)) tomSok();
  };
  const slett = (id: string) => utfor(supabase.from('friendships').delete().eq('id', id));

  function fjernVenn(v: Vennskap) {
    Alert.alert(tekst.venner.fjernTittel(visningsnavn(v)), tekst.venner.fjernTekst, [
      { text: tekst.venner.avbryt, style: 'cancel' },
      { text: tekst.venner.fjern, style: 'destructive', onPress: () => slett(v.id) },
    ]);
  }

  const innkommende = liste.filter((v) => v.status === 'pending' && v.incoming);
  const utgaende = liste.filter((v) => v.status === 'pending' && !v.incoming);
  const venner = liste.filter((v) => v.status === 'accepted');

  // Hva søketreffet skal vise, ut fra om dere allerede har et vennskap.
  function treffKnapp() {
    if (!treff || treff === 'ingen') return null;
    if (treff.id === myId) return <Text style={[styles.status, { color: t.muted }]}>{tekst.venner.detErDeg}</Text>;
    const finnes = liste.find((v) => v.other_id === treff.id);
    if (finnes?.status === 'accepted')
      return <Text style={[styles.status, { color: t.muted }]}>{tekst.venner.alleredeVenner}</Text>;
    if (finnes && !finnes.incoming)
      return <Text style={[styles.status, { color: t.muted }]}>{tekst.venner.alleredeForespurt}</Text>;
    if (finnes && finnes.incoming)
      return <Knapp t={t} label={tekst.venner.godta} fylt onPress={() => godtaFraSok(finnes.id)} disabled={busy} />;
    return <Knapp t={t} label={tekst.venner.leggTil} fylt onPress={() => sendForesporsel(treff.id)} disabled={busy} />;
  }

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 16 }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={laster} onRefresh={oppdater} tintColor={t.muted} />}
    >
      <Text style={[styles.title, { color: t.accent }]}>{tekst.venner.tittel}</Text>

      <Pressable
        onPress={() => router.push('/inviter')}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.inviter,
          { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
        ]}
      >
        <Ionicons name="qr-code-outline" size={18} color={t.onFill} />
        <Text style={[styles.inviterTekst, { color: t.onFill }]}>{tekst.venner.inviter}</Text>
      </Pressable>

      <View style={[styles.search, { backgroundColor: t.surface, borderColor: t.border }]}>
        <Ionicons name="search-outline" size={20} color={t.muted} />
        <TextInput
          value={sok}
          onChangeText={(v) => {
            setSok(v.toLowerCase().replace(/\s/g, ''));
            setTreff(null);
          }}
          onSubmitEditing={sokEtter}
          placeholder={tekst.venner.sok}
          placeholderTextColor={t.muted}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          maxLength={30}
          accessibilityLabel={tekst.venner.sok}
          style={[styles.searchInput, { color: t.text }]}
        />
        {busy && <ActivityIndicator color={t.muted} />}
        {!busy && sok.length > 0 && (
          <Pressable
            onPress={tomSok}
            accessibilityRole="button"
            accessibilityLabel={tekst.venner.tomSok}
            hitSlop={10}
          >
            <Ionicons name="close-circle" size={20} color={t.muted} />
          </Pressable>
        )}
      </View>

      {treff === 'ingen' && <Text style={[styles.muted, { color: t.muted }]}>{tekst.venner.ikkeFunnet}</Text>}
      {treff && treff !== 'ingen' && (
        <Rad t={t} navn={`@${treff.username}`}>
          {treffKnapp()}
        </Rad>
      )}

      {innkommende.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.h2, { color: t.text }]}>{tekst.venner.vilBliVenn}</Text>
          {innkommende.map((v) => (
            <Rad key={v.id} t={t} navn={`@${v.username}`} kort>
              <Knapp t={t} label={tekst.venner.ikkeNa} onPress={() => slett(v.id)} disabled={busy} />
              <Knapp t={t} label={tekst.venner.godta} fylt onPress={() => godta(v.id)} disabled={busy} />
            </Rad>
          ))}
        </View>
      )}

      {utgaende.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.h2, { color: t.text }]}>{tekst.venner.duHarSpurt}</Text>
          {utgaende.map((v) => (
            <Rad key={v.id} t={t} navn={`@${v.username}`} kort>
              <Knapp t={t} label={tekst.venner.angre} onPress={() => slett(v.id)} disabled={busy} />
            </Rad>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.h2, { color: t.text }]}>{tekst.venner.dineVenner(venner.length)}</Text>
        {venner.length === 0 ? (
          <Text style={[styles.muted, { color: t.muted }]}>{tekst.venner.ingenVenner}</Text>
        ) : (
          venner.map((v) => (
            <Pressable
              key={v.id}
              onPress={() => router.push(`/venn/${v.other_id}`)}
              onLongPress={() => fjernVenn(v)}
              accessibilityHint={tekst.venner.fjern}
              style={({ pressed }) => [styles.friendRow, { opacity: pressed ? 0.7 : 1 }]}
            >
              <ProfilBilde sti={avatarer[v.other_id]} navn={visningsnavn(v)} />
              <View style={styles.flex}>
                <Text style={[styles.name, { color: t.text }]}>{visningsnavn(v)}</Text>
                <Text style={[styles.sub, { color: t.muted }]}>
                  {tekst.venner.antallTing(antallTing[v.other_id] ?? 0)}
                </Text>
              </View>
              <Pressable onPress={() => fjernVenn(v)} hitSlop={10} accessibilityLabel={tekst.venner.fjern}>
                <Ionicons name="ellipsis-horizontal" size={20} color={t.muted} />
              </Pressable>
            </Pressable>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function visningsnavn(v: Vennskap) {
  return v.display_name ?? `@${v.username}`;
}

function Avatar({ t, navn }: { t: Theme; navn: string }) {
  const bokstav = navn.replace('@', '').charAt(0).toUpperCase();
  return (
    <View style={[styles.avatar, { backgroundColor: t.accentSoft }]}>
      <Text style={[styles.avatarText, { color: t.accent }]}>{bokstav}</Text>
    </View>
  );
}

function Rad({ t, navn, kort, children }: { t: Theme; navn: string; kort?: boolean; children: React.ReactNode }) {
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
      <Avatar t={t} navn={navn} />
      <Text numberOfLines={1} style={[styles.name, styles.flex, { color: t.text }]}>
        {navn}
      </Text>
      <View style={[styles.actions, kort && { gap: 6 }]}>{children}</View>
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
        styles.smallButton,
        fylt ? { backgroundColor: t.fill } : { borderWidth: 1, borderColor: t.border },
        { transform: [{ scale: pressed ? 0.95 : 1 }] },
      ]}
    >
      <Text style={[styles.smallButtonText, { color: fylt ? t.onFill : t.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 32, gap: 22 },
  title: { fontFamily: logoFont, fontWeight: 'normal', fontSize: 28, lineHeight: 40 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  inviter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 24,
  },
  inviterTekst: { fontSize: 15, fontWeight: '600' },
  searchInput: { flex: 1, fontSize: 15, height: '100%' },
  section: { gap: 10 },
  h2: { fontSize: 15, fontWeight: '600' },
  muted: { fontSize: 14, lineHeight: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  friendRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  flex: { flex: 1, minWidth: 0 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 17, fontWeight: '600' },
  name: { fontSize: 15, fontWeight: '600' },
  sub: { fontSize: 13, marginTop: 1 },
  status: { fontSize: 13 },
  smallButton: { height: 38, paddingHorizontal: 14, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  smallButtonText: { fontSize: 14, fontWeight: '600' },
});
