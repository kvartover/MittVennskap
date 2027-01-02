import { useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Text } from './Tekst';
import Avatar, { Symbol, VALGBARE_SYMBOLER, symbolNavn } from './Avatar';
import { supabase } from '../lib/supabase';
import { useSession } from '../lib/session';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { lastOppBilde, slettBilder } from '../lib/bilder';

// Velg profilbilde: eget bilde, et symbol, eller ingen. Lagres med en gang.
// Brukes både i Innstillinger og når man trykker på profilbildet på profilen.
export default function ProfilbildeValg({
  avatar,
  onEndret,
  navn,
  storrelse,
  sentrert,
}: {
  avatar: string | null;
  onEndret: (ny: string | null) => void;
  navn: string;
  storrelse: number;
  sentrert?: boolean;
}) {
  const t = useTheme();
  const { session } = useSession();
  const userId = session?.user.id;
  const [lagrer, setLagrer] = useState(false);

  // Et gammelt opplastet bilde slettes, så det ikke blir liggende igjen.
  async function bytt(ny: string | null) {
    if (!userId) return;
    const gammel = avatar;
    const { error } = await supabase.from('profiles').update({ avatar_path: ny }).eq('id', userId);
    if (error) {
      Alert.alert(tekst.felles.noeGikkGalt);
      if (ny && !symbolNavn(ny)) await slettBilder([ny]);
      return;
    }
    onEndret(ny);
    if (gammel && !symbolNavn(gammel)) await slettBilder([gammel]);
  }

  async function lastOpp(uri: string) {
    if (!userId) return;
    setLagrer(true);
    try {
      const sti = await lastOppBilde(userId, uri, 600);
      await bytt(sti);
    } catch {
      Alert.alert(tekst.felles.noeGikkGalt);
    }
    setLagrer(false);
  }

  const valg: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
    exif: false,
  };

  function velgBilde() {
    Alert.alert(tekst.innstillinger.velgBilde, undefined, [
      {
        text: tekst.leggUt.taBilde,
        onPress: async () => {
          const tillatelse = await ImagePicker.requestCameraPermissionsAsync();
          if (!tillatelse.granted) {
            Alert.alert(tekst.leggUt.ingenKamera);
            return;
          }
          const res = await ImagePicker.launchCameraAsync(valg);
          if (!res.canceled) await lastOpp(res.assets[0].uri);
        },
      },
      {
        text: tekst.leggUt.velgBilder,
        onPress: async () => {
          const res = await ImagePicker.launchImageLibraryAsync(valg);
          if (!res.canceled) await lastOpp(res.assets[0].uri);
        },
      },
      { text: tekst.leggUt.avbryt, style: 'cancel' },
    ]);
  }

  const forhandsvisning = lagrer ? (
    <View
      style={[
        styles.midt,
        { width: storrelse, height: storrelse, borderRadius: storrelse / 2, backgroundColor: t.accentSoft },
      ]}
    >
      <ActivityIndicator color={t.accent} />
    </View>
  ) : (
    <Avatar sti={avatar} navn={navn} storrelse={storrelse} />
  );

  const knapper = (
    <View style={[styles.knapper, sentrert && styles.knapperSentrert]}>
      <Pressable
        onPress={velgBilde}
        disabled={lagrer}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.knapp,
          { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
        ]}
      >
        <Text style={[styles.knappTekst, { color: t.onFill }]}>{tekst.innstillinger.velgBilde}</Text>
      </Pressable>
      {avatar && (
        <Pressable onPress={() => bytt(null)} disabled={lagrer} accessibilityRole="button" hitSlop={8}>
          <Text style={[styles.fjern, { color: t.accent }]}>{tekst.innstillinger.fjernBilde}</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={styles.wrap}>
      {sentrert ? (
        <View style={styles.sentrert}>
          {forhandsvisning}
          {knapper}
        </View>
      ) : (
        <View style={styles.rad}>
          {forhandsvisning}
          {knapper}
        </View>
      )}
      <Text style={[styles.hjelp, { color: t.muted }, sentrert && styles.tekstMidt]}>
        {tekst.innstillinger.ellerSymbol}
      </Text>
      <View style={[styles.symboler, sentrert && styles.symbolerSentrert]}>
        {VALGBARE_SYMBOLER.map((s) => {
          const valgt = avatar === `symbol:${s}`;
          return (
            <Pressable
              key={s}
              onPress={() => bytt(`symbol:${s}`)}
              disabled={lagrer}
              accessibilityRole="button"
              accessibilityLabel={s}
              accessibilityState={{ selected: valgt }}
              style={({ pressed }) => [
                styles.symbol,
                { backgroundColor: t.accentSoft, borderColor: valgt ? t.accent : 'transparent' },
                { transform: [{ scale: pressed ? 0.9 : 1 }] },
              ]}
            >
              <Symbol navn={s} storrelse={28} farge={t.accent} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Arket som åpnes når man trykker på profilbildet (på profilen og i Innstillinger).
// Valgene ligger her og ikke rett i Innstillinger, så man ikke endrer bildet ved et uhell.
export function ProfilbildeArk({
  synlig,
  onLukk,
  avatar,
  onEndret,
  navn,
}: {
  synlig: boolean;
  onLukk: () => void;
  avatar: string | null;
  onEndret: (ny: string | null) => void;
  navn: string;
}) {
  const t = useTheme();
  return (
    <Modal visible={synlig} animationType="slide" presentationStyle="pageSheet" onRequestClose={onLukk}>
      <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={styles.ark}>
        <View style={styles.arkTopp}>
          <Text style={[styles.arkTittel, { color: t.text }]}>{tekst.innstillinger.profilbilde}</Text>
          <Pressable onPress={onLukk} accessibilityRole="button" hitSlop={10}>
            <Text style={[styles.arkFerdig, { color: t.accent }]}>{tekst.profil.ferdig}</Text>
          </Pressable>
        </View>
        <Text style={[styles.hjelp, styles.tekstMidt, { color: t.muted }]}>{tekst.innstillinger.profilbildeHjelp}</Text>
        <ProfilbildeValg avatar={avatar} onEndret={onEndret} navn={navn} storrelse={200} sentrert />
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  ark: { padding: 24, gap: 16 },
  arkTopp: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  arkTittel: { fontSize: 18, fontWeight: '700' },
  arkFerdig: { fontSize: 16, fontWeight: '600' },
  wrap: { gap: 8 },
  rad: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  sentrert: { alignItems: 'center', gap: 20, marginBottom: 8 },
  midt: { alignItems: 'center', justifyContent: 'center' },
  knapper: { flex: 1, gap: 10, alignItems: 'flex-start' },
  knapperSentrert: { flex: 0, alignItems: 'center' },
  knapp: { height: 40, paddingHorizontal: 16, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  knappTekst: { fontSize: 14, fontWeight: '600' },
  fjern: { fontSize: 14, fontWeight: '600' },
  hjelp: { fontSize: 13, lineHeight: 18 },
  tekstMidt: { textAlign: 'center' },
  symboler: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  symbolerSentrert: { justifyContent: 'center' },
  symbol: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
