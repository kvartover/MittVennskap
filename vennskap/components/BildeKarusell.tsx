import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { tekst } from '../lib/tekster';

// Bilder man kan sveipe sidelengs i, med prikker som viser hvor man er.
export default function BildeKarusell({
  uris,
  style,
  onPress,
  smaPrikker,
}: {
  uris: string[];
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  smaPrikker?: boolean;
}) {
  const [str, setStr] = useState({ w: 0, h: 0 });
  const [aktiv, setAktiv] = useState(0);
  const prikk = smaPrikker ? 5 : 6;

  return (
    <View style={style} onLayout={(e) => setStr({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {str.w > 0 && (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setAktiv(Math.round(e.nativeEvent.contentOffset.x / str.w))}
        >
          {uris.map((uri, i) => (
            <Pressable
              key={uri}
              onPress={onPress}
              disabled={!onPress}
              accessibilityLabel={tekst.ting.bilde(i + 1, uris.length)}
            >
              <Image source={{ uri }} style={{ width: str.w, height: str.h }} />
            </Pressable>
          ))}
        </ScrollView>
      )}
      {uris.length > 1 && (
        <View style={[styles.dots, { bottom: smaPrikker ? 30 : 16 }]} pointerEvents="none">
          {uris.map((uri, i) => (
            <View
              key={uri}
              style={[
                styles.dot,
                { height: prikk, borderRadius: prikk / 2, width: i === aktiv ? prikk * 3 : prikk },
                { opacity: i === aktiv ? 1 : 0.55 },
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { backgroundColor: '#FFFFFF' },
});
