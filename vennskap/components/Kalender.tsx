import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Tekst';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { fraDato, idag, tilDato } from '../lib/datoer';

type Periode = { start: string; end: string };

// Enkel månedskalender for å velge en periode.
// Første trykk = første dag, andre trykk = siste dag.
// Dager før i dag og opptatte dager kan ikke velges.
export default function Kalender({
  start,
  slutt,
  opptatt,
  maksDager,
  onVelg,
}: {
  start: string | null;
  slutt: string | null;
  opptatt: Periode[];
  maksDager?: number | null;
  onVelg: (start: string | null, slutt: string | null) => void;
}) {
  const t = useTheme();
  const naa = new Date();
  const [mnd, setMnd] = useState(new Date(naa.getFullYear(), naa.getMonth(), 1));
  const iDag = idag();

  const erOpptatt = (d: string) => opptatt.some((p) => d >= p.start && d <= p.end);
  const kanVelges = (d: string) => d >= iDag && !erOpptatt(d);
  // Siste dag man kan velge som sluttdato, når det finnes en maks lånetid.
  const sisteDag = (() => {
    if (!start || slutt || !maksDager) return null;
    const s = fraDato(start);
    return tilDato(new Date(s.getFullYear(), s.getMonth(), s.getDate() + maksDager - 1));
  })();

  function trykk(d: string) {
    if (!start || slutt || d < start) return onVelg(d, null);
    // For langt fram: begynn på nytt fra denne dagen.
    if (sisteDag && d > sisteDag) return onVelg(d, null);
    // Ikke tillat en periode som går over opptatte dager.
    if (opptatt.some((p) => p.start <= d && p.end >= start)) return onVelg(d, null);
    onVelg(start, d);
  }

  // Lag rutene for måneden, med mandag først.
  const forste = new Date(mnd.getFullYear(), mnd.getMonth(), 1);
  const tomme = (forste.getDay() + 6) % 7;
  const antall = new Date(mnd.getFullYear(), mnd.getMonth() + 1, 0).getDate();
  const ruter: (string | null)[] = [
    ...Array(tomme).fill(null),
    ...Array.from({ length: antall }, (_, i) => tilDato(new Date(mnd.getFullYear(), mnd.getMonth(), i + 1))),
  ];

  const kanGaTilbake = mnd > new Date(naa.getFullYear(), naa.getMonth(), 1);
  const tittel = mnd.toLocaleDateString('nb-NO', { month: 'long', year: 'numeric' });

  return (
    <View style={[styles.boks, { backgroundColor: t.surface, borderColor: t.border }]}>
      <View style={styles.topp}>
        <Pressable
          onPress={() => setMnd(new Date(mnd.getFullYear(), mnd.getMonth() - 1, 1))}
          disabled={!kanGaTilbake}
          accessibilityLabel={tekst.lan.forrigeMnd}
          hitSlop={10}
          style={{ opacity: kanGaTilbake ? 1 : 0.3 }}
        >
          <Ionicons name="chevron-back" size={20} color={t.text} />
        </Pressable>
        <Text style={[styles.mnd, { color: t.text }]}>{tittel.charAt(0).toUpperCase() + tittel.slice(1)}</Text>
        <Pressable
          onPress={() => setMnd(new Date(mnd.getFullYear(), mnd.getMonth() + 1, 1))}
          accessibilityLabel={tekst.lan.nesteMnd}
          hitSlop={10}
        >
          <Ionicons name="chevron-forward" size={20} color={t.text} />
        </Pressable>
      </View>

      <View style={styles.rad}>
        {tekst.lan.ukedager.map((u) => (
          <Text key={u} style={[styles.ukedag, { color: t.muted }]}>
            {u}
          </Text>
        ))}
      </View>

      <View style={styles.rutenett}>
        {ruter.map((d, i) => {
          if (!d) return <View key={`tom-${i}`} style={styles.rute} />;
          const ok = kanVelges(d);
          const ende = d === start || d === slutt;
          const mellom = !!start && !!slutt && d > start && d < slutt;
          const forLangt = !!sisteDag && d > sisteDag;
          const opptattDag = erOpptatt(d);
          // Etter valgt første dag med maks lånetid: dagene man kan velge som siste dag.
          const iVindu =
            !!sisteDag && !!start && ok && d > start && d <= sisteDag &&
            !opptatt.some((p) => p.start <= d && p.end >= start);
          return (
            <View key={d} style={styles.rute}>
              <Pressable
                onPress={() => trykk(d)}
                disabled={!ok}
                accessibilityRole="button"
                accessibilityLabel={fraDato(d).toLocaleDateString('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' })}
                accessibilityState={{ disabled: !ok, selected: ende || mellom }}
                style={({ pressed }) => [
                  styles.dag,
                  (mellom || iVindu) && { backgroundColor: t.accentSoft },
                  ende && { backgroundColor: t.fill },
                  opptattDag && { backgroundColor: t.border },
                  { transform: [{ scale: pressed ? 0.9 : 1 }] },
                ]}
              >
                <Text
                  style={[
                    styles.dagTekst,
                    { color: ende ? t.onFill : ok ? t.text : t.muted },
                    (!ok || forLangt) && styles.utilgjengelig,
                    d === iDag && styles.idag,
                    (opptattDag || forLangt) && styles.streket,
                  ]}
                >
                  {fraDato(d).getDate()}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boks: { borderRadius: 18, borderWidth: 1, padding: 12, gap: 6 },
  topp: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, marginBottom: 6 },
  mnd: { fontSize: 16, fontWeight: '600' },
  rad: { flexDirection: 'row' },
  ukedag: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 12, fontWeight: '500' },
  rutenett: { flexDirection: 'row', flexWrap: 'wrap' },
  rute: { width: `${100 / 7}%`, aspectRatio: 1, padding: 2 },
  dag: { flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dagTekst: { fontSize: 15, fontWeight: '600' },
  utilgjengelig: { opacity: 0.35 },
  streket: { textDecorationLine: 'line-through' },
  idag: { textDecorationLine: 'underline' },
});
