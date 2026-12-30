import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Text } from './Tekst';
import { useTheme } from '../lib/theme';
import { bildeLenker } from '../lib/bilder';

// Egne symboler i appens stil, for dem som ikke vil ha bilde.
// Tegnet på et rutenett på 48 × 48.
type Del = { d: string } | { rect: [number, number, number, number, number] };

export const SYMBOLER: Record<string, Del[]> = {
  kleshenger: [
    { d: 'M20 12a4 4 0 1 1 4 4c-1.5 0-2.5 1-2.5 2.5V20' },
    { d: 'M23.5 20L9 31a2 2 0 0 0 1.2 3.6h27.6A2 2 0 0 0 39 31L23.5 20' },
  ],
  solbriller: [
    { rect: [6, 20, 15, 11, 5] },
    { rect: [27, 20, 15, 11, 5] },
    { d: 'M21 23.5q3-2.5 6 0' },
    { d: 'M6 23L3 18M42 23l3-5' },
  ],
  veske: [{ rect: [10, 19, 28, 19, 5] }, { d: 'M18 19v-3a6 6 0 0 1 12 0v3' }, { d: 'M10 26h28' }],
  hjerte: [{ d: 'M24 37s-12-7-12-16a6.5 6.5 0 0 1 12-3.5A6.5 6.5 0 0 1 36 21c0 9-12 16-12 16z' }],
  tulipan: [
    { d: 'M17 13l3.5 4L24 11l3.5 6L31 13v7a7 7 0 0 1-14 0z' },
    { d: 'M24 27v12' },
    { d: 'M24 35q-6 0-8-5M24 33q5 0 7-4' },
  ],
  hatt: [{ d: 'M7 31q17 7 34 0' }, { d: 'M14 31.5V23a10 10 0 0 1 20 0v8.5' }, { d: 'M14 27q10 2.5 20 0' }],
  stovel: [{ d: 'M17 10h10v17l8 3.5a4 4 0 0 1 2.5 3.7V38H17z' }, { d: 'M17 34h20.5' }],
  paraply: [{ d: 'M8 24a16 16 0 0 1 32 0q-4-3-8 0q-4-3-8 0q-4-3-8 0q-4-3-8 0z' }, { d: 'M24 24v11a3 3 0 0 1-6 0' }],
};

// Symbolene man kan velge. «stovel» er tatt ut av utvalget, men tegningen
// er beholdt, så den fortsatt vises for dem som har valgt den.
export const VALGBARE_SYMBOLER = Object.keys(SYMBOLER).filter((s) => s !== 'stovel');

// profiles.avatar_path er enten en bildesti, «symbol:<navn>» eller tom.
export function symbolNavn(sti: string | null | undefined) {
  return sti?.startsWith('symbol:') ? sti.slice(7) : null;
}

export function Symbol({ navn, storrelse, farge }: { navn: string; storrelse: number; farge: string }) {
  const deler = SYMBOLER[navn];
  if (!deler) return null;
  return (
    <Svg width={storrelse} height={storrelse} viewBox="4 6 40 36" fill="none">
      {deler.map((del, i) =>
        'd' in del ? (
          <Path key={i} d={del.d} stroke={farge} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <Rect
            key={i}
            x={del.rect[0]}
            y={del.rect[1]}
            width={del.rect[2]}
            height={del.rect[3]}
            rx={del.rect[4]}
            stroke={farge}
            strokeWidth={2.4}
          />
        ),
      )}
    </Svg>
  );
}

// Rundt profilbilde: eget bilde, symbol, eller forbokstaven i navnet.
// Bildet er privat og hentes med en midlertidig lenke, så bare venner ser det.
export default function Avatar({
  sti,
  navn,
  storrelse = 44,
  lenke,
}: {
  sti: string | null | undefined;
  navn: string;
  storrelse?: number;
  lenke?: string;
}) {
  const t = useTheme();
  const symbol = symbolNavn(sti);
  const bildeSti = sti && !symbol ? sti : null;
  const [url, setUrl] = useState<string | undefined>(lenke);

  useEffect(() => {
    if (lenke) {
      setUrl(lenke);
      return;
    }
    setUrl(undefined);
    if (bildeSti) bildeLenker([bildeSti]).then((l) => setUrl(l[bildeSti]));
  }, [bildeSti, lenke]);

  const rund = { width: storrelse, height: storrelse, borderRadius: storrelse / 2 };

  if (bildeSti && url) {
    return <Image source={{ uri: url }} style={[rund, { backgroundColor: t.accentSoft }]} />;
  }

  return (
    <View style={[rund, styles.midt, { backgroundColor: t.accentSoft }]}>
      {symbol ? (
        <Symbol navn={symbol} storrelse={storrelse * 0.62} farge={t.accent} />
      ) : (
        <Text style={{ color: t.accent, fontSize: storrelse * 0.38, fontWeight: '600' }}>
          {navn.replace('@', '').charAt(0).toUpperCase()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  midt: { alignItems: 'center', justifyContent: 'center' },
});
