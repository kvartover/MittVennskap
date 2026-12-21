import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './Tekst';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import BildeKarusell from './BildeKarusell';

export type TingData = {
  bilder: string[];
  tittel: string;
  kategori: keyof typeof tekst.leggUt.kategorier;
  storrelse: string | null;
  merke: string | null;
  notater: string | null;
  vilkar: string[];
  eierNavn: string;
  lagtUt?: string;
};

// Slik ser «annonsen» ut. Brukes både på detaljsiden og i forhåndsvisningen.
export default function TingVisning({
  ting,
  onTilbake,
  status,
}: {
  ting: TingData;
  onTilbake?: () => void;
  status?: { tekst: string; ledig: boolean };
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();

  const fakta = [
    { label: tekst.leggUt.storrelse, verdi: ting.storrelse },
    { label: tekst.leggUt.kategori, verdi: tekst.leggUt.kategorier[ting.kategori] },
    { label: tekst.leggUt.merke, verdi: ting.merke },
  ].filter((f) => f.verdi);

  return (
    <ScrollView style={{ backgroundColor: t.bg }}>
      <View>
        <BildeKarusell uris={ting.bilder} style={[styles.bilder, { backgroundColor: t.accentSoft }]} />
        {onTilbake && (
          <Pressable
            onPress={onTilbake}
            accessibilityRole="button"
            accessibilityLabel={tekst.ting.tilbake}
            style={({ pressed }) => [
              styles.tilbake,
              { top: insets.top + 8, backgroundColor: t.bg, transform: [{ scale: pressed ? 0.92 : 1 }] },
            ]}
          >
            <Ionicons name="chevron-back" size={22} color={t.text} />
          </Pressable>
        )}
      </View>

      <View style={styles.innhold}>
        <View>
          {status && (
            <Text
              style={[
                styles.merke,
                status.ledig
                  ? { backgroundColor: t.accentSoft, color: t.accent }
                  : { backgroundColor: t.surface, color: t.muted, borderColor: t.border, borderWidth: 1 },
              ]}
            >
              {status.tekst}
            </Text>
          )}
          <Text style={[styles.tittel, { color: t.text }]}>{ting.tittel}</Text>
          <View style={styles.eier}>
            <View style={[styles.avatar, { backgroundColor: t.accentSoft }]}>
              <Text style={[styles.avatarText, { color: t.accent }]}>
                {ting.eierNavn.replace('@', '').charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.eierNavn, { color: t.text }]}>{ting.eierNavn}</Text>
            <Text style={[styles.dempet, { color: t.muted }]}>· {tekst.ting.lagtUt(ting.lagtUt)}</Text>
          </View>
        </View>

        {fakta.length > 0 && (
          <View style={styles.fakta}>
            {fakta.map((f) => (
              <View key={f.label} style={[styles.kort, { backgroundColor: t.surface, borderColor: t.border }]}>
                <Text style={[styles.kortLabel, { color: t.muted }]}>{f.label}</Text>
                <Text numberOfLines={1} style={[styles.kortVerdi, { color: t.text }]}>
                  {f.verdi}
                </Text>
              </View>
            ))}
          </View>
        )}

        {ting.notater && (
          <View>
            <Text style={[styles.h2, { color: t.text }]}>{tekst.ting.bemerkninger}</Text>
            <Text style={[styles.brodtekst, { color: t.muted }]}>{ting.notater}</Text>
          </View>
        )}

        <View>
          <Text style={[styles.h2, { color: t.text }]}>{tekst.ting.vilkar}</Text>
          {ting.vilkar.length === 0 ? (
            <Text style={[styles.brodtekst, { color: t.muted }]}>{tekst.ting.ingenVilkar}</Text>
          ) : (
            <View style={styles.vilkar}>
              {ting.vilkar.map((v) => (
                <View key={v} style={styles.vilkarRad}>
                  <Ionicons name="checkmark" size={18} color={t.accent} />
                  <Text style={[styles.vilkarTekst, { color: t.text }]}>{v}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bilder: { width: '100%', height: 420 },
  tilbake: {
    position: 'absolute',
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innhold: { padding: 20, paddingBottom: 32, gap: 24 },
  merke: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '600',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 10,
  },
  tittel: { fontSize: 28, fontWeight: '600', letterSpacing: -0.5 },
  eier: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 13, fontWeight: '700' },
  eierNavn: { fontSize: 15, fontWeight: '500' },
  dempet: { fontSize: 13 },
  fakta: { flexDirection: 'row', gap: 8 },
  kort: { flex: 1, padding: 12, borderRadius: 14, borderWidth: 1 },
  kortLabel: { fontSize: 12 },
  kortVerdi: { fontSize: 16, fontWeight: '600', marginTop: 2 },
  h2: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  brodtekst: { fontSize: 15, lineHeight: 22 },
  vilkar: { gap: 8, marginTop: 2 },
  vilkarRad: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  vilkarTekst: { fontSize: 15 },
});
