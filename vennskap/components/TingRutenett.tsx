import { StyleSheet, View } from 'react-native';
import { Text } from './Tekst';
import { router } from 'expo-router';
import { useTheme } from '../lib/theme';
import BildeKarusell from './BildeKarusell';

export type Ting = { id: string; title: string; image_paths: string[] };

// Rutenett med ting (tre i bredden). Sveip i bildene, trykk for å åpne.
export default function TingRutenett({
  ting,
  lenker,
  utlant,
}: {
  ting: Ting[];
  lenker: Record<string, string>;
  utlant?: Set<string>;
}) {
  const t = useTheme();
  return (
    <View style={styles.grid}>
      {ting.map((x) => (
        <View key={x.id} style={[styles.tile, { backgroundColor: t.accentSoft }, utlant?.has(x.id) && styles.utlant]}>
          <BildeKarusell
            uris={x.image_paths.map((s) => lenker[s]).filter(Boolean)}
            style={StyleSheet.absoluteFill}
            onPress={() => router.push(`/ting/${x.id}`)}
            smaPrikker
          />
          <Text
            pointerEvents="none"
            numberOfLines={1}
            style={[styles.label, { backgroundColor: t.surface, color: t.text }]}
          >
            {x.title}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { width: '31.5%', aspectRatio: 4 / 5, borderRadius: 14, justifyContent: 'flex-end', padding: 6, overflow: 'hidden' },
  utlant: { opacity: 0.5 },
  label: { fontSize: 11, fontWeight: '500', paddingVertical: 3, paddingHorizontal: 7, borderRadius: 8, overflow: 'hidden' },
});
